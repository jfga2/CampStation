package com.juanfer.campings_api.service;

import com.juanfer.campings_api.dto.request.LoginRequest;
import com.juanfer.campings_api.dto.request.RegisterRequest;
import com.juanfer.campings_api.dto.response.AuthResponse;
import com.juanfer.campings_api.model.CamperProfile;
import com.juanfer.campings_api.model.EmailVerificationToken;
import com.juanfer.campings_api.model.PasswordResetToken;
import com.juanfer.campings_api.model.User;
import com.juanfer.campings_api.model.enums.UserRole;
import com.juanfer.campings_api.repository.CamperProfileRepository;
import com.juanfer.campings_api.repository.EmailVerificationTokenRepository;
import com.juanfer.campings_api.repository.PasswordResetTokenRepository;
import com.juanfer.campings_api.repository.UserRepository;
import com.juanfer.campings_api.security.JwtProvider;
import com.juanfer.campings_api.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class AuthService {

    @Autowired private AuthenticationManager authenticationManager;
    @Autowired private UserRepository userRepository;
    @Autowired private CamperProfileRepository camperProfileRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtProvider jwtProvider;
    @Autowired private EmailVerificationTokenRepository emailVerificationTokenRepository;
    @Autowired private PasswordResetTokenRepository passwordResetTokenRepository;
    @Autowired private MailService mailService;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Value("${app.security.email-verification-expiry-minutes:1440}")
    private long emailVerificationExpiryMinutes;

    @Value("${app.security.password-reset-expiry-minutes:60}")
    private long passwordResetExpiryMinutes;

    // ====================================================================
    // Login
    // ====================================================================

    public AuthResponse authenticateUser(LoginRequest loginRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginRequest.getEmail(), loginRequest.getPassword()));

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtProvider.generateJwtToken(authentication);

            UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
            String role = userDetails.getAuthorities().iterator().next().getAuthority();

            return new AuthResponse(jwt, userDetails.getId(), userDetails.getUsername(), role);
        } catch (DisabledException e) {
            // isEnabled() == false en UserDetailsImpl cuando el email no está verificado.
            throw new RuntimeException("Debes verificar tu correo electrónico antes de iniciar sesión.");
        } catch (LockedException e) {
            throw new RuntimeException("Tu cuenta está bloqueada. Contacta con el administrador.");
        } catch (BadCredentialsException e) {
            throw new RuntimeException("Credenciales inválidas.");
        }
    }

    // ====================================================================
    // Registro + verificación de email
    // ====================================================================

    @Transactional
    public void registerUser(RegisterRequest signUpRequest) {
        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            throw new RuntimeException("Error: Email is already in use!");
        }

        // El registro público SIEMPRE crea cuentas CAMPER. El rol nunca se toma de
        // la petición para evitar escalada de privilegios. La cuenta nace sin
        // verificar: hasta confirmar el email no se puede iniciar sesión.
        User user = User.builder()
                .email(signUpRequest.getEmail())
                .passwordHash(passwordEncoder.encode(signUpRequest.getPassword()))
                .role(UserRole.CAMPER)
                .emailVerified(false)
                .build();
        user = userRepository.save(user);

        CamperProfile profile = CamperProfile.builder()
                .user(user)
                .firstName(signUpRequest.getFirstName())
                .lastName(signUpRequest.getLastName())
                .build();
        camperProfileRepository.save(profile);

        sendVerificationEmail(user);
    }

    @Transactional
    public void resendVerification(String email) {
        // No revela si el email existe ni si ya estaba verificado.
        userRepository.findByEmail(email).ifPresent(user -> {
            if (!user.isEmailVerified()) {
                sendVerificationEmail(user);
            }
        });
    }

    @Transactional
    public void verifyEmail(String tokenValue) {
        EmailVerificationToken token = emailVerificationTokenRepository.findByToken(tokenValue)
                .orElseThrow(() -> new RuntimeException("Enlace de verificación no válido."));

        if (token.isUsed()) {
            throw new RuntimeException("Este enlace de verificación ya se ha utilizado.");
        }
        if (token.isExpired()) {
            throw new RuntimeException("El enlace de verificación ha caducado. Solicita uno nuevo.");
        }

        User user = token.getUser();
        user.setEmailVerified(true);
        userRepository.save(user);

        token.setUsedAt(LocalDateTime.now());
        emailVerificationTokenRepository.save(token);
    }

    private void sendVerificationEmail(User user) {
        emailVerificationTokenRepository.deleteByUser_Id(user.getId());

        EmailVerificationToken token = EmailVerificationToken.builder()
                .user(user)
                .expiresAt(LocalDateTime.now().plusMinutes(emailVerificationExpiryMinutes))
                .build();
        emailVerificationTokenRepository.save(token);

        String link = frontendUrl + "/verify-email?token=" + token.getToken();
        mailService.send(user.getEmail(),
                "Verifica tu cuenta en CampStation",
                buildEmail("¡Bienvenido a CampStation!",
                        "Gracias por registrarte. Confirma tu correo electrónico para activar tu cuenta.",
                        "Verificar mi cuenta", link));
    }

    // ====================================================================
    // Recuperación de contraseña
    // ====================================================================

    @Transactional
    public void requestPasswordReset(String email) {
        // Responde siempre OK aunque el email no exista, para no filtrar qué
        // direcciones están registradas (enumeración de usuarios).
        userRepository.findByEmail(email).ifPresent(user -> {
            passwordResetTokenRepository.deleteByUser_Id(user.getId());

            PasswordResetToken token = PasswordResetToken.builder()
                    .user(user)
                    .expiresAt(LocalDateTime.now().plusMinutes(passwordResetExpiryMinutes))
                    .build();
            passwordResetTokenRepository.save(token);

            String link = frontendUrl + "/reset-password?token=" + token.getToken();
            mailService.send(user.getEmail(),
                    "Restablece tu contraseña en CampStation",
                    buildEmail("Restablece tu contraseña",
                            "Hemos recibido una solicitud para cambiar tu contraseña. Si no has sido tú, "
                                    + "ignora este mensaje.",
                            "Cambiar contraseña", link));
        });
    }

    @Transactional
    public void resetPassword(String tokenValue, String newPassword) {
        PasswordResetToken token = passwordResetTokenRepository.findByToken(tokenValue)
                .orElseThrow(() -> new RuntimeException("Enlace de restablecimiento no válido."));

        if (token.isUsed()) {
            throw new RuntimeException("Este enlace ya se ha utilizado.");
        }
        if (token.isExpired()) {
            throw new RuntimeException("El enlace ha caducado. Solicita uno nuevo.");
        }

        User user = token.getUser();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        token.setUsedAt(LocalDateTime.now());
        passwordResetTokenRepository.save(token);
    }

    // ====================================================================
    // Helpers
    // ====================================================================

    /** Plantilla HTML mínima y sobria para los correos transaccionales. */
    private String buildEmail(String heading, String message, String ctaLabel, String ctaUrl) {
        return """
                <div style="font-family: Arial, Helvetica, sans-serif; max-width: 520px; margin: 0 auto; \
                color: #1f2937;">
                  <h2 style="color: #1d4ed8;">%s</h2>
                  <p style="font-size: 15px; line-height: 1.5;">%s</p>
                  <p style="margin: 28px 0;">
                    <a href="%s" style="background: #1d4ed8; color: #ffffff; text-decoration: none; \
                padding: 12px 22px; border-radius: 8px; font-weight: bold; display: inline-block;">%s</a>
                  </p>
                  <p style="font-size: 13px; color: #6b7280;">Si el botón no funciona, copia y pega este \
                enlace en tu navegador:<br><a href="%s">%s</a></p>
                </div>
                """.formatted(heading, message, ctaUrl, ctaLabel, ctaUrl, ctaUrl);
    }
}
