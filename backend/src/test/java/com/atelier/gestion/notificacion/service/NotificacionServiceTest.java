package com.atelier.gestion.notificacion.service;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.atelier.gestion.common.exception.RecursoNoEncontradoException;
import com.atelier.gestion.notificacion.entity.*;
import com.atelier.gestion.notificacion.repository.NotificacionRepository;
import com.atelier.gestion.proyecto.entity.Proyecto;
import com.atelier.gestion.security.SesionActual;
import com.atelier.gestion.usuario.entity.Usuario;
import com.atelier.gestion.usuario.repository.UsuarioRepository;
import java.time.*;
import java.util.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.data.domain.*;

class NotificacionServiceTest {
  private final NotificacionRepository repo = mock(NotificacionRepository.class);
  private final UsuarioRepository usuarios = mock(UsuarioRepository.class);
  private final SesionActual sesion = mock(SesionActual.class);
  private final Clock clock = Clock.fixed(Instant.parse("2026-11-23T15:30:00Z"), ZoneOffset.UTC);
  private final NotificacionService service = new NotificacionService(repo, usuarios, sesion, clock);
  private final Usuario usuario = mock(Usuario.class);
  private final UUID usuarioId = UUID.randomUUID();

  @BeforeEach
  void prepararUsuario() {
    when(usuario.getId()).thenReturn(usuarioId);
    when(usuario.isActivo()).thenReturn(true);
    when(sesion.usuario()).thenReturn(usuario);
  }

  @Test
  void listaSoloNotificacionesNoLeidasDelUsuarioActual() {
    Notificacion notificacion = mock(Notificacion.class);
    when(notificacion.getTipo()).thenReturn(TipoNotificacion.ACCION);
    when(notificacion.getCreadaEn()).thenReturn(OffsetDateTime.now(clock));
    when(notificacion.getTitulo()).thenReturn("Acción pendiente");
    when(notificacion.getMensaje()).thenReturn("Revisar proyecto");
    when(repo.findByUsuarioIdAndLeidaFalse(eq(usuarioId), any(Pageable.class)))
        .thenReturn(new PageImpl<>(List.of(notificacion)));

    var pagina = service.listar(true, 0, 20);

    assertThat(pagina.contenido()).hasSize(1);
    assertThat(pagina.contenido().getFirst().titulo()).isEqualTo("Acción pendiente");
    verify(repo).findByUsuarioIdAndLeidaFalse(eq(usuarioId), argThat(p ->
        p.getPageNumber() == 0 && p.getPageSize() == 20));
    verify(repo, never()).findByUsuarioId(any(), any());
  }

  @Test
  void noPermiteMarcarUnaNotificacionDeOtroUsuario() {
    UUID notificacionId = UUID.randomUUID();
    when(repo.findByIdAndUsuarioId(notificacionId, usuarioId)).thenReturn(Optional.empty());

    assertThatThrownBy(() -> service.marcarLeida(notificacionId))
        .isInstanceOf(RecursoNoEncontradoException.class)
        .hasMessageContaining("Notificación no encontrada");
  }

  @Test
  void creaNotificacionConFechaControladaYOmitiendoUsuariosInactivos() {
    Proyecto proyecto = mock(Proyecto.class);
    service.notificarUsuario(usuario, proyecto, TipoNotificacion.ALERTA, "  Alerta  ", "  Mensaje  ");

    ArgumentCaptor<Notificacion> captor = ArgumentCaptor.forClass(Notificacion.class);
    verify(repo).save(captor.capture());
    assertThat(captor.getValue().getUsuario()).isSameAs(usuario);
    assertThat(captor.getValue().getTitulo()).isEqualTo("Alerta");
    assertThat(captor.getValue().getMensaje()).isEqualTo("Mensaje");
    assertThat(captor.getValue().getCreadaEn()).isEqualTo(OffsetDateTime.now(clock));

    Usuario inactivo = mock(Usuario.class);
    when(inactivo.isActivo()).thenReturn(false);
    service.notificarUsuario(inactivo, proyecto, TipoNotificacion.INFORMATIVA, "Título", "Mensaje");
    verify(repo, times(1)).save(any());
  }
}
