package com.atelier.gestion.auditoria.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.atelier.gestion.auditoria.entity.Auditoria;
import com.atelier.gestion.auditoria.repository.AuditoriaRepository;
import com.atelier.gestion.common.exception.ReglaNegocioException;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

class ConsultaAuditoriaServiceTest {
  private final AuditoriaRepository repository = mock(AuditoriaRepository.class);
  private final ConsultaAuditoriaService service = new ConsultaAuditoriaService(repository);

  @Test
  void filtraYConvierteElRangoDeLima() {
    Auditoria evento = mock(Auditoria.class);
    when(evento.getId()).thenReturn(9L);
    when(evento.getUsuario()).thenReturn(null);
    when(evento.getTablaAfectada()).thenReturn("usuarios");
    when(evento.getAccion()).thenReturn("LOGIN");
    when(evento.getDetalle()).thenReturn(Map.of("resultado", "EXITOSO"));
    when(evento.getCreadoEn()).thenReturn(OffsetDateTime.of(2026, 11, 29, 15, 0, 0, 0, ZoneOffset.UTC));
    when(repository.buscar(eq("alexandra"), eq("LOGIN"), eq("usuarios"),
        eq(OffsetDateTime.parse("2026-11-29T00:00:00-05:00")),
        eq(OffsetDateTime.parse("2026-12-01T00:00:00-05:00")), org.mockito.ArgumentMatchers.any(Pageable.class)))
        .thenReturn(new PageImpl<>(java.util.List.of(evento)));

    var resultado = service.listar(0, 30, "  Alexandra ", "login", "USUARIOS",
        LocalDate.of(2026, 11, 29), LocalDate.of(2026, 11, 30));

    assertEquals(1, resultado.totalElementos());
    assertEquals("Sistema", resultado.contenido().getFirst().usuario());
    verify(repository).buscar(eq("alexandra"), eq("LOGIN"), eq("usuarios"),
        eq(OffsetDateTime.parse("2026-11-29T00:00:00-05:00")),
        eq(OffsetDateTime.parse("2026-12-01T00:00:00-05:00")), org.mockito.ArgumentMatchers.any(Pageable.class));
  }

  @Test
  void rechazaAccionYRangoInvalidos() {
    assertThrows(ReglaNegocioException.class,
        () -> service.listar(0, 30, null, "DOWNLOAD", null, null, null));
    assertThrows(ReglaNegocioException.class,
        () -> service.listar(0, 30, null, null, null,
            LocalDate.of(2026, 12, 1), LocalDate.of(2026, 11, 1)));
  }
}

