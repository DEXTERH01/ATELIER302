package com.atelier.gestion.notificacion.controller;

import com.atelier.gestion.common.api.PaginaRespuesta;
import com.atelier.gestion.notificacion.dto.NotificacionDtos.Respuesta;
import com.atelier.gestion.notificacion.service.NotificacionService;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/notificaciones")
@PreAuthorize("isAuthenticated()")
public class NotificacionController {
  private final NotificacionService service;

  public NotificacionController(NotificacionService service) { this.service = service; }

  @GetMapping
  public PaginaRespuesta<Respuesta> listar(
      @RequestParam(defaultValue = "false") boolean soloNoLeidas,
      @RequestParam(defaultValue = "0") int pagina,
      @RequestParam(defaultValue = "30") int tamano) {
    return service.listar(soloNoLeidas, pagina, tamano);
  }

  @PatchMapping("/{id}/leer")
  public Respuesta marcarLeida(@PathVariable UUID id) { return service.marcarLeida(id); }

  @PatchMapping("/leer-todas")
  public ResponseEntity<Void> marcarTodasLeidas() {
    service.marcarTodasLeidas();
    return ResponseEntity.noContent().build();
  }
}
