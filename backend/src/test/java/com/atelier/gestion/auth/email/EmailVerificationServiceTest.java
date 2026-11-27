package com.atelier.gestion.auth.email;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.atelier.gestion.common.exception.ReglaNegocioException;
import com.atelier.gestion.usuario.entity.Usuario;
import com.atelier.gestion.usuario.repository.UsuarioRepository;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.test.util.ReflectionTestUtils;

class EmailVerificationServiceTest {
  private final VerificacionCorreoRepository tokens = mock(VerificacionCorreoRepository.class);
  private final UsuarioRepository usuarios = mock(UsuarioRepository.class);
  private final VerificationMailSender sender = mock(VerificationMailSender.class);
  private final EmailVerificationService service = new EmailVerificationService(tokens, usuarios, sender,
      new EmailVerificationProperties(true, "atelier@example.com", "https://atelier.example", 60, 60));
  private Usuario usuario;

  @BeforeEach void preparar() {
    usuario = new Usuario(mock(com.atelier.gestion.usuario.entity.Rol.class), "ana@example.com", "hash", "Ana", "Pérez", null);
    ReflectionTestUtils.setField(usuario, "id", UUID.randomUUID());
    usuario.requerirVerificacion();
  }

  @Test void enviaTokenAleatorioYGuardaSoloSuHash() {
    service.iniciar(usuario);
    ArgumentCaptor<VerificacionCorreo> captor = ArgumentCaptor.forClass(VerificacionCorreo.class);
    verify(tokens).save(captor.capture());
    ArgumentCaptor<String> link = ArgumentCaptor.forClass(String.class);
    verify(sender).send(eq("ana@example.com"), link.capture());
    String texto = link.getValue().split("#token=")[1];
    String hash = (String) ReflectionTestUtils.getField(captor.getValue(), "tokenHash");
    assertThat(link.getValue()).startsWith("https://atelier.example/verificar-correo#token=");
    assertThat(texto).hasSizeGreaterThan(30).doesNotContain(hash);
    assertThat(hash).matches("[0-9a-f]{64}");
  }

  @Test void confirmaUnaSolaVezYRechazaReutilizacion() {
    VerificacionCorreo item = new VerificacionCorreo(usuario, "hash", OffsetDateTime.now(ZoneOffset.UTC).plusMinutes(5), OffsetDateTime.now(ZoneOffset.UTC));
    when(tokens.findByTokenHash(anyString())).thenReturn(Optional.of(item), Optional.empty());
    service.confirmar("token-valido");
    assertThat(usuario.verificacionPendiente()).isFalse();
    assertThat(usuario.getCorreoVerificadoEn()).isNotNull();
    verify(tokens).delete(item);
    assertThatThrownBy(() -> service.confirmar("token-valido")).isInstanceOf(ReglaNegocioException.class);
  }

  @Test void rechazaTokenVencido() {
    VerificacionCorreo item = new VerificacionCorreo(usuario, "hash", OffsetDateTime.now(ZoneOffset.UTC).minusSeconds(1), OffsetDateTime.now(ZoneOffset.UTC).minusHours(2));
    when(tokens.findByTokenHash(anyString())).thenReturn(Optional.of(item));
    assertThatThrownBy(() -> service.confirmar("token-vencido")).isInstanceOf(ReglaNegocioException.class);
    assertThat(usuario.verificacionPendiente()).isTrue();
    verify(tokens, never()).delete(any());
  }

  @Test void limitaElReenvioSinRevelarSiExisteLaCuenta() {
    when(usuarios.findByCorreoIgnoreCase("ana@example.com")).thenReturn(Optional.of(usuario));
    when(tokens.findByUsuarioId(usuario.getId())).thenReturn(Optional.of(new VerificacionCorreo(usuario, "hash", OffsetDateTime.now(ZoneOffset.UTC).plusHours(1), OffsetDateTime.now(ZoneOffset.UTC))));
    service.reenviar("ana@example.com");
    service.reenviar("desconocida@example.com");
    verifyNoInteractions(sender);
  }
}
