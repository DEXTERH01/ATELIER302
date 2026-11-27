package com.atelier.gestion.asistente.service;

import static com.atelier.gestion.asistente.dto.AsistenteDtos.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AsistenteServiceTest {
  @Mock GroqClient groqClient;
  @InjectMocks AsistenteService service;

  @Test
  void agregaContextoSeguroDelRolYLaRuta() {
    when(groqClient.completar(anyList())).thenReturn("Abre Proyectos y revisa la sección Propuestas.");

    var respuesta = service.responder(
        new Consulta(List.of(new Mensaje("user", "¿Dónde reviso mi propuesta?")), "/proyectos/123"),
        "CLIENTE");

    @SuppressWarnings("unchecked")
    ArgumentCaptor<List<GroqClient.Mensaje>> captor = ArgumentCaptor.forClass(List.class);
    verify(groqClient).completar(captor.capture());
    assertThat(captor.getValue()).hasSize(2);
    assertThat(captor.getValue().getFirst().role()).isEqualTo("system");
    assertThat(captor.getValue().getFirst().content()).contains("Rol autenticado: CLIENTE", "/proyectos/123");
    assertThat(captor.getValue().get(1).content()).isEqualTo("¿Dónde reviso mi propuesta?");
    assertThat(respuesta.respuesta()).contains("Propuestas");
  }
}
