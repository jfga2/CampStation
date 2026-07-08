package com.juanfer.campings_api.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

/**
 * Expone la carpeta local de subidas ({@code app.upload.dir}) como recursos
 * estáticos bajo la ruta pública {@code app.upload.public-path} (por defecto
 * {@code /uploads/**}), de modo que las imágenes subidas sean accesibles por URL.
 */
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    @Value("${app.upload.public-path:/uploads}")
    private String publicPath;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String location = Paths.get(uploadDir).toAbsolutePath().normalize().toUri().toString();
        registry.addResourceHandler(publicPath + "/**")
                .addResourceLocations(location);
    }
}
