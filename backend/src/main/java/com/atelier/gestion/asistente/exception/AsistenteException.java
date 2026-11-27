package com.atelier.gestion.asistente.exception;

import org.springframework.http.HttpStatus;

public class AsistenteException extends RuntimeException {
  private final HttpStatus status;
  private final String code;

  public AsistenteException(HttpStatus status, String code, String message) {
    super(message);
    this.status = status;
    this.code = code;
  }

  public HttpStatus status() {
    return status;
  }

  public String code() {
    return code;
  }
}
