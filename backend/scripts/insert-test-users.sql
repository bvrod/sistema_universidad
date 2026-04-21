-- Script SQL para crear usuarios de prueba en SIENSEM
-- Ejecutar en MySQL client: mysql -u root escuela_normal < scripts/insert-test-users.sql

-- Verificar que los roles existan
SELECT * FROM roles;

-- Inserts de usuarios con contraseña encriptada (hash bcrypt generado con salt=12)
-- NOTA: Los hashes abajo son ejemplos. Para generar los correctos, usar:
--   const bcrypt = require('bcryptjs');
--   bcrypt.hash('password123', 12).then(hash => console.log(hash));

-- Hash para 'password123' con salt 12:
-- $2a$12$Rq8F8Rq8F8Rq8F8Rq8F8eRq8F8Rq8F8Rq8F8Rq8F8Rq8F8Rq8F8Rq  (ejemplo)

-- Para desarrollo, usaremos hashes reales (necesitas ejecutar el script de Node primero)

-- ALTERNATIVA: usar el script seed-test-users.js
-- Comando: node scripts/seed-test-users.js

-- Si prefieres insertar manualmente, genera el hash con:
-- Usa online bcrypt generator o sigue estos pasos en Node:
-- const bcrypt = require('bcryptjs');
-- bcrypt.hash('password123', 12).then(hash => console.log(hash));

-- Ejemplo de inserción (REEMPLAZAR HASH):
/*
INSERT INTO usuarios (nombre, apellido_p, apellido_m, email, password_hash, rol_id, activo)
VALUES 
  ('Profesor Test', 'García', 'López', 'profe@ensem.edu.mx', '[HASH_PASSWORD123_AQUI]', 2, TRUE),
  ('Alumna Test', 'Martínez', 'Rodríguez', 'alumna@ensem.edu.mx', '[HASH_PASSWORD123_AQUI]', 3, TRUE),
  ('Alumno Test', 'López', 'García', 'alumno@ensem.edu.mx', '[HASH_PASSWORD123_AQUI]', 3, TRUE);
*/

-- Verificar usuarios creados
SELECT id, email, rol_id, activo FROM usuarios WHERE email IN ('profe@ensem.edu.mx', 'alumna@ensem.edu.mx', 'alumno@ensem.edu.mx');
