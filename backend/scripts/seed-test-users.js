/**
 * Script para crear usuarios de prueba con roles diferentes
 * Uso: node scripts/seed-test-users.js
 */

const bcrypt = require('bcryptjs');
const db = require('../db');
require('dotenv').config();

const testUsers = [
  {
    nombre: 'Profesor Test',
    apellido_p: 'García',
    apellido_m: 'López',
    email: 'profe@ensem.edu.mx',
    password: 'password123',
    rol: 'docente'
  },
  {
    nombre: 'Alumna Test',
    apellido_p: 'Martínez',
    apellido_m: 'Rodríguez',
    email: 'alumna@ensem.edu.mx',
    password: 'password123',
    rol: 'alumno'
  },
  {
    nombre: 'Alumno Test',
    apellido_p: 'López',
    apellido_m: 'García',
    email: 'alumno@ensem.edu.mx',
    password: 'password123',
    rol: 'alumno'
  }
];

async function seedUsers() {
  try {
    console.log('🌱 Iniciando seed de usuarios de prueba...\n');
    
    // Verificar que existan los roles
    const [[adminRole]] = await db.execute('SELECT id FROM roles WHERE nombre = ?', ['admin']);
    const [[docenteRole]] = await db.execute('SELECT id FROM roles WHERE nombre = ?', ['docente']);
    const [[alumnoRole]] = await db.execute('SELECT id FROM roles WHERE nombre = ?', ['alumno']);

    if (!adminRole || !docenteRole || !alumnoRole) {
      throw new Error('❌ Los roles no existen en la base de datos. Por favor, crea los roles primero.');
    }

    console.log('✅ Roles encontrados:\n');
    console.log(`   Admin ID: ${adminRole.id}`);
    console.log(`   Docente ID: ${docenteRole.id}`);
    console.log(`   Alumno ID: ${alumnoRole.id}\n`);

    for (const user of testUsers) {
      // Verificar si el usuario ya existe
      const [[exists]] = await db.execute(
        'SELECT id FROM usuarios WHERE email = ?',
        [user.email]
      );

      if (exists) {
        console.log(`⏭  ${user.email} ya existe. Saltando...`);
        continue;
      }

      // Encriptar contraseña
      const hashedPassword = await bcrypt.hash(user.password, 12);
      
      // Determinar rol_id
      let rol_id;
      if (user.rol === 'docente') rol_id = docenteRole.id;
      else if (user.rol === 'alumno') rol_id = alumnoRole.id;
      else rol_id = adminRole.id;

      // Insertar usuario
      const [result] = await db.execute(
        `INSERT INTO usuarios (nombre, apellido_p, apellido_m, email, password_hash, rol_id, activo)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [user.nombre, user.apellido_p, user.apellido_m || null, user.email, hashedPassword, rol_id, true]
      );

      console.log(`✅ Usuario creado exitosamente:`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Rol: ${user.rol}`);
      console.log(`   ID: ${result.insertId}`);
      console.log(`   Contraseña: ${user.password}\n`);
    }

    console.log('🎉 ¡Seed completado exitosamente!');
    console.log('\n📝 Credenciales de prueba:');
    console.log('   Profesor: profe@ensem.edu.mx / password123');
    console.log('   Alumna: alumna@ensem.edu.mx / password123');
    console.log('   Alumno: alumno@ensem.edu.mx / password123');
    console.log('   Admin (mock): admin / 12345\n');
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Error durante el seed:', err.message);
    process.exit(1);
  }
}

seedUsers();
