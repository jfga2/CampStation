package com.juanfer.campings_api.controller;

import com.juanfer.campings_api.dto.request.ForgotPasswordRequest;
import com.juanfer.campings_api.dto.request.LoginRequest;
import com.juanfer.campings_api.dto.request.RegisterRequest;
import com.juanfer.campings_api.dto.request.ResendVerificationRequest;
import com.juanfer.campings_api.dto.request.ResetPasswordRequest;
import com.juanfer.campings_api.dto.response.AuthResponse;
import com.juanfer.campings_api.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticación", description = "Registro, login, verificación de email y recuperación de contraseña")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Operation(summary = "Iniciar sesión", description = "Devuelve un JWT si las credenciales son válidas "
            + "y la cuenta está verificada y no bloqueada.")
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        return ResponseEntity.ok(authService.authenticateUser(loginRequest));
    }

    @Operation(summary = "Registrar campista", description = "Crea una cuenta CAMPER sin verificar y envía "
            + "un correo de verificación. No se puede iniciar sesión hasta verificar el email.")
    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> registerUser(@Valid @RequestBody RegisterRequest signUpRequest) {
        authService.registerUser(signUpRequest);
        return ResponseEntity.ok(Map.of("message",
                "Registro correcto. Te hemos enviado un correo para verificar tu cuenta."));
    }

    @Operation(summary = "Verificar email", description = "Confirma la cuenta a partir del token recibido por correo.")
    @PostMapping("/verify-email")
    public ResponseEntity<Map<String, String>> verifyEmail(@RequestParam String token) {
        authService.verifyEmail(token);
        return ResponseEntity.ok(Map.of("message", "Cuenta verificada. Ya puedes iniciar sesión."));
    }

    @Operation(summary = "Reenviar verificación")
    @PostMapping("/resend-verification")
    public ResponseEntity<Map<String, String>> resendVerification(
            @Valid @RequestBody ResendVerificationRequest request) {
        authService.resendVerification(request.getEmail());
        return ResponseEntity.ok(Map.of("message",
                "Si la cuenta existe y no está verificada, te hemos enviado un nuevo correo."));
    }

    @Operation(summary = "Solicitar restablecimiento de contraseña",
            description = "Envía un enlace de restablecimiento. Responde siempre OK para no revelar si el email existe.")
    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {
        authService.requestPasswordReset(request.getEmail());
        return ResponseEntity.ok(Map.of("message",
                "Si la dirección está registrada, te hemos enviado un correo para restablecer la contraseña."));
    }

    @Operation(summary = "Restablecer contraseña", description = "Fija una nueva contraseña usando el token del correo.")
    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request.getToken(), request.getPassword());
        return ResponseEntity.ok(Map.of("message", "Contraseña actualizada. Ya puedes iniciar sesión."));
    }
}
