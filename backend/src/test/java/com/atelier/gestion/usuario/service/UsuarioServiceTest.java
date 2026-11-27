package com.atelier.gestion.usuario.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

import com.atelier.gestion.auditoria.service.AuditoriaService;
import com.atelier.gestion.security.SesionActual;
import com.atelier.gestion.usuario.dto.UsuarioDtos.Actualizar;
import com.atelier.gestion.usuario.entity.Rol;
import com.atelier.gestion.usuario.entity.Usuario;
import com.atelier.gestion.usuario.repository.RolRepository;
import com.atelier.gestion.usuario.repository.UsuarioRepository;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

class UsuarioServiceTest {
  private final UsuarioRepository usuarios = mock(UsuarioRepository.class);
  private final SesionActual sesion = mock(SesionActual.class);
  private final AuditoriaService auditoria = mock(AuditoriaService.class);
  private final UsuarioService service = new UsuarioService(usuarios, mock(RolRepository.class),
      mock(PasswordEncoder.class), sesion, auditoria);

  @Test
  void soloActualizaLosDatosPermitidosDelUsuarioAutenticado() {
    Rol rol = mock(Rol.class);
    when(rol.getNombre()).thenReturn("CLIENTE");
    Usuario actual = new Usuario(rol, "persona@atelier.pe", "hash", "Antes", "Usuario", "123");
    UUID id = UUID.randomUUID();
    ReflectionTestUtils.setField(actual, "id", id);
    when(sesion.usuario()).thenReturn(actual);

    var respuesta = service.actualizarMiPerfil(new Actualizar("  Nuevo  ", " Apellido ", "  "));

    assertThat(respuesta.id()).isEqualTo(id);
    assertThat(respuesta.nombres()).isEqualTo("Nuevo");
    assertThat(respuesta.apellidos()).isEqualTo("Apellido");
    assertThat(respuesta.telefono()).isNull();
    assertThat(respuesta.correo()).isEqualTo("persona@atelier.pe");
    assertThat(respuesta.rol()).isEqualTo("CLIENTE");
    verify(usuarios, never()).findById(any());
    verify(auditoria).registrar(eq(actual), eq("usuarios"), eq(id), eq("UPDATE"), any());
  }
}
