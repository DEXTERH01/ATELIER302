package com.atelier.gestion.analitica.ml;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import org.junit.jupiter.api.Test;

class RegresionLogisticaTest {
  @Test void separaCasosDeRiesgoYValidaFueraDeLaMuestraDeEntrenamiento() {
    var muestras = new ArrayList<RegresionLogistica.Muestra>();
    for (int i = 0; i < 50; i++) {
      double vencidas = i / 49.0;
      double bloqueadas = i % 5 == 0 ? 1 : 0;
      boolean retraso = vencidas + bloqueadas * 0.35 >= 0.62;
      muestras.add(new RegresionLogistica.Muestra(
          new double[] { 100 + i * 8, 80 + i, vencidas, bloqueadas }, retraso));
    }

    double exactitud = RegresionLogistica.exactitudValidacionCruzada(muestras, 5);
    var modelo = RegresionLogistica.entrenar(muestras);

    assertThat(exactitud).isGreaterThan(0.85);
    assertThat(modelo.probabilidad(new double[] { 120, 85, 0.05, 0 })).isLessThan(0.35);
    assertThat(modelo.probabilidad(new double[] { 470, 130, 0.90, 1 })).isGreaterThan(0.65);
  }
}
