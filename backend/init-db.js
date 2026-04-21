const mysql = require('mysql2/promise');
require('dotenv').config();

async function initDatabase() {
  let connection;
  try {
    // Conectar sin especificar BD
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || '',
    });

    console.log('✅ Conectado a MySQL');

    // Crear BD
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
    console.log(`✅ BD '${process.env.DB_NAME}' creada/verificada`);

    // Usar BD
    await connection.query(`USE ${process.env.DB_NAME}`);

    // Crear tabla roles
    await connection.query(`
      CREATE TABLE IF NOT EXISTS roles (
        id INT PRIMARY KEY AUTO_INCREMENT,
        nombre VARCHAR(50) UNIQUE NOT NULL
      )
    `);
    console.log('✅ Tabla roles creada/verificada');

    // Crear tabla usuarios
    await connection.query(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id INT PRIMARY KEY AUTO_INCREMENT,
        nombre VARCHAR(100) NOT NULL,
        apellido_p VARCHAR(100),
        apellido_m VARCHAR(100),
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        rol_id INT,
        activo BOOLEAN DEFAULT TRUE,
        FOREIGN KEY (rol_id) REFERENCES roles(id)
      )
    `);
    console.log('✅ Tabla usuarios creada/verificada');

    // Crear tabla docentes
    await connection.query(`
      CREATE TABLE IF NOT EXISTS docentes (
        id INT PRIMARY KEY AUTO_INCREMENT,
        usuario_id INT UNIQUE,
        especialidad VARCHAR(100),
        clave_docente VARCHAR(50) UNIQUE,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
      )
    `);
    console.log('✅ Tabla docentes creada/verificada');

    // Insertar roles si no existen
    const [roles] = await connection.query('SELECT * FROM roles');
    if (roles.length === 0) {
      await connection.query(`INSERT INTO roles (nombre) VALUES ('admin'), ('docente'), ('alumno')`);
      console.log('✅ Roles insertados');
    }

    // Verificar si existe usuario admin
    const [users] = await connection.query(`SELECT * FROM usuarios WHERE email = 'admin@ensem.edu.mx'`);
    if (users.length === 0) {
      // Insertar usuario admin (contraseña: admin123)
      const bcrypt = require('bcryptjs');
      const hash = await bcrypt.hash('admin123', 12);
      await connection.query(
        `INSERT INTO usuarios (nombre, apellido_p, email, password_hash, rol_id, activo) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        ['Alejandro', 'Morales', 'admin@ensem.edu.mx', hash, 1, true]
      );
      console.log('✅ Usuario admin@ensem.edu.mx creado');
    } else {
      console.log('✅ Usuario admin@ensem.edu.mx ya existe');
    }

    await connection.end();
    console.log('\n✅ Base de datos inicializada correctamente');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    if (connection) await connection.end();
    process.exit(1);
  }
}

initDatabase();
