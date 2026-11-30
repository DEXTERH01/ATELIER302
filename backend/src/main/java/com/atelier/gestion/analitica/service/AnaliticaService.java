package com.atelier.gestion.analitica.service;

import static com.atelier.gestion.analitica.dto.AnaliticaDtos.*;
import static com.atelier.gestion.analitica.repository.AnaliticaDatos.*;

import com.atelier.gestion.analitica.ml.RegresionLineal;
import com.atelier.gestion.analitica.ml.RegresionLogistica;
import com.atelier.gestion.analitica.repository.AnaliticaRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AnaliticaService {
  private static final String REAL = "REAL";
  private static final String DEMO = "SINTETICO_DEMO";
  private final AnaliticaRepository repository;
  private final Clock clock;

  public AnaliticaService(AnaliticaRepository repository, Clock clock) {
    this.repository = repository; this.clock = clock;
  }

  @Transactional(readOnly = true)
  public Resumen resumen() {
    RiesgoResumen riesgo = calcularRiesgo();
    PronosticoResumen pronostico = calcularPronostico();
    boolean demostracion = DEMO.equals(riesgo.origen()) || DEMO.equals(pronostico.origen());
    return new Resumen(demostracion, riesgo, pronostico, OffsetDateTime.now(clock));
  }

  private RiesgoResumen calcularRiesgo() {
    Seleccion<MuestraRiesgo> seleccion = seleccionar(repository.listarMuestras(REAL),
        repository.listarMuestras(DEMO), 30);
    List<MuestraRiesgo> datos = seleccion.datos();
    long positivas = datos.stream().filter(MuestraRiesgo::tuvoRetraso).count();
    if (datos.size() < 30 || positivas < 5 || datos.size() - positivas < 5) {
      return new RiesgoResumen(false, "REGRESION_LOGISTICA", seleccion.origen(), datos.size(), null,
          "Se requieren al menos 30 casos históricos y cinco resultados de cada clase.", List.of());
    }
    List<RegresionLogistica.Muestra> muestras = datos.stream()
        .map(m -> new RegresionLogistica.Muestra(m.caracteristicas(), m.tuvoRetraso())).toList();
    double exactitud = RegresionLogistica.exactitudValidacionCruzada(muestras, 5);
    RegresionLogistica.Modelo modelo = RegresionLogistica.entrenar(muestras);
    List<RiesgoProyecto> proyectos = repository.listarProyectosAnalizables(LocalDate.now(clock)).stream()
        .map(p -> riesgo(p, modelo)).toList();
    String mensaje = DEMO.equals(seleccion.origen())
        ? "Resultado experimental entrenado con casos sintéticos de demostración."
        : "Resultado entrenado con casos históricos reales anonimizados.";
    return new RiesgoResumen(true, "REGRESION_LOGISTICA", seleccion.origen(), datos.size(),
        redondear(exactitud), mensaje, proyectos);
  }

  private RiesgoProyecto riesgo(ProyectoAnalizable proyecto, RegresionLogistica.Modelo modelo) {
    double probabilidad = redondear(modelo.probabilidad(proyecto.caracteristicas()));
    String nivel = probabilidad >= 0.65 ? "ALTO" : probabilidad >= 0.35 ? "MEDIO" : "BAJO";
    List<String> factores = new ArrayList<>();
    if (proyecto.tareasVencidas() > 0) factores.add(proyecto.tareasVencidas() + " tarea(s) vencida(s)");
    if (proyecto.tareasBloqueadas() > 0) factores.add(proyecto.tareasBloqueadas() + " tarea(s) bloqueada(s)");
    if (proyecto.observacionesAbiertas() > 0) factores.add(proyecto.observacionesAbiertas() + " observación(es) abierta(s)");
    if (proyecto.rondasCambio() >= 2) factores.add(proyecto.rondasCambio() + " rondas de cambio");
    if (proyecto.areaTerreno() > 650) factores.add("Escala superior a 650 m²");
    if (factores.isEmpty()) factores.add("Sin señales operativas críticas registradas");
    return new RiesgoProyecto(proyecto.id(), proyecto.codigo(), proyecto.nombre(), probabilidad, nivel, factores);
  }

  private PronosticoResumen calcularPronostico() {
    Seleccion<MetricaMensual> seleccion = seleccionar(repository.listarMetricas(REAL),
        repository.listarMetricas(DEMO), 12);
    List<MetricaMensual> datos = seleccion.datos();
    if (datos.size() < 12) {
      return new PronosticoResumen(false, "REGRESION_LINEAL", seleccion.origen(), datos.size(), null, null,
          "Se requieren al menos 12 meses de métricas consolidadas.", List.of(), List.of());
    }
    var solicitudes = RegresionLineal.ajustar(datos.stream()
        .map(m -> (double) m.solicitudes()).toList());
    var ingresos = RegresionLineal.ajustar(datos.stream()
        .map(m -> m.ingresosValidados().doubleValue()).toList());
    List<PuntoMensual> historico = datos.stream().skip(Math.max(0, datos.size() - 12L))
        .map(m -> new PuntoMensual(m.periodo(), m.solicitudes(), m.ingresosValidados(), false)).toList();
    List<PuntoMensual> proyeccion = new ArrayList<>();
    LocalDate ultimo = datos.getLast().periodo();
    for (int horizonte = 1; horizonte <= 3; horizonte++) {
      double x = datos.size() - 1 + horizonte;
      long solicitudesEstimadas = Math.max(0, Math.round(solicitudes.predecir(x)));
      BigDecimal ingresosEstimados = BigDecimal.valueOf(Math.max(0, ingresos.predecir(x)))
          .setScale(2, RoundingMode.HALF_UP);
      proyeccion.add(new PuntoMensual(ultimo.plusMonths(horizonte), solicitudesEstimadas, ingresosEstimados, true));
    }
    String mensaje = DEMO.equals(seleccion.origen())
        ? "Pronóstico demostrativo; no representa una proyección financiera real."
        : "Pronóstico basado en métricas operativas reales.";
    return new PronosticoResumen(true, "REGRESION_LINEAL", seleccion.origen(), datos.size(),
        redondear(solicitudes.r2()), redondear(ingresos.r2()), mensaje, historico, proyeccion);
  }

  private <T> Seleccion<T> seleccionar(List<T> reales, List<T> sinteticos, int minimo) {
    if (reales.size() >= minimo) return new Seleccion<>(REAL, reales);
    if (sinteticos.size() >= minimo) return new Seleccion<>(DEMO, sinteticos);
    return reales.size() >= sinteticos.size() ? new Seleccion<>(REAL, reales) : new Seleccion<>(DEMO, sinteticos);
  }

  private double redondear(double valor) {
    return Math.round(valor * 10_000d) / 10_000d;
  }

  private record Seleccion<T>(String origen, List<T> datos) {}
}
