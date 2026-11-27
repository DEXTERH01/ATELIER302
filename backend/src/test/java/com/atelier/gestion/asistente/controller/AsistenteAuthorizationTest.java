package com.atelier.gestion.asistente.controller;

import static com.atelier.gestion.asistente.dto.AsistenteDtos.*;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.atelier.gestion.asistente.service.AsistenteService;
import com.atelier.gestion.config.AtelierProperties;
import com.atelier.gestion.security.RestAccessDeniedHandler;
import com.atelier.gestion.security.RestAuthenticationEntryPoint;
import com.atelier.gestion.security.SecurityConfig;
import com.atelier.gestion.usuario.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(AsistenteController.class)
@Import({SecurityConfig.class, RestAuthenticationEntryPoint.class, RestAccessDeniedHandler.class})
@EnableConfigurationProperties(AtelierProperties.class)
@TestPropertySource(properties = {
    "atelier.cors.allowed-origins=http://localhost:5173",
    "atelier.jwt.secret=01234567890123456789012345678901",
    "atelier.jwt.issuer=test",
    "atelier.jwt.access-expiration-minutes=15",
    "atelier.jwt.refresh-expiration-days=7",
    "atelier.cookie.name=ATELIER_REFRESH",
    "atelier.cookie.secure=false"
})
class AsistenteAuthorizationTest {
  @Autowired MockMvc mvc;
  @MockitoBean AsistenteService service;
  @MockitoBean UsuarioRepository usuarios;

  private static final String BODY = """
      {"mensajes":[{"rol":"user","contenido":"¿Qué hago ahora?"}],"rutaActual":"/proyectos"}
      """;

  @Test
  void rechazaConsultasAnonimas() throws Exception {
    mvc.perform(post("/api/v1/asistente/chat").contentType(MediaType.APPLICATION_JSON).content(BODY))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void aceptaConsultasDeClienteAutenticado() throws Exception {
    when(service.responder(org.mockito.ArgumentMatchers.any(Consulta.class), eq("CLIENTE")))
        .thenReturn(new Respuesta("Abre tu proyecto."));

    mvc.perform(post("/api/v1/asistente/chat")
            .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_CLIENTE")))
            .contentType(MediaType.APPLICATION_JSON)
            .content(BODY))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.respuesta").value("Abre tu proyecto."));
  }
}
