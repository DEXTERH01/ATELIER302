package com.atelier.gestion.analitica.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public final class AnaliticaDtos {
  private AnaliticaDtos() {}

  public record Resumen(
      boolean demostracion,
      RiesgoResumen riesgo,
      PronosticoResumen pronostico,
      OffsetDateTime generadoEn) {}

  public record RiesgoResumen(
      boolean disponible,
      String algoritmo,
      String origen,
      int muestras,
      Double exactitudValidacion,
      String mensaje,
      List<RiesgoProyecto> proyectos) {}

  public record RiesgoProyecto(
      UUID proyectoId,
      String codigo,
      String nombre,
      double probabilidad,
      String nivel,
      List<String> factores) {}

  public record PronosticoResumen(
      boolean disponible,
      String algoritmo,
      String origen,
      int mesesHistoricos,
      Double r2Solicitudes,
      Double r2Ingresos,
      String mensaje,
      List<PuntoMensual> historico,
      List<PuntoMensual> proyeccion) {}

  public record PuntoMensual(
      LocalDate periodo,
      long solicitudes,
      BigDecimal ingresos,
      boolean estimado) {}
}
