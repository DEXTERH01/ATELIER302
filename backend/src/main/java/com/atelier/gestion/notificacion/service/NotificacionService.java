package com.atelier.gestion.notificacion.service;

import static com.atelier.gestion.notificacion.dto.NotificacionDtos.*;

import com.atelier.gestion.common.api.PaginaRespuesta;
import com.atelier.gestion.common.exception.RecursoNoEncontradoException;
import com.atelier.gestion.common.exception.ReglaNegocioException;
import com.atelier.gestion.notificacion.entity.*;
import com.atelier.gestion.notificacion.repository.NotificacionRepository;
import com.atelier.gestion.proyecto.entity.Proyecto;
import com.atelier.gestion.security.SesionActual;
import com.atelier.gestion.usuario.entity.Usuario;
import com.atelier.gestion.usuario.repository.UsuarioRepository;
import java.time.*;
import java.util.Objects;
import org.apache.commons.lang3.StringUtils;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificacionService {
  private final NotificacionRepository notificaciones;
  private final UsuarioRepository usuarios;
  private final SesionActual sesion;
  private final Clock clock;

  public NotificacionService(NotificacionRepository notificaciones, UsuarioRepository usuarios,
      SesionActual sesion, Clock clock) {
    this.notificaciones = notificaciones;
    this.usuarios = usuarios;
    this.sesion = sesion;
    this.clock = clock;
  }

  @Transactional(readOnly = true)
  public PaginaRespuesta<Respuesta> listar(boolean soloNoLeidas, int pagina, int tamano) {
    if (pagina < 0 || tamano < 1) throw new ReglaNegocioException("Paginación inválida");
    Usuario usuario = sesion.usuario();
    PageRequest pageable = PageRequest.of(pagina, Math.min(tamano, 100),
        Sort.by(Sort.Direction.DESC, "creadaEn", "id"));
    Page<Notificacion> resultado = soloNoLeidas
        ? notificaciones.findByUsuarioIdAndLeidaFalse(usuario.getId(), pageable)
        : notificaciones.findByUsuarioId(usuario.getId(), pageable);
    return PaginaRespuesta.desde(resultado.map(this::dto));
  }

  @Transactional
  public Respuesta marcarLeida(java.util.UUID id) {
    Usuario usuario = sesion.usuario();
    Notificacion notificacion = notificaciones.findByIdAndUsuarioId(id, usuario.getId())
        .orElseThrow(() -> new RecursoNoEncontradoException("Notificación no encontrada"));
    notificacion.marcarLeida(OffsetDateTime.now(clock));
    return dto(notificacion);
  }

  @Transactional
  public int marcarTodasLeidas() {
    return notificaciones.marcarTodasLeidas(sesion.usuario().getId(), OffsetDateTime.now(clock));
  }

  @Transactional
  public void notificarUsuario(Usuario destinatario, Proyecto proyecto, TipoNotificacion tipo,
      String titulo, String mensaje) {
    if (destinatario == null || !destinatario.isActivo()) return;
    notificaciones.save(new Notificacion(destinatario, proyecto, limitar(titulo, 160),
        limitar(mensaje, 600), tipo, OffsetDateTime.now(clock)));
  }

  @Transactional
  public void notificarCliente(Proyecto proyecto, TipoNotificacion tipo, String titulo, String mensaje) {
    if (proyecto.getCliente() != null) {
      notificarUsuario(proyecto.getCliente().getUsuario(), proyecto, tipo, titulo, mensaje);
    }
  }

  @Transactional
  public void notificarEncargado(Proyecto proyecto, TipoNotificacion tipo, String titulo, String mensaje) {
    if (proyecto.getEncargado() != null) {
      notificarUsuario(proyecto.getEncargado().getUsuario(), proyecto, tipo, titulo, mensaje);
    } else {
      notificarAdministradores(proyecto, tipo, titulo, mensaje);
    }
  }

  @Transactional
  public void notificarParticipantes(Proyecto proyecto, Usuario actor, TipoNotificacion tipo,
      String titulo, String mensaje) {
    Usuario cliente = proyecto.getCliente() == null ? null : proyecto.getCliente().getUsuario();
    Usuario encargado = proyecto.getEncargado() == null ? null : proyecto.getEncargado().getUsuario();
    if (!mismoUsuario(cliente, actor)) notificarUsuario(cliente, proyecto, tipo, titulo, mensaje);
    if (!mismoUsuario(encargado, actor) && !mismoUsuario(encargado, cliente)) {
      notificarUsuario(encargado, proyecto, tipo, titulo, mensaje);
    }
  }

  @Transactional
  public void notificarAdministradores(Proyecto proyecto, TipoNotificacion tipo,
      String titulo, String mensaje) {
    usuarios.findByRolNombreAndActivoTrue("ADMINISTRADOR")
        .forEach(usuario -> notificarUsuario(usuario, proyecto, tipo, titulo, mensaje));
  }

  private boolean mismoUsuario(Usuario primero, Usuario segundo) {
    return primero != null && segundo != null && Objects.equals(primero.getId(), segundo.getId());
  }

  private String limitar(String valor, int maximo) {
    return StringUtils.left(StringUtils.trim(valor), maximo);
  }

  private Respuesta dto(Notificacion n) {
    Proyecto proyecto = n.getProyecto();
    return new Respuesta(n.getId(), proyecto == null ? null : proyecto.getId(), n.getTitulo(),
        n.getMensaje(), n.getTipo(), n.isLeida(), n.getCreadaEn(), n.getLeidaEn());
  }
}
