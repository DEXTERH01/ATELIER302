package com.atelier.gestion.asistente.controller;

import static com.atelier.gestion.asistente.dto.AsistenteDtos.*;

import com.atelier.gestion.asistente.service.AsistenteService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/asistente")
@PreAuthorize("isAuthenticated()")
public class AsistenteController {
  private final AsistenteService service;

  public AsistenteController(AsistenteService service) {
    this.service = service;
  }

  @PostMapping("/chat")
  public Respuesta chat(@Valid @RequestBody Consulta consulta, Authentication authentication) {
    String rol = authentication.getAuthorities().stream()
        .map(authority -> authority.getAuthority().replaceFirst("^ROLE_", ""))
        .findFirst()
        .orElse("USUARIO");
    return service.responder(consulta, rol);
  }
}
