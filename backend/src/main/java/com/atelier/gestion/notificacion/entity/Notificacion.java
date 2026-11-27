package com.atelier.gestion.notificacion.entity;

import com.atelier.gestion.proyecto.entity.Proyecto;
import com.atelier.gestion.usuario.entity.Usuario;
import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "notificaciones")
public class Notificacion {
  @Id @GeneratedValue @Column(name = "id_notificacion") private UUID id;
  @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "id_usuario") private Usuario usuario;
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "id_proyecto") private Proyecto proyecto;
  @Column(nullable = false, length = 160) private String titulo;
  @Column(nullable = false, length = 600) private String mensaje;
  @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) private TipoNotificacion tipo;
  @Column(nullable = false) private boolean leida;
  @Column(name = "creada_en", nullable = false) private OffsetDateTime creadaEn;
  @Column(name = "leida_en") private OffsetDateTime leidaEn;

  protected Notificacion() {}

  public Notificacion(Usuario usuario, Proyecto proyecto, String titulo, String mensaje,
      TipoNotificacion tipo, OffsetDateTime creadaEn) {
    this.usuario = usuario;
    this.proyecto = proyecto;
    this.titulo = titulo;
    this.mensaje = mensaje;
    this.tipo = tipo;
    this.creadaEn = creadaEn;
  }

  public void marcarLeida(OffsetDateTime fecha) {
    if (!leida) {
      leida = true;
      leidaEn = fecha;
    }
  }

  public UUID getId() { return id; }
  public Usuario getUsuario() { return usuario; }
  public Proyecto getProyecto() { return proyecto; }
  public String getTitulo() { return titulo; }
  public String getMensaje() { return mensaje; }
  public TipoNotificacion getTipo() { return tipo; }
  public boolean isLeida() { return leida; }
  public OffsetDateTime getCreadaEn() { return creadaEn; }
  public OffsetDateTime getLeidaEn() { return leidaEn; }
}
