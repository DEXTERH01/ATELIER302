package com.atelier.gestion.notificacion.repository;

import com.atelier.gestion.notificacion.entity.Notificacion;
import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface NotificacionRepository extends JpaRepository<Notificacion, UUID> {
  Page<Notificacion> findByUsuarioId(UUID usuarioId, Pageable pageable);
  Page<Notificacion> findByUsuarioIdAndLeidaFalse(UUID usuarioId, Pageable pageable);
  Optional<Notificacion> findByIdAndUsuarioId(UUID id, UUID usuarioId);

  @Modifying(clearAutomatically = true, flushAutomatically = true)
  @Query("update Notificacion n set n.leida=true,n.leidaEn=:fecha "
      + "where n.usuario.id=:usuarioId and n.leida=false")
  int marcarTodasLeidas(@Param("usuarioId") UUID usuarioId, @Param("fecha") OffsetDateTime fecha);
}
