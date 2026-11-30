package com.atelier.gestion.analitica.ml;

import java.util.ArrayList;
import java.util.List;

public final class RegresionLogistica {
  private static final int ITERACIONES = 3000;
  private static final double APRENDIZAJE = 0.08;
  private static final double REGULARIZACION = 0.002;

  private RegresionLogistica() {}

  public record Muestra(double[] caracteristicas, boolean etiqueta) {}

  public static final class Modelo {
    private final double[] medias;
    private final double[] desviaciones;
    private final double[] pesos;

    private Modelo(double[] medias, double[] desviaciones, double[] pesos) {
      this.medias = medias; this.desviaciones = desviaciones; this.pesos = pesos;
    }

    public double probabilidad(double[] caracteristicas) {
      if (caracteristicas.length != medias.length) throw new IllegalArgumentException("Dimensión inválida");
      double valor = pesos[0];
      for (int i = 0; i < caracteristicas.length; i++)
        valor += pesos[i + 1] * (caracteristicas[i] - medias[i]) / desviaciones[i];
      return sigmoide(valor);
    }
  }

  public static Modelo entrenar(List<Muestra> muestras) {
    if (muestras.size() < 10) throw new IllegalArgumentException("Se requieren al menos diez muestras");
    int dimensiones = muestras.getFirst().caracteristicas().length;
    if (dimensiones == 0 || muestras.stream().anyMatch(m -> m.caracteristicas().length != dimensiones))
      throw new IllegalArgumentException("Las muestras deben tener dimensiones consistentes");
    double[] medias = new double[dimensiones];
    for (Muestra muestra : muestras)
      for (int j = 0; j < dimensiones; j++) medias[j] += muestra.caracteristicas()[j];
    for (int j = 0; j < dimensiones; j++) medias[j] /= muestras.size();
    double[] desviaciones = new double[dimensiones];
    for (Muestra muestra : muestras)
      for (int j = 0; j < dimensiones; j++) {
        double diferencia = muestra.caracteristicas()[j] - medias[j];
        desviaciones[j] += diferencia * diferencia;
      }
    for (int j = 0; j < dimensiones; j++) {
      desviaciones[j] = Math.sqrt(desviaciones[j] / muestras.size());
      if (desviaciones[j] < 1e-9) desviaciones[j] = 1;
    }
    double[] pesos = new double[dimensiones + 1];
    for (int iteracion = 0; iteracion < ITERACIONES; iteracion++) {
      double[] gradiente = new double[pesos.length];
      for (Muestra muestra : muestras) {
        double valor = pesos[0];
        for (int j = 0; j < dimensiones; j++)
          valor += pesos[j + 1] * (muestra.caracteristicas()[j] - medias[j]) / desviaciones[j];
        double error = sigmoide(valor) - (muestra.etiqueta() ? 1 : 0);
        gradiente[0] += error;
        for (int j = 0; j < dimensiones; j++)
          gradiente[j + 1] += error * (muestra.caracteristicas()[j] - medias[j]) / desviaciones[j];
      }
      pesos[0] -= APRENDIZAJE * gradiente[0] / muestras.size();
      for (int j = 1; j < pesos.length; j++)
        pesos[j] -= APRENDIZAJE * (gradiente[j] / muestras.size() + REGULARIZACION * pesos[j]);
    }
    return new Modelo(medias, desviaciones, pesos);
  }

  public static double exactitudValidacionCruzada(List<Muestra> muestras, int pliegues) {
    if (pliegues < 2 || muestras.size() < pliegues * 2)
      throw new IllegalArgumentException("Cantidad de pliegues inválida");
    int aciertos = 0;
    int evaluadas = 0;
    for (int pliegue = 0; pliegue < pliegues; pliegue++) {
      List<Muestra> entrenamiento = new ArrayList<>();
      List<Muestra> validacion = new ArrayList<>();
      for (int i = 0; i < muestras.size(); i++)
        (i % pliegues == pliegue ? validacion : entrenamiento).add(muestras.get(i));
      Modelo modelo = entrenar(entrenamiento);
      for (Muestra muestra : validacion) {
        boolean predicha = modelo.probabilidad(muestra.caracteristicas()) >= 0.5;
        if (predicha == muestra.etiqueta()) aciertos++;
        evaluadas++;
      }
    }
    return (double) aciertos / evaluadas;
  }

  private static double sigmoide(double valor) {
    double limitado = Math.max(-35, Math.min(35, valor));
    return 1 / (1 + Math.exp(-limitado));
  }
}
