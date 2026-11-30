package com.atelier.gestion.config;

import static org.assertj.core.api.Assertions.assertThat;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.*;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

@Testcontainers(disabledWithoutDocker = true)
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class FlywayMigrationTest {
  @Container
  static final PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:16-alpine")
      .withDatabaseName("atelier_test")
      .withUsername("atelier")
      .withPassword("atelier_test");

  @Test @Order(1)
  void aplicaTodasLasMigracionesEnPostgresqlReal() throws Exception {
    var result = Flyway.configure()
        .dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
        .locations("classpath:db/migration")
        .load()
        .migrate();

    int migracionesDisponibles = new org.springframework.core.io.support.PathMatchingResourcePatternResolver()
        .getResources("classpath*:db/migration/V*.sql").length;
    assertThat(result.migrationsExecuted).isEqualTo(migracionesDisponibles);
  }

  @Test @Order(2)
  void correlativoEsAtomicoBajoConcurrencia() throws Exception {
    Flyway.configure().dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
        .locations("classpath:db/migration").load().migrate();
    int solicitudes = 20;
    var executor = java.util.concurrent.Executors.newFixedThreadPool(8);
    try {
      var tareas = java.util.stream.IntStream.range(0, solicitudes).mapToObj(i ->
          (java.util.concurrent.Callable<Integer>) () -> {
            try (var connection = java.sql.DriverManager.getConnection(postgres.getJdbcUrl(),
                postgres.getUsername(), postgres.getPassword());
                var statement = connection.prepareStatement("""
                    insert into correlativos_proyecto(anio,ultimo_numero,actualizado_en)
                    values (2099,1,now()) on conflict (anio) do update
                    set ultimo_numero=correlativos_proyecto.ultimo_numero+1,actualizado_en=now()
                    returning ultimo_numero
                    """)) {
              try (var rs = statement.executeQuery()) { rs.next(); return rs.getInt(1); }
            }
          }).toList();
      var numeros = new java.util.TreeSet<Integer>();
      for (var resultado : executor.invokeAll(tareas)) numeros.add(resultado.get());
      assertThat(numeros).containsExactlyElementsOf(
          java.util.stream.IntStream.rangeClosed(1, solicitudes).boxed().toList());
    } finally {
      executor.shutdownNow();
    }
  }

  @Test @Order(3)
  void cargaClienteYBaseAnaliticaDemo() throws Exception {
    Flyway.configure().dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
        .locations("classpath:db/migration").load().migrate();
    try (var connection = java.sql.DriverManager.getConnection(postgres.getJdbcUrl(),
        postgres.getUsername(), postgres.getPassword())) {
      ejecutarScript(connection, "../database/02_datos_demo_supabase.sql");
      ejecutarScript(connection, "../database/04_cliente_y_analitica_demo.sql");

      assertThat(contar(connection,
          "select count(*) from usuarios where correo='carolina.montes@atelier.demo'"))
          .isEqualTo(1);
      assertThat(contar(connection,
          "select count(*) from proyectos where id_cliente='10000000-0000-0000-0000-000000000006'"))
          .isEqualTo(3);
      assertThat(contar(connection,
          "select count(*) from metricas_mensuales_analitica where origen='SINTETICO_DEMO'"))
          .isEqualTo(36);
      assertThat(contar(connection,
          "select count(*) from historial_ml_proyectos where origen='SINTETICO_DEMO' and tuvo_retraso"))
          .isEqualTo(31);
      assertThat(contar(connection,
          "select count(*) from historial_ml_proyectos where origen='SINTETICO_DEMO' and not tuvo_retraso"))
          .isEqualTo(29);

      var dataSource = new org.springframework.jdbc.datasource.DriverManagerDataSource(
          postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword());
      var analitica = new com.atelier.gestion.analitica.repository.AnaliticaRepository(
          new org.springframework.jdbc.core.JdbcTemplate(dataSource));
      assertThat(analitica.listarMuestras("SINTETICO_DEMO")).hasSize(60);
      assertThat(analitica.listarMetricas("SINTETICO_DEMO")).hasSize(36);
      assertThat(analitica.listarProyectosAnalizables(java.time.LocalDate.of(2026, 11, 30)))
          .extracting(com.atelier.gestion.analitica.repository.AnaliticaDatos.ProyectoAnalizable::codigo)
          .contains("PROY-2026-0019", "PROY-2026-0020");
    }
  }

  private long contar(java.sql.Connection connection, String sql) throws Exception {
    try (var statement = connection.createStatement(); var result = statement.executeQuery(sql)) {
      result.next();
      return result.getLong(1);
    }
  }

  private void ejecutarScript(java.sql.Connection connection, String ruta) throws Exception {
    String sql = java.nio.file.Files.readString(java.nio.file.Path.of(ruta));
    try (var statement = connection.createStatement()) {
      statement.execute(sql);
    }
  }
}
