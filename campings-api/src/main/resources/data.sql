-- ============================================
-- DATOS DE EJEMPLO PARA DESARROLLO
-- ============================================

-- Catálogo de servicios
INSERT INTO service_catalog (id, name, description, icon, is_active) VALUES
(1, 'Piscina', 'Piscina al aire libre o cubierta', '🏊', true),
(2, 'Wifi', 'Conexión wifi gratuita o de pago', '📶', true),
(3, 'Restaurante', 'Servicio de restaurante o bar', '🍽️', true),
(4, 'Mascotas', 'Se admiten animales de compañía', '🐕', true),
(5, 'Electricidad', 'Toma de corriente en parcelas', '⚡', true),
(6, 'Supermercado', 'Tienda de alimentación', '🛒', true),
(7, 'Lavandería', 'Servicio de lavado de ropa', '👕', true),
(8, 'Parque infantil', 'Zona de juegos para niños', '🎠', true),
(9, 'Gimnasio', 'Sala de fitness', '💪', true),
(10, 'Spa', 'Zona de bienestar y relax', '🧖', true)
ON CONFLICT DO NOTHING;

-- Campings
INSERT INTO campings (id, name, category, camping_type, short_description, long_description, email, phone, website, address, city, province, country, latitude, longitude, opening_info_text, is_active, version, created_at, updated_at) VALUES
(1, 'Camping Playa Sol', 4, 'BEACH', 'Increíble camping a pie de playa con todos los servicios y club náutico.', 'Camping Playa Sol es un complejo vacacional de primera categoría ubicado directamente frente al mar Mediterráneo. Ofrece parcelas amplias con sombra natural, bungalows totalmente equipados y una zona de glamping exclusiva. Cuenta con acceso directo a una playa de arena fina de más de 500 metros, club náutico con actividades acuáticas, y animación diaria para todas las edades. El restaurante ofrece cocina mediterránea con productos locales.', 'info@playasol.com', '+34 965 123 456', 'https://www.campingplayasol.es', 'Av. de la Marina, 15', 'Alicante', 'Alicante', 'España', 38.3452, -0.4815, 'Abierto todo el año. Temporada alta: junio a septiembre.', true, 0, NOW(), NOW()),

(2, 'Montaña Verde', 5, 'MOUNTAIN', 'Rutas de senderismo y aire puro en el corazón de Sierra Nevada.', 'Montaña Verde es un camping de 5 estrellas situado a 1.200 metros de altitud en las faldas de Sierra Nevada. Rodeado de bosques de pinos centenarios, ofrece una experiencia única para los amantes de la naturaleza. Las instalaciones incluyen parcelas delimitadas por setos naturales, cabañas de madera con calefacción, y un centro de aventura con tirolinas y escalada. En invierno, se encuentra a solo 15 minutos de las pistas de esquí.', 'reservas@montanaverde.es', '+34 958 654 321', 'https://www.campingmontanaverde.es', 'Ctra. Sierra Nevada, km 22', 'Güéjar Sierra', 'Granada', 'España', 37.1150, -3.4270, 'Abierto de marzo a noviembre. Posibilidad de apertura invernal previa reserva.', true, 0, NOW(), NOW()),

(3, 'Eco-Resort Doñana', 4, 'RURAL', 'Observación de aves y naturaleza virgen en un entorno protegido.', 'Eco-Resort Doñana es un camping ecológico certificado, situado en el entorno del Parque Nacional de Doñana. Funciona íntegramente con energía solar y ofrece experiencias de ecoturismo únicas: rutas guiadas de observación de aves, paseos a caballo por las marismas, y talleres de educación ambiental. Las instalaciones respetan el medio ambiente con materiales sostenibles y un sistema de gestión del agua pionero en España.', 'eco@resortdonana.com', '+34 959 789 012', 'https://www.ecoresortdonana.es', 'Camino de los Llanos, s/n', 'El Rocío', 'Huelva', 'España', 37.1264, -6.4843, 'Abierto todo el año. Reserva obligatoria en periodos de migración (oct-nov, mar-abr).', true, 0, NOW(), NOW()),

