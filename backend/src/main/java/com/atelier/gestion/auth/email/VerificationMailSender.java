package com.atelier.gestion.auth.email;

public interface VerificationMailSender {
  void send(String address, String link);
}
