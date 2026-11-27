package com.atelier.gestion.auth.email;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "atelier.email")
public record EmailVerificationProperties(boolean verificationEnabled, String from, String publicBaseUrl,
                                          long tokenMinutes, long resendCooldownSeconds) {}
