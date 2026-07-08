package com.juanfer.campings_api.service;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

/**
 * Almacenamiento de archivos subidos en disco local. Guarda las imágenes en la
 * carpeta {@code app.upload.dir} y devuelve la ruta pública ({@code /uploads/...})
 * con la que se sirven como recurso estático (ver {@code WebMvcConfig}).
 *
 * <p>El nombre en disco se genera con un UUID: nunca se usa el nombre original
 * del cliente para construir la ruta, evitando path traversal y colisiones.
 */
@Service
public class FileStorageService {

    private static final Logger log = LoggerFactory.getLogger(FileStorageService.class);

    private static final Set<String> ALLOWED_EXTENSIONS =
            Set.of("jpg", "jpeg", "png", "webp", "gif");

    private final String uploadDir;
    private final String publicPath;
    private final String publicBaseUrl;
    private Path root;

    public FileStorageService(@Value("${app.upload.dir:uploads}") String uploadDir,
                              @Value("${app.upload.public-path:/uploads}") String publicPath,
                              @Value("${app.public-base-url:}") String publicBaseUrl) {
        this.uploadDir = uploadDir;
        this.publicPath = publicPath;
        // Sin barra final, para concatenar limpio con la ruta pública.
        this.publicBaseUrl = publicBaseUrl == null ? "" : publicBaseUrl.replaceAll("/+$", "");
    }

    @PostConstruct
    void init() {
        try {
            this.root = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(root);
            log.info("Carpeta de subidas: {}", root);
        } catch (IOException e) {
            throw new IllegalStateException("No se pudo crear la carpeta de subidas: " + uploadDir, e);
        }
    }

    /**
     * Guarda una imagen y devuelve su ruta pública (p. ej. {@code /uploads/ab12.png}).
     */
    public String store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("El archivo está vacío");
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("Solo se permiten imágenes");
        }
        String extension = extensionOf(file.getOriginalFilename());
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException("Formato no permitido. Usa: " + ALLOWED_EXTENSIONS);
        }

        String filename = UUID.randomUUID().toString().replace("-", "") + "." + extension;
        try {
            Path target = root.resolve(filename).normalize();
            if (!target.getParent().equals(root)) {
                throw new IllegalArgumentException("Ruta de archivo no válida");
            }
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new IllegalStateException("No se pudo guardar el archivo", e);
        }
        return publicBaseUrl + publicPath + "/" + filename;
    }

    /**
     * Borra del disco un archivo subido localmente. Las URLs externas (que no
     * contienen la ruta pública de subidas) se ignoran silenciosamente. Acepta
     * tanto URLs absolutas como rutas relativas.
     */
    public void delete(String url) {
        String marker = publicPath + "/";
        int idx = url == null ? -1 : url.indexOf(marker);
        if (idx < 0) {
            return;
        }
        String filename = url.substring(idx + marker.length());
        try {
            Path target = root.resolve(filename).normalize();
            if (target.getParent().equals(root)) {
                Files.deleteIfExists(target);
            }
        } catch (IOException e) {
            log.warn("No se pudo borrar el archivo {}: {}", filename, e.getMessage());
        }
    }

    private String extensionOf(String originalName) {
        String ext = StringUtils.getFilenameExtension(originalName);
        return ext == null ? "" : ext.toLowerCase();
    }
}
