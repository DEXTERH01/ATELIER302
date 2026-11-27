package com.atelier.gestion.auth.email;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mock.env.MockEnvironment;

class SmtpVerificationMailSenderTest {
  @SuppressWarnings("unchecked")
  private final ObjectProvider<JavaMailSender> providers = mock(ObjectProvider.class);

  @Test void permiteUnOrigenHttpsConSmtpConfigurado() {
    when(providers.getIfAvailable()).thenReturn(mock(JavaMailSender.class));
    var env = new MockEnvironment().withProperty("spring.mail.host", "smtp.example.com")
        .withProperty("spring.mail.username", "usuario").withProperty("spring.mail.password", "secreto");
    var sender = new SmtpVerificationMailSender(providers,
        new EmailVerificationProperties(true, "noreply@example.com", "https://atelier.example", 60, 60), env);
    assertThatCode(sender::validateConfiguration).doesNotThrowAnyException();
  }

  @Test void rechazaUnEnlaceInseguroAntesDeEnviar() {
    when(providers.getIfAvailable()).thenReturn(mock(JavaMailSender.class));
    var env = new MockEnvironment().withProperty("spring.mail.host", "smtp.example.com")
        .withProperty("spring.mail.username", "usuario").withProperty("spring.mail.password", "secreto");
    var sender = new SmtpVerificationMailSender(providers,
        new EmailVerificationProperties(true, "noreply@example.com", "http://atelier.example", 60, 60), env);
    assertThatThrownBy(sender::validateConfiguration).isInstanceOf(IllegalStateException.class);
  }
}
