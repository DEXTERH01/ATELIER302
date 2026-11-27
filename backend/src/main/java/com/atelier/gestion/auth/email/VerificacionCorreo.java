package com.atelier.gestion.auth.email;

import com.atelier.gestion.usuario.entity.Usuario;
import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity @Table(name = "verificaciones_correo")
public class VerificacionCorreo {
  @Id @Column(name = "id_verificacion") private UUID id;
  @OneToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "id_usuario") private Usuario usuario;
  @Column(name = "token_hash", nullable = false, length = 64) private String tokenHash;
  @Column(name = "expira_en", nullable = false) private OffsetDateTime expiraEn;
  @Column(name = "enviado_en", nullable = false) private OffsetDateTime enviadoEn;
  protected VerificacionCorreo() {}
  public VerificacionCorreo(Usuario usuario, String tokenHash, OffsetDateTime expiraEn, OffsetDateTime enviadoEn) {
    this.id = UUID.randomUUID(); this.usuario = usuario; this.tokenHash = tokenHash;
    this.expiraEn = expiraEn; this.enviadoEn = enviadoEn;
  }
  public Usuario getUsuario() { return usuario; }
  public OffsetDateTime getExpiraEn() { return expiraEn; }
  public OffsetDateTime getEnviadoEn() { return enviadoEn; }
}
