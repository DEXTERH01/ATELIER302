package com.atelier.gestion.analitica.repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public final class AnaliticaDatos {
  private AnaliticaDatos() {}

  public record MuestraRiesgo(
      double areaTerreno,
      int duracionPlanificadaDias,
      double porcentajeTareasVencidas,
      int tareasBloqueadas,
      int observacionesAbiertas,
      int rondasCambio,
      boolean tuvoRetraso) {
    public double[] caracteristicas() {
      return new double[] { areaTerreno, duracionPlanificadaDias, porcentajeTareasVencidas,
          tareasBloqueadas, observacionesAbiertas, rondasCambio };
    }
  }

  public record ProyectoAnalizable(
      UUID id,
      String codigo,
      String nombre,
      double areaTerreno,
      int duracionPlanificadaDias,
      long totalTareas,
      long tareasVencidas,
      int tareasBloqueadas,
      int observacionesAbiertas,
      int rondasCambio) {
    public double porcentajeTareasVencidas() {
      return totalTareas == 0 ? 0 : (double) tareasVencidas / totalTareas;
    }
    public double[] caracteristicas() {
      return new double[] { areaTerreno, duracionPlanificadaDias, porcentajeTareasVencidas(),
          tareasBloqueadas, observacionesAbiertas, rondasCambio };
    }
  }

  public record MetricaMensual(
      LocalDate periodo,
      int solicitudes,
      BigDecimal ingresosValidados) {}
}
