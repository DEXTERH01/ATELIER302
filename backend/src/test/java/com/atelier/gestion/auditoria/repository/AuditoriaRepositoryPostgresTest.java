package com.atelier.gestion.auditoria.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase.Replace.NONE;

import com.atelier.gestion.auditoria.entity.Auditoria;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

@DataJpaTest
@AutoConfigureTestDatabase(replace = NONE)
@Testcontainers(disabledWithoutDocker = true)
class AuditoriaRepositoryPostgresTest {
  @Container
  static final PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine")
      .withDatabaseName("atelier_auditoria_test")
      .withUsername("atelier")
      .withPassword("atelier_test");

  @DynamicPropertySource
  static void configurarPostgres(DynamicPropertyRegistry registry) {
    registry.add("spring.datasource.url", postgres::getJdbcUrl);
    registry.add("spring.datasource.username", postgres::getUsername);
    registry.add("spring.datasource.password", postgres::getPassword);
  }

  @Autowired AuditoriaRepository repository;

  @Test
  void paginaEventosConFiltrosVaciosYOrdenamientoDelPanel() {
    repository.saveAndFlush(new Auditoria(null, "usuarios", "1", "LOGIN", Map.of("resultado", "OK")));

    var pagina = repository.buscar(null, null, null, null, null,
        PageRequest.of(0, 30, Sort.by(Sort.Order.desc("creadoEn"), Sort.Order.desc("id"))));

    assertThat(pagina.getTotalElements()).isEqualTo(1);
    assertThat(pagina.getContent()).extracting(Auditoria::getIdRegistro).containsExactly("1");
  }
}

