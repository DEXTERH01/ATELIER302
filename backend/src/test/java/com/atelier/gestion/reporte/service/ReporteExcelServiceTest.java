package com.atelier.gestion.reporte.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.atelier.gestion.asignacion.repository.AsignacionRepository;
import com.atelier.gestion.asignacion.entity.Asignacion;
import com.atelier.gestion.auditoria.service.AuditoriaService;
import com.atelier.gestion.cliente.entity.Cliente;
import com.atelier.gestion.empleado.entity.Empleado;
import com.atelier.gestion.especialidad.entity.Especialidad;
import com.atelier.gestion.estudio.repository.EstudioTecnicoRepository;
import com.atelier.gestion.pago.repository.PagoRepository;
import com.atelier.gestion.proyecto.entity.EstadoProyecto;
import com.atelier.gestion.proyecto.entity.Proyecto;
import com.atelier.gestion.proyecto.repository.ProyectoRepository;
import com.atelier.gestion.security.SesionActual;
import com.atelier.gestion.tarea.entity.*;
import com.atelier.gestion.tarea.repository.TareaRepository;
import com.atelier.gestion.usuario.entity.Usuario;
import java.io.ByteArrayInputStream;
import java.time.LocalDate;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.function.Supplier;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.junit.jupiter.api.Test;

class ReporteExcelServiceTest {
  private final ProyectoRepository proyectos = mock(ProyectoRepository.class);
  private final PagoRepository pagos = mock(PagoRepository.class);
  private final AsignacionRepository asignaciones = mock(AsignacionRepository.class);
  private final EstudioTecnicoRepository estudios = mock(EstudioTecnicoRepository.class);
  private final TareaRepository tareas = mock(TareaRepository.class);
  private final SesionActual sesion = mock(SesionActual.class);
  private final AuditoriaService auditoria = mock(AuditoriaService.class);
  private final ReporteExcelService service = new ReporteExcelService(proyectos, pagos, asignaciones, estudios, tareas,
      sesion, auditoria, Clock.fixed(Instant.parse("2026-11-27T15:30:00Z"), ZoneOffset.UTC));

  @Test void generaLibroConCabeceraDatosYAuditoria() throws Exception {
    Proyecto proyecto = mock(Proyecto.class); Cliente cliente = mock(Cliente.class); Usuario clienteUsuario = mock(Usuario.class);
    when(proyecto.getCodigo()).thenReturn("PROY-2026-0001"); when(proyecto.getNombre()).thenReturn("Casa Rivera");
    when(proyecto.getCliente()).thenReturn(cliente); when(cliente.getUsuario()).thenReturn(clienteUsuario);
    when(clienteUsuario.getNombres()).thenReturn("Ana"); when(clienteUsuario.getApellidos()).thenReturn("Rivera");
    when(proyecto.getEncargado()).thenReturn(null); when(proyecto.getTipoProyecto()).thenReturn("Vivienda");
    when(proyecto.getEstado()).thenReturn(EstadoProyecto.PROYECTO_ACTIVO); when(proyecto.getFechaSolicitud()).thenReturn(LocalDate.of(2026, 10, 21));
    when(proyecto.getFechaFinEstimada()).thenReturn(LocalDate.of(2027, 3, 20)); when(proyecto.isRequiereTramitePublico()).thenReturn(true);
    when(proyectos.findAllByOrderByFechaSolicitudDesc()).thenReturn(List.of(proyecto)); when(sesion.usuario()).thenReturn(mock(Usuario.class));

    byte[] archivo = service.proyectosPorEstado();

    assertThat(archivo).isNotEmpty();
    try (XSSFWorkbook libro = new XSSFWorkbook(new ByteArrayInputStream(archivo))) {
      assertThat(libro.getSheetAt(0).getSheetName()).isEqualTo("Proyectos por estado");
      assertThat(libro.getSheetAt(0).getRow(4).getCell(0).getStringCellValue()).isEqualTo("Código");
      assertThat(libro.getSheetAt(0).getRow(5).getCell(0).getStringCellValue()).isEqualTo("PROY-2026-0001");
      assertThat(libro.getSheetAt(0).getRow(5).getCell(5).getStringCellValue()).isEqualTo("PROYECTO_ACTIVO");
      assertThat(libro.getSheetAt(0).getRow(5).getCell(6).getLocalDateTimeCellValue().toLocalDate())
          .isEqualTo(LocalDate.of(2026, 10, 21));
    }
    verify(auditoria).registrar(any(), eq("reportes"), isNull(), eq("EXPORT"), argThat(detalle -> "PROYECTOS_POR_ESTADO".equals(detalle.get("reporte"))));
  }

