package com.atelier.gestion.auth.email;

import jakarta.annotation.PostConstruct;
import java.net.URI;
import org.apache.commons.lang3.StringUtils;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.core.env.Environment;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

@Component
public class SmtpVerificationMailSender implements VerificationMailSender {
  private final ObjectProvider<JavaMailSender> senders;
  private final EmailVerificationProperties properties;
  private final Environment environment;
  public SmtpVerificationMailSender(ObjectProvider<JavaMailSender> senders, EmailVerificationProperties properties, Environment environment) {
    this.senders = senders; this.properties = properties; this.environment = environment;
  }
  @PostConstruct public void validateConfiguration() {
    if (!properties.verificationEnabled()) return;
    if (StringUtils.isAnyBlank(properties.from(), properties.publicBaseUrl(), environment.getProperty("spring.mail.host"),
        environment.getProperty("spring.mail.username"), environment.getProperty("spring.mail.password")) || senders.getIfAvailable() == null) {
      throw new IllegalStateException("EMAIL_VERIFICATION_ENABLED requiere MAIL_HOST, MAIL_USERNAME, MAIL_PASSWORD, MAIL_FROM y PUBLIC_APP_URL");
    }
    URI base = URI.create(properties.publicBaseUrl());
    if (!("https".equalsIgnoreCase(base.getScheme()) || ("http".equalsIgnoreCase(base.getScheme()) && "localhost".equalsIgnoreCase(base.getHost())))
        || base.getHost() == null || base.getUserInfo() != null || base.getQuery() != null || base.getFragment() != null
        || !(StringUtils.isBlank(base.getPath()) || "/".equals(base.getPath()))) {
      throw new IllegalStateException("PUBLIC_APP_URL debe ser un origen HTTPS sin ruta, excepto en localhost");
    }
  }
  @Override public void send(String address, String link) {
    JavaMailSender sender = senders.getIfAvailable();
    if (sender == null || StringUtils.isBlank(properties.from())) {
      throw new IllegalStateException("Configura MAIL_HOST y MAIL_FROM antes de habilitar la verificación de correo");
    }
    SimpleMailMessage message = new SimpleMailMessage();
    message.setFrom(properties.from());
    message.setTo(address);
    message.setSubject("Confirma tu correo en ATELIER");
    message.setText("Confirma tu correo desde este enlace (vence en " + properties.tokenMinutes() + " minutos):\n" + link + "\n\nSi no solicitaste esta cuenta, ignora el mensaje.");
    sender.send(message);
  }
}
