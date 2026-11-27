package com.atelier.gestion.usuario.controller;

import com.atelier.gestion.usuario.dto.UsuarioDtos.Actualizar;
import com.atelier.gestion.usuario.dto.UsuarioDtos.Respuesta;
import com.atelier.gestion.usuario.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/perfil")
public class PerfilController {
  private final UsuarioService service;

  public PerfilController(UsuarioService service) {
    this.service = service;
  }

  @GetMapping
  public Respuesta obtener() {
    return service.miPerfil();
  }

  @PatchMapping
  public Respuesta actualizar(@Valid @RequestBody Actualizar req) {
    return service.actualizarMiPerfil(req);
  }
}
