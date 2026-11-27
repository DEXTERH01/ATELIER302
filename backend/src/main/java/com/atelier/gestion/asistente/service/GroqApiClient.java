package com.atelier.gestion.asistente.service;

import com.atelier.gestion.asistente.exception.AsistenteException;
import com.atelier.gestion.config.GroqProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Duration;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.http.client.SimpleClientHttpRequestFactory;

@Component
public class GroqApiClient implements GroqClient {
  private final GroqProperties properties;
  private final RestClient restClient;

  public GroqApiClient(GroqProperties properties) {
    this.properties = properties;
    var requestFactory = new SimpleClientHttpRequestFactory();
    requestFactory.setConnectTimeout(Duration.ofSeconds(5));
    requestFactory.setReadTimeout(Duration.ofSeconds(18));
    this.restClient = RestClient.builder()
        .baseUrl(properties.baseUrl())
        .requestFactory(requestFactory)
        .build();
  }

  @Override
  public String completar(List<Mensaje> mensajes) {
    if (!properties.enabled() || !StringUtils.hasText(properties.apiKey())) {
      throw unavailable("El asistente inteligente todavía no está habilitado.");
    }

    var request = new GroqRequest(
        properties.model(), mensajes, 0.25, properties.maxCompletionTokens());
    try {
      GroqResponse response = restClient.post()
          .uri("/chat/completions")
          .contentType(MediaType.APPLICATION_JSON)
          .headers(headers -> headers.setBearerAuth(properties.apiKey()))
          .body(request)
          .retrieve()
          .body(GroqResponse.class);

      if (response == null || response.choices() == null || response.choices().isEmpty()
          || response.choices().getFirst().message() == null
          || !StringUtils.hasText(response.choices().getFirst().message().content())) {
        throw unavailable("El asistente no pudo preparar una respuesta en este momento.");
      }
      return response.choices().getFirst().message().content().trim();
    } catch (RestClientResponseException ex) {
      if (ex.getStatusCode().value() == 429) {
        throw new AsistenteException(HttpStatus.TOO_MANY_REQUESTS, "ASSISTANT_RATE_LIMIT",
            "El asistente recibió muchas consultas. Inténtalo nuevamente en un momento.");
      }
      throw unavailable("El servicio de ayuda inteligente no está disponible temporalmente.");
    } catch (ResourceAccessException ex) {
      throw unavailable("El servicio de ayuda inteligente tardó demasiado en responder.");
    }
  }

  private AsistenteException unavailable(String message) {
    return new AsistenteException(HttpStatus.SERVICE_UNAVAILABLE, "ASSISTANT_UNAVAILABLE", message);
  }

  private record GroqRequest(
      String model,
      List<Mensaje> messages,
      double temperature,
      @JsonProperty("max_completion_tokens") int maxCompletionTokens) {}

  private record GroqResponse(List<Choice> choices) {}
  private record Choice(ResponseMessage message) {}
  private record ResponseMessage(String content) {}
}
