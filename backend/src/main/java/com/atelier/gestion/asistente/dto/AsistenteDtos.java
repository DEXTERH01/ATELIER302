package com.atelier.gestion.asistente.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public final class AsistenteDtos {
  private AsistenteDtos() {}

  public record Mensaje(
      @NotBlank @Pattern(regexp = "user|assistant") String rol,
      @NotBlank @Size(max = 600) String contenido) {}

  public record Consulta(
      @NotEmpty @Size(max = 10) List<@Valid Mensaje> mensajes,
      @NotBlank @Size(max = 120) @Pattern(regexp = "/[a-zA-Z0-9_/-]*") String rutaActual) {}

  public record Respuesta(String respuesta) {}
}
