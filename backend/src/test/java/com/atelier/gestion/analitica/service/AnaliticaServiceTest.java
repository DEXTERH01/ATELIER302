package com.atelier.gestion.analitica.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

import com.atelier.gestion.analitica.repository.AnaliticaDatos.MetricaMensual;
import com.atelier.gestion.analitica.repository.AnaliticaDatos.MuestraRiesgo;
import com.atelier.gestion.analitica.repository.AnaliticaDatos.ProyectoAnalizable;
import com.atelier.gestion.analitica.repository.AnaliticaRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class AnaliticaServiceTest {
  private final AnaliticaRepository repository = mock(AnaliticaRepository.class);
  private final Clock clock = Clock.fixed(Instant.parse("2026-11-30T15:00:00Z"), ZoneOffset.UTC);
  private final AnaliticaService service = new AnaliticaService(repository, clock);

  @Test void usaDemoCuandoNoHayHistoriaRealYEntregaDosModelosExplicables() {
    when(repository.listarMuestras("REAL")).thenReturn(List.of());
    when(repository.listarMuestras("SINTETICO_DEMO")).thenReturn(muestras());
    when(repository.listarMetricas("REAL")).thenReturn(List.of());
    when(repository.listarMetricas("SINTETICO_DEMO")).thenReturn(metricas());
    when(repository.listarProyectosAnalizables(LocalDate.of(2026, 11, 30))).thenReturn(List.of(
        new ProyectoAnalizable(UUID.randomUUID(), "PROY-2026-0019", "Centro Creativo", 540,
            242, 4, 2, 1, 1, 2)));

    var resumen = service.resumen();

    assertThat(resumen.demostracion()).isTrue();
    assertThat(resumen.riesgo().disponible()).isTrue();
    assertThat(resumen.riesgo().algoritmo()).isEqualTo("REGRESION_LOGISTICA");
    assertThat(resumen.riesgo().muestras()).isEqualTo(60);
    assertThat(resumen.riesgo().exactitudValidacion()).isBetween(0d, 1d);
    assertThat(resumen.riesgo().proyectos()).singleElement().satisfies(p -> {
      assertThat(p.probabilidad()).isBetween(0d, 1d);
      assertThat(p.factores()).anyMatch(f -> f.contains("vencida"));
      assertThat(p.factores()).anyMatch(f -> f.contains("bloqueada"));
    });
    assertThat(resumen.pronostico().disponible()).isTrue();
    assertThat(resumen.pronostico().historico()).hasSize(12);
    assertThat(resumen.pronostico().proyeccion()).hasSize(3);
    assertThat(resumen.pronostico().proyeccion().getFirst().periodo())
        .isEqualTo(LocalDate.of(2026, 11, 1));
  }

  @Test void informaCuandoLaHistoriaEsInsuficiente() {
    when(repository.listarMuestras(anyString())).thenReturn(List.of());
    when(repository.listarMetricas(anyString())).thenReturn(List.of());

    var resumen = service.resumen();

    assertThat(resumen.riesgo().disponible()).isFalse();
    assertThat(resumen.pronostico().disponible()).isFalse();
    verify(repository, never()).listarProyectosAnalizables(any());
  }

  private List<MuestraRiesgo> muestras() {
    List<MuestraRiesgo> resultado = new ArrayList<>();
    for (int n = 1; n <= 60; n++) {
      double area = 85 + (n * 47) % 920;
      int plan = 55 + (n * 19) % 210;
      double vencidas = ((n * 7) % 12) / 20.0;
      int bloqueadas = n % 11 == 0 ? 2 : n % 4 == 0 ? 1 : 0;
      int observaciones = (n * 3) % 4;
      int rondas = (n * 7) % 5;
      boolean retraso = 1.5 * vencidas + 0.30 * bloqueadas + 0.10 * observaciones
          + 0.05 * rondas + (area > 650 && plan < 150 ? 0.15 : 0) >= 0.80;
      resultado.add(new MuestraRiesgo(area, plan, vencidas, bloqueadas, observaciones, rondas, retraso));
    }
    return resultado;
  }

  private List<MetricaMensual> metricas() {
    List<MetricaMensual> resultado = new ArrayList<>();
    LocalDate inicio = LocalDate.of(2023, 11, 1);
    for (int n = 0; n < 36; n++)
      resultado.add(new MetricaMensual(inicio.plusMonths(n), 7 + n % 5,
          BigDecimal.valueOf(24_500L + n * 920L + (n % 4) * 3_100L)));
    return resultado;
  }
}
