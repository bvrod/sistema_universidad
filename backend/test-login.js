const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function testLogin() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME,
    });

    console.log('✅ Conectado a MySQL');

    // Buscar usuario admin
    const [[user]] = await connection.execute(
      `SELECT u.id, u.nombre, u.apellido_p, u.email, u.password_hash, u.activo,
              r.nombre AS rol
       FROM usuarios u
       JOIN roles r ON r.id = u.rol_id
       WHERE u.email = ?`,
      ['admin@ensem.edu.mx']
    );

    console.log('\n--- DATOS DEL USUARIO ---');
    if (user) {
      console.log('ID:', user.id);
      console.log('Email:', user.email);
      console.log('Password Hash:', user.password_hash);
      console.log('Activo:', user.activo);
      console.log('Rol:', user.rol);

      // Probar bcrypt
      const password = 'admin123';
      const isValid = await bcrypt.compare(password, user.password_hash);
      console.log('\n--- PRUEBA DE CONTRASEÑA ---');
      console.log('Contraseña ingresada:', password);
      console.log('¿Contraseña válida?:', isValid);

      // Probar bcrypt.hash para ver qué genera
      const newHash = await bcrypt.hash(password, 12);
      console.log('\n--- NUEVO HASH GENERADO ---');
      console.log('Hash generado ahora:', newHash);
    } else {
      console.log('❌ Usuario admin@ensem.edu.mx NO EXISTE en la BD');
    }

    // Listar todos los usuarios
    const [allUsers] = await connection.query('SELECT * FROM usuarios');
    console.log('\n--- TODOS LOS USUARIOS EN LA BD ---');
    console.log(JSON.stringify(allUsers, null, 2));

    await connection.end();
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

testLogin();