(4, 'Picos de Europa Park', 5, 'MOUNTAIN', 'Vistas espectaculares a los Picos y cuevas naturales cercanas.', 'Picos de Europa Park es un camping premium en el corazón del parque nacional. Ofrece vistas panorámicas impresionantes de los Picos de Europa, con acceso a rutas de trekking de todos los niveles, incluyendo la famosa Ruta del Cares. Las instalaciones incluyen un restaurante con gastronomía asturiana, una sidrería artesanal, y un centro de interpretación de la naturaleza. Los bungalows de piedra y madera se integran perfectamente en el paisaje.', 'info@picospark.es', '+34 985 345 678', 'https://www.picosdeeuropapark.es', 'La Vega, s/n', 'Cangas de Onís', 'Asturias', 'España', 43.3490, -5.1303, 'Abierto de abril a octubre.', true, 0, NOW(), NOW()),

(5, 'Lago Tranquilo', 3, 'LAKE', 'Camping familiar junto al embalse, ideal para pesca y kayak.', 'Lago Tranquilo es un camping familiar de 3 estrellas ubicado en las orillas del embalse de Entrepeñas. Es el lugar ideal para familias que buscan tranquilidad y actividades acuáticas. Cuenta con embarcadero propio para kayak y paddle surf, zona de pesca autorizada, y una piscina natural con trampolín. Las noches estrelladas sin contaminación lumínica son uno de sus mayores atractivos, con sesiones de astronomía organizadas en verano.', 'hola@lagotranquilo.com', '+34 949 567 890', 'https://www.lagotranquilo.es', 'Camino del Embalse, 8', 'Sacedón', 'Guadalajara', 'España', 40.4815, -2.7412, 'Abierto de Semana Santa a fin de septiembre.', true, 0, NOW(), NOW()),

