package com.atelier.gestion.notificacion.dto;

import com.atelier.gestion.notificacion.entity.TipoNotificacion;
import java.time.OffsetDateTime;
import java.util.UUID;

public final class NotificacionDtos {
  private NotificacionDtos() {}

  public record Respuesta(UUID id, UUID proyectoId, String titulo, String mensaje,
      TipoNotificacion tipo, boolean leida, OffsetDateTime creadaEn, OffsetDateTime leidaEn) {}
}
