package com.atelier.gestion.asistente.service;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.atelier.gestion.asistente.exception.AsistenteException;
import com.atelier.gestion.config.GroqProperties;
import java.util.List;
import org.junit.jupiter.api.Test;

class GroqApiClientTest {
  @Test
  void noIntentaConectarseCuandoLaIntegracionEstaDeshabilitada() {
    var properties = new GroqProperties(false, "", "llama-3.3-70b-versatile",
        "https://api.groq.com/openai/v1", 350);
    var client = new GroqApiClient(properties);

    assertThatThrownBy(() -> client.completar(List.of(new GroqClient.Mensaje("user", "hola"))))
        .isInstanceOf(AsistenteException.class)
        .hasMessageContaining("no está habilitado");
  }
}
