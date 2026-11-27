package com.atelier.gestion.auth.email;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

public interface VerificacionCorreoRepository extends JpaRepository<VerificacionCorreo, UUID> {
  @Lock(LockModeType.PESSIMISTIC_WRITE) Optional<VerificacionCorreo> findByTokenHash(String tokenHash);
  @Lock(LockModeType.PESSIMISTIC_WRITE) Optional<VerificacionCorreo> findByUsuarioId(UUID usuarioId);
}
