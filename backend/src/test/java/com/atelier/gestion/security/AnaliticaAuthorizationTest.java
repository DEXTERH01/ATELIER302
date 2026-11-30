package com.atelier.gestion.security;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.atelier.gestion.analitica.controller.AnaliticaController;
import com.atelier.gestion.analitica.service.AnaliticaService;
import com.atelier.gestion.config.AtelierProperties;
import com.atelier.gestion.usuario.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(AnaliticaController.class)
@Import({SecurityConfig.class,RestAuthenticationEntryPoint.class,RestAccessDeniedHandler.class})
@EnableConfigurationProperties(AtelierProperties.class)
@TestPropertySource(properties={"atelier.cors.allowed-origins=http://localhost:5173","atelier.jwt.secret=01234567890123456789012345678901","atelier.jwt.issuer=test","atelier.jwt.access-expiration-minutes=15","atelier.jwt.refresh-expiration-days=7","atelier.cookie.name=ATELIER_REFRESH","atelier.cookie.secure=false"})
class AnaliticaAuthorizationTest {
  @Autowired MockMvc mvc;
  @MockitoBean AnaliticaService analitica;
  @MockitoBean UsuarioRepository usuarios;

  @Test void administradorYEncargadoPuedenConsultarPeroOtrosRolesNo() throws Exception {
    mvc.perform(get("/api/v1/analitica/resumen").with(rol("ADMINISTRADOR"))).andExpect(status().isOk());
    mvc.perform(get("/api/v1/analitica/resumen").with(rol("ENCARGADO"))).andExpect(status().isOk());
    mvc.perform(get("/api/v1/analitica/resumen").with(rol("ESPECIALISTA"))).andExpect(status().isForbidden());
    mvc.perform(get("/api/v1/analitica/resumen").with(rol("CLIENTE"))).andExpect(status().isForbidden());
  }

  private org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.JwtRequestPostProcessor rol(String rol) {
    return jwt().authorities(new SimpleGrantedAuthority("ROLE_" + rol));
  }
}
