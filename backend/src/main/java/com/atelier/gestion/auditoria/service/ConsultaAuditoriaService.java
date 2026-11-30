package com.atelier.gestion.auditoria.service;

import static com.atelier.gestion.auditoria.dto.AuditoriaDtos.*;

import com.atelier.gestion.auditoria.entity.Auditoria;
import com.atelier.gestion.auditoria.repository.AuditoriaRepository;
import com.atelier.gestion.common.api.PaginaRespuesta;
import com.atelier.gestion.common.exception.ReglaNegocioException;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.Locale;
import java.util.Set;
import org.apache.commons.lang3.StringUtils;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ConsultaAuditoriaService {
  private static final ZoneId LIMA = ZoneId.of("America/Lima");
  private static final OffsetDateTime FECHA_MINIMA = OffsetDateTime.parse("0001-01-01T00:00:00Z");
  private static final OffsetDateTime FECHA_MAXIMA = OffsetDateTime.parse("9999-12-31T23:59:59Z");
  private static final Set<String> ACCIONES = Set.of("INSERT", "UPDATE", "DELETE", "LOGIN", "LOGOUT", "EXPORT");
  private final AuditoriaRepository auditoria;

  public ConsultaAuditoriaService(AuditoriaRepository auditoria) { this.auditoria = auditoria; }

  @Transactional(readOnly = true)
  public PaginaRespuesta<Respuesta> listar(int pagina, int tamano, String q, String accion,
      String recurso, LocalDate desde, LocalDate hasta) {
    if (pagina < 0 || tamano < 1) throw new ReglaNegocioException("Paginación inválida");
    String texto = StringUtils.lowerCase(StringUtils.trimToEmpty(q), Locale.ROOT);
    String accionNormalizada = StringUtils.upperCase(StringUtils.trimToEmpty(accion));
    String recursoNormalizado = StringUtils.lowerCase(StringUtils.trimToEmpty(recurso));
    if (texto != null && texto.length() > 100) throw new ReglaNegocioException("La búsqueda admite hasta 100 caracteres");
    if (!accionNormalizada.isEmpty() && !ACCIONES.contains(accionNormalizada)) throw new ReglaNegocioException("Acción de auditoría inválida");
    if (recursoNormalizado != null && recursoNormalizado.length() > 80) throw new ReglaNegocioException("Recurso de auditoría inválido");
    if (desde != null && hasta != null && desde.isAfter(hasta)) throw new ReglaNegocioException("El rango de fechas es inválido");
    OffsetDateTime inicio = desde == null ? FECHA_MINIMA : desde.atStartOfDay(LIMA).toOffsetDateTime();
    OffsetDateTime finExclusivo = hasta == null || hasta.equals(LocalDate.MAX)
        ? FECHA_MAXIMA : hasta.plusDays(1).atStartOfDay(LIMA).toOffsetDateTime();
    return PaginaRespuesta.desde(auditoria.buscar(texto, accionNormalizada, recursoNormalizado, inicio, finExclusivo,
        PageRequest.of(pagina, Math.min(tamano, 100), Sort.by(Sort.Order.desc("creadoEn"), Sort.Order.desc("id"))))
        .map(this::dto));
  }

  private Respuesta dto(Auditoria a) {
    String nombre = a.getUsuario() == null ? "Sistema" : a.getUsuario().getNombres() + " " + a.getUsuario().getApellidos();
    String correo = a.getUsuario() == null ? null : a.getUsuario().getCorreo();
    return new Respuesta(a.getId(), nombre, correo, a.getTablaAfectada(), a.getIdRegistro(),
        a.getAccion(), a.getDetalle(), a.getCreadoEn());
  }
}