(6, 'Costa Brava Paradise', 4, 'BEACH', 'Calas cristalinas y naturaleza mediterránea en la Costa Brava.', 'Costa Brava Paradise se encuentra en un enclave privilegiado entre pinos y calas de aguas cristalinas. A solo 500 metros de la Cala Montgó, este camping ofrece una combinación perfecta de playa y naturaleza. Dispone de parcelas con sombra natural, mobil-homes con terraza y vistas al mar, y un complejo de piscinas con toboganes. La zona de ocio incluye campo de minigolf, pistas de tenis y un anfiteatro para espectáculos nocturnos.', 'info@costabravaparadise.com', '+34 972 234 567', 'https://www.costabravaparadise.es', 'Ctra. de la Cala, km 3', 'L''Escala', 'Girona', 'España', 42.1121, 3.1305, 'Abierto de marzo a octubre.', true, 0, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Modo de reserva de cada camping. Solo los DIRECT admiten reservar la
-- estancia desde la app; el resto redirigen a web o correo del camping.
-- Se aplica solo si aún no tiene modo definido, para no pisar cambios del gestor.
UPDATE campings SET booking_mode = 'DIRECT' WHERE id = 1 AND booking_mode IS NULL;
UPDATE campings SET booking_mode = 'DIRECT' WHERE id = 2 AND booking_mode IS NULL;
UPDATE campings SET booking_mode = 'EMAIL', booking_email = 'reservas@ecoresortdonana.es' WHERE id = 3 AND booking_mode IS NULL;
UPDATE campings SET booking_mode = 'EXTERNAL_URL', external_booking_url = 'https://www.picosdeeuropapark.es/reservas' WHERE id = 4 AND booking_mode IS NULL;
UPDATE campings SET booking_mode = 'DIRECT' WHERE id = 5 AND booking_mode IS NULL;
UPDATE campings SET booking_mode = 'DIRECT' WHERE id = 6 AND booking_mode IS NULL;

-- Tipos de alojamiento
INSERT INTO accommodation_types (id, camping_id, label, min_price, quantity) VALUES
(1, 1, 'Parcela', 25.00, 150),
(2, 1, 'Bungalow', 65.00, 30),
(3, 1, 'Glamping', 95.00, 10),
(4, 2, 'Parcela', 18.00, 80),
(5, 2, 'Cabaña de madera', 75.00, 20),
(6, 2, 'Tienda premontada', 40.00, 15),
(7, 3, 'Eco-parcela', 32.00, 60),
(8, 3, 'Eco-bungalow', 85.00, 12),
(9, 4, 'Parcela', 20.00, 100),
(10, 4, 'Bungalow de piedra', 90.00, 15),
(11, 5, 'Parcela', 15.00, 70),
(12, 5, 'Mobil-home', 55.00, 10),
(13, 6, 'Parcela', 28.00, 120),
(14, 6, 'Mobil-home', 70.00, 25),
(15, 6, 'Glamping', 110.00, 8)
ON CONFLICT DO NOTHING;

-- Media (imágenes)
INSERT INTO camping_media (id, camping_id, media_type, url, title, sort_order) VALUES
(1, 1, 'PHOTO', 'https://images.unsplash.com/photo-1496080174650-637e3f22fa03?auto=format&fit=crop&q=80&w=1200', 'Vista aérea del camping', 0),
(2, 1, 'PHOTO', 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&q=80&w=1200', 'Zona de acampada', 1),
(3, 2, 'PHOTO', 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&q=80&w=1200', 'Montañas al amanecer', 0),
(4, 2, 'PHOTO', 'https://images.unsplash.com/photo-1487730116645-74489c95b41b?auto=format&fit=crop&q=80&w=1200', 'Zona de cabañas', 1),
(5, 3, 'PHOTO', 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&q=80&w=1200', 'Naturaleza de Doñana', 0),
(6, 3, 'PHOTO', 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&q=80&w=1200', 'Observatorio de aves', 1),
(7, 4, 'PHOTO', 'https://images.unsplash.com/photo-1533873984035-25970ab07461?auto=format&fit=crop&q=80&w=1200', 'Vista de los Picos', 0),
(8, 4, 'PHOTO', 'https://images.unsplash.com/photo-1445307806294-bff7f67ff225?auto=format&fit=crop&q=80&w=1200', 'Ruta del Cares', 1),
(9, 5, 'PHOTO', 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&q=80&w=1200', 'Lago al atardecer', 0),
(10, 5, 'PHOTO', 'https://images.unsplash.com/photo-1517824806704-9040b037703b?auto=format&fit=crop&q=80&w=1200', 'Zona de kayak', 1),
(11, 6, 'PHOTO', 'https://images.unsplash.com/photo-1537225228614-56cc3556d7ed?auto=format&fit=crop&q=80&w=1200', 'Cala Costa Brava', 0),
(12, 6, 'PHOTO', 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&q=80&w=1200', 'Piscinas del camping', 1)
ON CONFLICT DO NOTHING;

-- Servicios de campings
INSERT INTO camping_services (id, camping_id, service_catalog_id, reservable_from_app, is_active) VALUES
(1, 1, 1, false, true),   -- Playa Sol: Piscina
(2, 1, 2, false, true),   -- Playa Sol: Wifi
(3, 1, 3, true, true),    -- Playa Sol: Restaurante
(4, 2, 4, false, true),   -- Montaña Verde: Mascotas
(5, 2, 5, false, true),   -- Montaña Verde: Electricidad
(6, 2, 1, false, true),   -- Montaña Verde: Piscina
(7, 3, 2, false, true),   -- Eco-Resort: Wifi
(8, 3, 3, true, true),    -- Eco-Resort: Restaurante
(9, 3, 4, false, true),   -- Eco-Resort: Mascotas
(10, 4, 5, false, true),  -- Picos: Electricidad
(11, 4, 4, false, true),  -- Picos: Mascotas
(12, 4, 2, false, true),  -- Picos: Wifi
(13, 5, 1, false, true),  -- Lago: Piscina
(14, 5, 4, false, true),  -- Lago: Mascotas
(15, 6, 1, false, true),  -- Costa Brava: Piscina
(16, 6, 3, true, true),   -- Costa Brava: Restaurante
(17, 6, 2, false, true),  -- Costa Brava: Wifi
(18, 6, 8, false, true)   -- Costa Brava: Parque infantil
ON CONFLICT DO NOTHING;

-- ============================================
-- USUARIOS DE PRUEBA
-- ============================================
-- Contraseña para ambos: camper123
-- BCrypt hash de 'camper123': $2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iKtMVNJG7Fwcf1Yqm6R0aPoJfUe

-- Usuario camper de prueba
INSERT INTO users (id, email, password_hash, role, email_verified, is_blocked, version, created_at, updated_at) VALUES
(100, 'camper@test.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iKtMVNJG7Fwcf1Yqm6R0aPoJfUe', 'CAMPER', true, false, 0, NOW(), NOW()),
-- Usuario gestor de camping (para crear actividades y notificaciones)
(101, 'gestor@playasol.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iKtMVNJG7Fwcf1Yqm6R0aPoJfUe', 'CAMPING', true, false, 0, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Usuario administrador (panel de administración). Contraseña: admin123
-- Sin id fijo: las altas por registro consumen ids del autoincremento, así que
-- se identifica por email (único) para que el seed sea idempotente sin colisionar.
INSERT INTO users (email, password_hash, role, email_verified, is_blocked, version, created_at, updated_at) VALUES
('admin@test.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iKtMVNJG7Fwcf1Yqm6R0aPoJfUe', 'ADMIN', true, false, 0, NOW(), NOW())
ON CONFLICT (email) DO NOTHING;

-- Perfil del camper
INSERT INTO camper_profiles (user_id, first_name, last_name, phone, birth_date) VALUES
(100, 'Juan', 'García López', '+34 612 345 678', '1995-06-15')
ON CONFLICT DO NOTHING;

-- ============================================
-- ESTANCIAS (Stays) del camper
-- ============================================
-- Hibernate creó la tabla 'stays' con un CHECK sobre linked_by_method que solo
-- aceptaba los valores antiguos del enum LinkMethod (MANUAL, API). Al añadir
-- APP (reservas desde la app) hay que regenerar el CHECK: ddl-auto=update no
-- modifica constraints ya existentes. Es idempotente: se recrea en cada arranque.
ALTER TABLE stays DROP CONSTRAINT IF EXISTS stays_linked_by_method_check;
ALTER TABLE stays ADD CONSTRAINT stays_linked_by_method_check CHECK (linked_by_method IN ('MANUAL', 'API', 'APP'));

INSERT INTO stays (id, camping_id, camper_user_id, check_in_date, check_out_date, adults_count, children_count, status, linked_by_method, notes, version, created_at) VALUES
-- Estancia activa en Camping Playa Sol
(1, 1, 100, '2026-05-15', '2026-05-25', 2, 1, 'ACTIVE', 'MANUAL', 'Parcela 42 con sombra. Llegamos sobre las 14h.', 0, NOW()),
-- Estancia pendiente en Costa Brava Paradise (futura)
(2, 6, 100, '2026-07-10', '2026-07-20', 2, 0, 'PENDING', 'MANUAL', 'Reserva de glamping con vistas al mar.', 0, NOW()),
-- Estancia finalizada en Montaña Verde (pasada)
(3, 2, 100, '2025-08-01', '2025-08-10', 2, 2, 'FINISHED', 'MANUAL', 'Vacaciones de verano en familia. Genial para senderismo.', 0, NOW()),
-- Estancia cancelada en Eco-Resort Doñana
(4, 3, 100, '2025-11-20', '2025-11-25', 1, 0, 'CANCELLED', 'API', 'Cancelada por mal tiempo previsto.', 0, NOW())
ON CONFLICT DO NOTHING;

-- Tipo de alojamiento de cada estancia de ejemplo (solo si aún no lo tiene).
UPDATE stays SET accommodation_type_id = 1  WHERE id = 1 AND accommodation_type_id IS NULL; -- Playa Sol: Parcela
UPDATE stays SET accommodation_type_id = 15 WHERE id = 2 AND accommodation_type_id IS NULL; -- Costa Brava: Glamping
UPDATE stays SET accommodation_type_id = 5  WHERE id = 3 AND accommodation_type_id IS NULL; -- Montaña Verde: Cabaña de madera
UPDATE stays SET accommodation_type_id = 7  WHERE id = 4 AND accommodation_type_id IS NULL; -- Eco-Resort: Eco-parcela

-- ============================================
-- ACTIVIDADES en campings
-- ============================================
INSERT INTO activities (id, camping_id, title, starts_at, ends_at, location, description, requires_registration, is_paid, price, capacity, is_cancelled, created_by_user_id, version, created_at) VALUES
-- Actividades en Camping Playa Sol (camping_id=1)
(1, 1, 'Clase de Yoga al Amanecer', '2026-05-12 07:00:00', '2026-05-12 08:30:00', 'Playa principal', 'Sesión de yoga con vistas al mar. Trae tu esterilla o solicita una en recepción. Apta para todos los niveles.', true, false, NULL, 20, false, 101, 0, NOW()),
(2, 1, 'Excursión en Kayak', '2026-05-13 10:00:00', '2026-05-13 13:00:00', 'Club Náutico', 'Ruta guiada de 3 horas por la costa. Incluye equipo y monitor. Imprescindible saber nadar.', true, true, 25.00, 12, false, 101, 0, NOW()),
(3, 1, 'Torneo de Vóley Playa', '2026-05-14 17:00:00', '2026-05-14 20:00:00', 'Canchas de playa', 'Torneo por parejas. Premios para los 3 primeros clasificados. ¡Inscríbete y compite!', true, false, NULL, 24, false, 101, 0, NOW()),

-- Actividades en Montaña Verde (camping_id=2)
(4, 2, 'Ruta de Senderismo: Vereda de la Estrella', '2026-06-01 08:00:00', '2026-06-01 14:00:00', 'Punto de encuentro: recepción', 'Ruta circular de dificultad media (12 km). Guía incluido. Llevar agua, protección solar y calzado adecuado.', true, true, 10.00, 15, false, 101, 0, NOW()),

-- Actividades en Costa Brava Paradise (camping_id=6)
(5, 6, 'Noche de Astronomía', '2026-07-15 22:00:00', '2026-07-16 00:00:00', 'Anfiteatro', 'Observación de estrellas con telescopio profesional. Incluye charla divulgativa y bebida caliente.', true, false, NULL, 30, false, 101, 0, NOW()),
(6, 6, 'Taller de Snorkel para Niños', '2026-07-12 11:00:00', '2026-07-12 12:30:00', 'Cala Montgó', 'Introducción al snorkel para niños de 6 a 12 años. Material incluido. Imprescindible autorización parental.', true, true, 15.00, 10, false, 101, 0, NOW())
ON CONFLICT DO NOTHING;

-- ============================================
-- INSCRIPCIONES del camper en actividades
-- ============================================
INSERT INTO activity_registrations (id, activity_id, camper_user_id, stay_id, adults_count, children_count, status, registered_at) VALUES
-- Inscrito en Yoga al Amanecer (vinculado a stay activa en Playa Sol)
(1, 1, 100, 1, 1, 0, 'REGISTERED', NOW()),
-- Inscrito en Excursión en Kayak (vinculado a stay activa en Playa Sol)
(2, 2, 100, 1, 2, 0, 'REGISTERED', NOW())
ON CONFLICT DO NOTHING;

-- ============================================
-- NOTIFICACIONES para el camper
-- ============================================
INSERT INTO notifications (id, camping_id, title, body, target_type, created_by_user_id, sent_at, created_at) VALUES
(1, 1, '¡Bienvenido a Camping Playa Sol!', 'Hola Juan, te damos la bienvenida a nuestro camping. Recuerda que puedes consultar el programa de actividades y reservar servicios desde la app. La recepción está abierta de 8:00 a 22:00. ¡Disfruta de tu estancia!', 'CURRENT_GUESTS', 101, NOW(), NOW()),
(2, 1, 'Nuevo: Excursión en Kayak disponible', 'Se ha abierto la inscripción para la excursión en kayak del día 13 de mayo. ¡Plazas limitadas a 12 personas! Apúntate desde la sección de actividades.', 'CURRENT_GUESTS', 101, NOW(), NOW()),
(3, 6, 'Tu reserva en Costa Brava Paradise está confirmada', 'Tu reserva de glamping del 10 al 20 de julio ha sido confirmada. Te enviaremos más información una semana antes de tu llegada. ¡Estamos deseando verte!', 'SELECTED_USERS', 101, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Asociar notificaciones al camper
INSERT INTO notification_recipients (id, notification_id, user_id, delivery_status, read_at) VALUES
(1, 1, 100, 'SENT', NOW() - INTERVAL '2 days'),  -- Leída hace 2 días
(2, 2, 100, 'SENT', NULL),                         -- No leída
(3, 3, 100, 'SENT', NULL)                          -- No leída
ON CONFLICT DO NOTHING;

-- ============================================
-- VÍNCULO GESTOR <-> CAMPING
-- ============================================
-- Hace al usuario gestor@playasol.com (id=101) propietario del Camping Playa Sol.
-- Así puede entrar al panel de gestión y administrar ese camping de inmediato.
INSERT INTO camping_profiles (id, user_id, camping_id, position_name, is_owner) VALUES
(1, 101, 1, 'Propietario', true)
ON CONFLICT DO NOTHING;

-- ============================================
-- SINCRONIZACIÓN DE SECUENCIAS
-- ============================================
-- Los INSERT anteriores fijan ids explícitos, pero no avanzan las secuencias
-- IDENTITY de PostgreSQL. Sin esto, el primer INSERT generado por la app
-- (p. ej. crear una actividad) chocaría con un id ya usado por los datos seed.
SELECT setval(pg_get_serial_sequence('service_catalog', 'id'), (SELECT MAX(id) FROM service_catalog));
SELECT setval(pg_get_serial_sequence('campings', 'id'), (SELECT MAX(id) FROM campings));
SELECT setval(pg_get_serial_sequence('accommodation_types', 'id'), (SELECT MAX(id) FROM accommodation_types));
SELECT setval(pg_get_serial_sequence('camping_media', 'id'), (SELECT MAX(id) FROM camping_media));
SELECT setval(pg_get_serial_sequence('camping_services', 'id'), (SELECT MAX(id) FROM camping_services));
SELECT setval(pg_get_serial_sequence('camping_profiles', 'id'), (SELECT MAX(id) FROM camping_profiles));
SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users));
SELECT setval(pg_get_serial_sequence('stays', 'id'), (SELECT MAX(id) FROM stays));
SELECT setval(pg_get_serial_sequence('activities', 'id'), (SELECT MAX(id) FROM activities));
SELECT setval(pg_get_serial_sequence('activity_registrations', 'id'), (SELECT MAX(id) FROM activity_registrations));
SELECT setval(pg_get_serial_sequence('notifications', 'id'), (SELECT MAX(id) FROM notifications));
SELECT setval(pg_get_serial_sequence('notification_recipients', 'id'), (SELECT MAX(id) FROM notification_recipients));
