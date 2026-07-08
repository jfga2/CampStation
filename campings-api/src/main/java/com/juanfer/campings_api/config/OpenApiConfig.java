package com.juanfer.campings_api.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configuración de la documentación OpenAPI (Swagger UI).
 *
 * <p>La UI queda disponible en {@code /swagger-ui.html} y la especificación en
 * {@code /v3/api-docs}. Se declara un esquema de seguridad HTTP Bearer (JWT) para
 * que desde Swagger UI se pueda pulsar «Authorize», pegar el token devuelto por
 * {@code POST /api/auth/login} y probar los endpoints protegidos.
 */
@Configuration
public class OpenApiConfig {

    private static final String SECURITY_SCHEME = "bearer-jwt";

    @Bean
    public OpenAPI campingsOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Campings API")
                        .description("API REST del TFG de gestión de campings: catálogo público, "
                                + "panel de campista, panel de gestor y panel de administración. "
                                + "Autenticación mediante JWT (Bearer).")
                        .version("v1")
                        .contact(new Contact().name("Juan Fernández").email("jfga2777@gmail.com"))
                        .license(new License().name("Uso académico (TFG)")))
                .addSecurityItem(new SecurityRequirement().addList(SECURITY_SCHEME))
                .components(new Components().addSecuritySchemes(SECURITY_SCHEME,
                        new SecurityScheme()
                                .name(SECURITY_SCHEME)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("Pega aquí el token JWT obtenido en POST /api/auth/login")));
    }
}
