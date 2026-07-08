package com.juanfer.campings_api.service;

import jakarta.annotation.PostConstruct;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

/**
 * Envío de correos transaccionales (verificación de cuenta, restablecimiento de
 * contraseña) por SMTP real mediante {@link JavaMailSender}.
 *
 * <p>Si no hay credenciales SMTP configuradas ({@code MAIL_USERNAME} vacío), el
 * envío se omite y el contenido se registra en el log. Así el flujo es probable
 * en desarrollo sin un servidor de correo, y pasa a enviar de verdad en cuanto se
 * configuran las variables de entorno. Un fallo de envío nunca interrumpe la
 * operación de negocio (registro, reset): se registra y se continúa.
 */
@Service
public class MailService {

    private static final Logger log = LoggerFactory.getLogger(MailService.class);

    private final JavaMailSender mailSender;
    private final String from;
    private final String username;
    private final String host;
    private final boolean configured;

    public MailService(JavaMailSender mailSender,
                       @Value("${app.mail.from:}") String from,
                       @Value("${spring.mail.username:}") String smtpUsername,
                       @Value("${spring.mail.host:}") String smtpHost) {
        this.mailSender = mailSender;
        this.from = from;
        this.username = smtpUsername;
        this.host = smtpHost;
        this.configured = StringUtils.hasText(smtpUsername);
    }

    /** Deja claro en el arranque si el envío real de correo está activo. */
    @PostConstruct
    void logMailStatus() {
        if (configured) {
            log.info("Correo: SMTP ACTIVO (host={}, usuario={}). Los correos se enviarán de verdad.",
                    host, username);
        } else {
            log.warn("Correo: SMTP NO configurado (MAIL_USERNAME vacío). Los enlaces de "
                    + "verificación/reset se escribirán en el log en vez de enviarse.");
        }
    }

    public void send(String to, String subject, String htmlBody) {
        if (!configured) {
            log.warn("[SMTP no configurado] Correo NO enviado. Define MAIL_USERNAME/MAIL_PASSWORD "
                    + "para activarlo.\n  Para: {}\n  Asunto: {}\n  Cuerpo:\n{}", to, subject, htmlBody);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(resolveFrom());
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            mailSender.send(message);
            log.info("Correo enviado a {} — «{}»", to, subject);
        } catch (Exception ex) {
            log.error("No se pudo enviar el correo a {} («{}»): {}", to, subject, ex.getMessage());
        }
    }

    /**
     * Resuelve el remitente: usa {@code MAIL_FROM} si está definido; si no, el
     * usuario SMTP cuando es un email (caso Gmail); y si el usuario no es un
     * email (caso Mailtrap, que usa un token), un remitente genérico válido.
     */
    private String resolveFrom() {
        if (StringUtils.hasText(from)) {
            return from;
        }
        if (username != null && username.contains("@")) {
            return username;
        }
        return "CampStation <no-reply@campstation.local>";
    }
}

