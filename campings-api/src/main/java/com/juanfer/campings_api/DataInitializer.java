package com.juanfer.campings_api;

import com.juanfer.campings_api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Actualiza las contraseñas de los usuarios de prueba del data.sql
 * con un hash BCrypt válido generado por el PasswordEncoder real.
 * Solo para desarrollo.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        // Actualizar contraseñas de los usuarios de prueba insertados por data.sql
        String testPassword = "camper123";

        userRepository.findById(100L).ifPresent(user -> {
            user.setPasswordHash(passwordEncoder.encode(testPassword));
            userRepository.save(user);
        });

        userRepository.findById(101L).ifPresent(user -> {
            user.setPasswordHash(passwordEncoder.encode(testPassword));
            userRepository.save(user);
        });

        // Usuario administrador del panel: contraseña 'admin123'.
        // Se busca por email porque su id lo asigna el autoincremento (no es fijo).
        userRepository.findByEmail("admin@test.com").ifPresent(user -> {
            user.setPasswordHash(passwordEncoder.encode("admin123"));
            userRepository.save(user);
        });
    }
}
