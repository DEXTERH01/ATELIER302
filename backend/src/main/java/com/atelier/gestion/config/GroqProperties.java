package com.atelier.gestion.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "atelier.groq")
public record GroqProperties(
    boolean enabled,
    String apiKey,
    String model,
    String baseUrl,
    int maxCompletionTokens) {}
