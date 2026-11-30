package com.atelier.gestion.analitica.ml;

import java.util.List;

public final class RegresionLineal {
  private RegresionLineal() {}

  public record Modelo(double intercepto, double pendiente, double r2) {
    public double predecir(double x) { return intercepto + pendiente * x; }
  }

  public static Modelo ajustar(List<Double> valores) {
    if (valores.size() < 2) throw new IllegalArgumentException("Se requieren al menos dos observaciones");
    int n = valores.size();
    double mediaX = (n - 1) / 2.0;
    double mediaY = valores.stream().mapToDouble(Double::doubleValue).average().orElseThrow();
    double numerador = 0;
    double denominador = 0;
    for (int i = 0; i < n; i++) {
      numerador += (i - mediaX) * (valores.get(i) - mediaY);
      denominador += (i - mediaX) * (i - mediaX);
    }
    double pendiente = denominador == 0 ? 0 : numerador / denominador;
    double intercepto = mediaY - pendiente * mediaX;
    double total = 0;
    double residual = 0;
    for (int i = 0; i < n; i++) {
      double observado = valores.get(i);
      double estimado = intercepto + pendiente * i;
      total += (observado - mediaY) * (observado - mediaY);
      residual += (observado - estimado) * (observado - estimado);
    }
    double r2 = total == 0 ? 1 : Math.max(0, 1 - residual / total);
    return new Modelo(intercepto, pendiente, r2);
  }
}
