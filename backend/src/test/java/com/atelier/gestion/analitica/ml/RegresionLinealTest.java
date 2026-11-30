package com.atelier.gestion.analitica.ml;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class RegresionLinealTest {
  @Test void ajustaTendenciaYCalculaR2() {
    var modelo = RegresionLineal.ajustar(List.of(10d, 12d, 14d, 16d, 18d));

    assertThat(modelo.intercepto()).isEqualTo(10);
    assertThat(modelo.pendiente()).isEqualTo(2);
    assertThat(modelo.r2()).isEqualTo(1);
    assertThat(modelo.predecir(5)).isEqualTo(20);
  }
}
