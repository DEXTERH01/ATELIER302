package com.atelier.gestion.asistente.service;

import java.util.List;

public interface GroqClient {
  String completar(List<Mensaje> mensajes);

  record Mensaje(String role, String content) {}
}
