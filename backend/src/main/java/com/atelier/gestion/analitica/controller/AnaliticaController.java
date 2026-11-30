package com.atelier.gestion.analitica.controller;

import com.atelier.gestion.analitica.dto.AnaliticaDtos.Resumen;
import com.atelier.gestion.analitica.service.AnaliticaService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/analitica")
@PreAuthorize("hasAnyRole('ADMINISTRADOR','ENCARGADO')")
public class AnaliticaController {
  private final AnaliticaService service;

  public AnaliticaController(AnaliticaService service) { this.service = service; }

  @GetMapping("/resumen")
  public Resumen resumen() { return service.resumen(); }
}
