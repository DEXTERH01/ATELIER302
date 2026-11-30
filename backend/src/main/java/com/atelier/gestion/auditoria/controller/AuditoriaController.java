package com.atelier.gestion.auditoria.controller;

import com.atelier.gestion.auditoria.dto.AuditoriaDtos.Respuesta;
import com.atelier.gestion.auditoria.service.ConsultaAuditoriaService;
import com.atelier.gestion.common.api.PaginaRespuesta;
import java.time.LocalDate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auditoria")
@PreAuthorize("hasRole('ADMINISTRADOR')")
public class AuditoriaController {
  private final ConsultaAuditoriaService service;
  public AuditoriaController(ConsultaAuditoriaService service) { this.service = service; }

  @GetMapping
  public PaginaRespuesta<Respuesta> listar(@RequestParam(defaultValue = "0") int pagina,
      @RequestParam(defaultValue = "30") int tamano,
      @RequestParam(required = false) String q,
      @RequestParam(required = false) String accion,
      @RequestParam(required = false) String recurso,
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {
    return service.listar(pagina, tamano, q, accion, recurso, desde, hasta);
  }
}
