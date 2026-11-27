package com.atelier.gestion.auth.email;

import com.atelier.gestion.common.exception.ReglaNegocioException;
import com.atelier.gestion.usuario.entity.Usuario;
import com.atelier.gestion.usuario.repository.UsuarioRepository;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;
import org.apache.commons.lang3.StringUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EmailVerificationService {
  private final VerificacionCorreoRepository tokens;
  private final UsuarioRepository usuarios;
  private final VerificationMailSender sender;
  private final EmailVerificationProperties properties;
  private final SecureRandom random = new SecureRandom();
  public EmailVerificationService(VerificacionCorreoRepository tokens, UsuarioRepository usuarios,
                                  VerificationMailSender sender, EmailVerificationProperties properties) {
    this.tokens = tokens; this.usuarios = usuarios; this.sender = sender; this.properties = properties;
  }
  public boolean habilitado() { return properties.verificationEnabled(); }

  @Transactional public void iniciar(Usuario usuario) {
    if (!habilitado()) return;
    if (StringUtils.isBlank(properties.publicBaseUrl()) || properties.tokenMinutes() < 1) {
      throw new IllegalStateException("Configura PUBLIC_APP_URL y un vencimiento válido para verificar correos");
    }
    String token = nuevoToken();
    OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
    tokens.findByUsuarioId(usuario.getId()).ifPresent(old -> { tokens.delete(old); tokens.flush(); });
    tokens.save(new VerificacionCorreo(usuario, hash(token), now.plusMinutes(properties.tokenMinutes()), now));
    String base = StringUtils.removeEnd(properties.publicBaseUrl().trim(), "/");
    sender.send(usuario.getCorreo(), base + "/verificar-correo#token=" + URLEncoder.encode(token, StandardCharsets.UTF_8));
  }

  @Transactional public void reenviar(String correo) {
    if (!habilitado()) return;
    usuarios.findByCorreoIgnoreCase(StringUtils.lowerCase(StringUtils.trim(correo))).ifPresent(usuario -> {
      if (!usuario.verificacionPendiente() || !usuario.isActivo()) return;
      OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
      boolean reciente = tokens.findByUsuarioId(usuario.getId())
        .map(t -> t.getEnviadoEn().isAfter(now.minusSeconds(properties.resendCooldownSeconds()))).orElse(false);
      if (!reciente) iniciar(usuario);
    });
  }

  @Transactional public void confirmar(String token) {
    if (!habilitado()) throw new ReglaNegocioException("La verificación de correo no está habilitada");
    if (StringUtils.isBlank(token) || token.length() > 200) throw new ReglaNegocioException("Enlace de verificación inválido o vencido");
    VerificacionCorreo item = tokens.findByTokenHash(hash(token))
      .orElseThrow(() -> new ReglaNegocioException("Enlace de verificación inválido o vencido"));
    OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
    if (!item.getExpiraEn().isAfter(now)) throw new ReglaNegocioException("Enlace de verificación inválido o vencido");
    Usuario usuario = item.getUsuario();
    if (!usuario.verificacionPendiente() || !usuario.isActivo()) throw new ReglaNegocioException("Enlace de verificación inválido o vencido");
    usuario.verificarCorreo(now);
    tokens.delete(item);
  }

  private String nuevoToken() { byte[] bytes = new byte[32]; random.nextBytes(bytes); return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes); }
  private String hash(String token) {
    try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8))); }
    catch (NoSuchAlgorithmException ex) { throw new IllegalStateException(ex); }
  }
}