  @Test void exportaTareasOrdenadasPorEspecialistaConVencimientoComoFecha() throws Exception {
    Tarea tareaAna = tarea("Ana", "Ríos", LocalDate.of(2026, 12, 1), PrioridadTarea.ALTA, EstadoTarea.PENDIENTE);
    Tarea tareaLuis = tarea("Luis", "Vega", null, PrioridadTarea.MEDIA, EstadoTarea.EN_PROCESO);
    when(tareas.findAllByOrderByFechaLimiteAsc()).thenReturn(List.of(tareaLuis, tareaAna));
    when(sesion.usuario()).thenReturn(mock(Usuario.class));

    byte[] archivo = service.tareasPorEspecialista();

    try (XSSFWorkbook libro = new XSSFWorkbook(new ByteArrayInputStream(archivo))) {
      var hoja = libro.getSheetAt(0);
      assertThat(hoja.getSheetName()).isEqualTo("Tareas por especialista");
      assertThat(hoja.getRow(4).getCell(5).getStringCellValue()).isEqualTo("Prioridad");
      assertThat(hoja.getRow(4).getCell(8).getStringCellValue()).isEqualTo("Vencimiento");
      assertThat(hoja.getRow(5).getCell(0).getStringCellValue()).isEqualTo("Ana Ríos");
      assertThat(hoja.getRow(5).getCell(5).getStringCellValue()).isEqualTo("ALTA");
      assertThat(hoja.getRow(5).getCell(6).getStringCellValue()).isEqualTo("PENDIENTE");
      assertThat(hoja.getRow(5).getCell(8).getCellType()).isEqualTo(CellType.NUMERIC);
      assertThat(hoja.getRow(5).getCell(8).getLocalDateTimeCellValue().toLocalDate()).isEqualTo(LocalDate.of(2026, 12, 1));
      assertThat(hoja.getRow(6).getCell(0).getStringCellValue()).isEqualTo("Luis Vega");
      assertThat(hoja.getRow(6).getCell(8).getStringCellValue()).isEmpty();
      assertThat(hoja.getCTWorksheet().getAutoFilter().getRef()).isEqualTo("A5:J7");
    }
    verify(auditoria).registrar(any(), eq("reportes"), isNull(), eq("EXPORT"), argThat(detalle ->
        "TAREAS_POR_ESPECIALISTA".equals(detalle.get("reporte")) && Integer.valueOf(2).equals(detalle.get("filas"))));
  }

  @Test void todosLosLibrosIndicanTituloGeneracionYFiltrosAunSinDatos() throws Exception {
    Map<String, Supplier<byte[]>> reportes = Map.of(
        "Proyectos por estado", service::proyectosPorEstado,
        "Pagos", service::pagos,
        "Carga técnica", service::cargaTecnica,
        "Tareas por especialista", service::tareasPorEspecialista);
    for (var reporte : reportes.entrySet()) {
      try (XSSFWorkbook libro = new XSSFWorkbook(new ByteArrayInputStream(reporte.getValue().get()))) {
        var hoja = libro.getSheetAt(0);
        assertThat(hoja.getRow(0).getCell(0).getStringCellValue())
            .isEqualTo("ATELIER | " + reporte.getKey());
        assertThat(hoja.getRow(1).getCell(0).getStringCellValue()).isEqualTo("Generado el");
        assertThat(hoja.getRow(1).getCell(1).getCellType()).isEqualTo(CellType.NUMERIC);
        assertThat(hoja.getRow(1).getCell(1).getLocalDateTimeCellValue())
            .isEqualTo(java.time.LocalDateTime.of(2026, 11, 27, 10, 30));
        assertThat(hoja.getRow(2).getCell(0).getStringCellValue()).isEqualTo("Filtros aplicados");
        assertThat(hoja.getRow(2).getCell(1).getStringCellValue()).isEqualTo("Todos los registros");
        assertThat(hoja.getCTWorksheet().getAutoFilter().getRef()).startsWith("A5:");
        assertThat((int) hoja.getPaneInformation().getHorizontalSplitPosition()).isEqualTo(5);
      }
    }
  }

  private Tarea tarea(String nombres, String apellidos, LocalDate limite,
      PrioridadTarea prioridad, EstadoTarea estado) {
    Tarea tarea = mock(Tarea.class);
    Asignacion asignacion = mock(Asignacion.class);
    Empleado empleado = mock(Empleado.class);
    Usuario usuario = mock(Usuario.class);
    Proyecto proyecto = mock(Proyecto.class);
    Especialidad especialidad = mock(Especialidad.class);
    when(tarea.getAsignacion()).thenReturn(asignacion);
    when(tarea.getTitulo()).thenReturn("Revisar planos");
    when(tarea.getPrioridad()).thenReturn(prioridad);
    when(tarea.getEstado()).thenReturn(estado);
    when(tarea.getFechaLimite()).thenReturn(limite);
    when(asignacion.getEmpleado()).thenReturn(empleado);
    when(asignacion.getProyecto()).thenReturn(proyecto);
    when(asignacion.getEspecialidad()).thenReturn(especialidad);
    when(empleado.getUsuario()).thenReturn(usuario);
    when(usuario.getNombres()).thenReturn(nombres);
    when(usuario.getApellidos()).thenReturn(apellidos);
    when(proyecto.getCodigo()).thenReturn("PROY-2026-0001");
    when(proyecto.getNombre()).thenReturn("Casa Rivera");
    when(especialidad.getNombre()).thenReturn("Arquitectura");
    return tarea;
  }
}
