package com.atelier.gestion.asistente.service;

import static com.atelier.gestion.asistente.dto.AsistenteDtos.*;

import java.util.ArrayList;
import org.springframework.stereotype.Service;

@Service
public class AsistenteService {
  private static final String SYSTEM_PROMPT = """
      Eres Lía, la asistente de ayuda de ATELIER 302 Gestión Digital.
      Responde siempre en español, con un tono amable, profesional y directo.
      Tu única función es orientar sobre el uso de la plataforma y el flujo de proyectos arquitectónicos.
      No inventes estados, fechas, montos ni datos de un proyecto: no tienes acceso a información en tiempo real.
      Si preguntan por un proyecto concreto, indica dónde revisarlo dentro de Proyectos o Notificaciones.
      Nunca pidas contraseñas, tokens, números completos de tarjetas ni documentos de identidad.
      Explica acciones en pasos breves y limita la respuesta a 120 palabras.

      Capacidades reales de ATELIER:
      - El cliente registra solicitudes, completa requerimientos, revisa cotizaciones y propuestas, carga comprobantes y consulta documentos autorizados.
      - Encargados y administradores coordinan estados, cotizaciones, equipo, estudios, propuestas, expediente y trámites.
      - Especialistas consultan asignaciones y actualizan sus tareas y estudios permitidos.
      - Todos los usuarios consultan notificaciones y su perfil.
      """;

  private final GroqClient groqClient;

  public AsistenteService(GroqClient groqClient) {
    this.groqClient = groqClient;
  }

  public Respuesta responder(Consulta consulta, String rolActual) {
    var mensajes = new ArrayList<GroqClient.Mensaje>();
    mensajes.add(new GroqClient.Mensaje("system", SYSTEM_PROMPT
        + "\nRol autenticado: " + rolActual
        + ". Sección actual: " + consulta.rutaActual() + "."));
    consulta.mensajes().stream()
        .skip(Math.max(0, consulta.mensajes().size() - 8L))
        .map(mensaje -> new GroqClient.Mensaje(mensaje.rol(), mensaje.contenido().trim()))
        .forEach(mensajes::add);
    return new Respuesta(groqClient.completar(mensajes));
  }
}
