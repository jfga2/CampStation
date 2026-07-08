# CampStation

Plataforma web de comunicación entre campings y campistas, desarrollada como
Trabajo Fin de Grado. Consta de dos partes:

- **`campings-api/`** — backend: API REST con Spring Boot (Java 21).
- **`campings-frontend/`** — frontend: aplicación web (SPA) con React + Vite.

## Requisitos

- Java 21 y Maven (se incluye el wrapper `mvnw`, no hace falta instalarlo aparte)
- Node.js 18+ y npm
- Docker y Docker Compose (para la base de datos PostgreSQL)

## Puesta en marcha

### 1. Base de datos

```bash
cd campings-api
docker compose up -d
```

Levanta PostgreSQL en `localhost:5433` (base `camping_db`) y, opcionalmente,
pgAdmin en `http://localhost:8081` (usuario `admin@admin.com`, contraseña `admin`).

### 2. Backend → http://localhost:8080

```bash
cd campings-api
./mvnw spring-boot:run       # en Windows: .\mvnw.cmd spring-boot:run
```

Documentación de la API (Swagger UI): http://localhost:8080/swagger-ui.html

### 3. Frontend → http://localhost:5173

```bash
cd campings-frontend
npm install
npm run dev
```

## Configuración

Los valores por defecto de `campings-api/src/main/resources/application.properties`
son de **desarrollo local** y permiten arrancar sin configurar nada. Se pueden
sobreescribir mediante variables de entorno:

| Variable | Descripción | Por defecto |
|----------|-------------|-------------|
| `JWT_SECRET` | Clave de firma de los tokens JWT | clave de desarrollo |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | Credenciales SMTP (Gmail) | sin definir |
| `FRONTEND_URL` | URL del frontend para los enlaces de los correos | `http://localhost:5173` |

> **Correo:** si no defines `MAIL_USERNAME` y `MAIL_PASSWORD`, el envío de correos
> queda desactivado y el contenido de cada mensaje (con su enlace de verificación o
> de restablecimiento) se vuelca en el log, de modo que se puede probar todo el
> flujo sin un servidor SMTP.

## Estructura del repositorio

```
campings-api/        Backend Spring Boot (API REST)
campings-frontend/   Frontend React + Vite
```
