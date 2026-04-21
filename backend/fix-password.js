const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function fixPassword() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME,
    });

    console.log('✅ Conectado a MySQL\n');

    // Generar hash para "admin123"
    const password = 'admin123';
    const newHash = await bcrypt.hash(password, 12);
    
    console.log('🔐 Generando nuevo hash para contraseña: admin123');
    console.log('Hash generado:', newHash);

    // Actualizar el usuario admin
    await connection.execute(
      `UPDATE usuarios SET password_hash = ? WHERE email = ?`,
      [newHash, 'admin@ensem.edu.mx']
    );

    console.log('\n✅ Contraseña del usuario admin actualizada correctamente');

    // Verificar que el hash ahora funciona
    const isValid = await bcrypt.compare(password, newHash);
    console.log('🔍 Verificación:', isValid ? '✅ Contraseña válida' : '❌ Contraseña inválida');

    await connection.end();
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

fixPassword();
