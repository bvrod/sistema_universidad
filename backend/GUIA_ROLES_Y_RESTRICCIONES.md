<!-- SIENSEM - Sistema de Control Escolar
     DOCUMENTACIÓN DE ROLES Y RESTRICCIONES DE ACCESO
     Fecha: 19 de Abril de 2026
-->

# 📋 SIENSEM - Guía de Roles y Control de Acceso

## ✅ USUARIOS DE PRUEBA CREADOS

### Credenciales de Acceso

| Rol | Email | Contraseña | Usuario ID | Rol ID |
|-----|-------|------------|-----------|---------|
| **Admin** | admin | 12345 | (mock) | 1 |
| **Profesor/Docente** | profe@ensem.edu.mx | password123 | 3 | 2 |
| **Alumna** | alumna@ensem.edu.mx | password123 | 4 | 3 |
| **Alumno** | alumno@ensem.edu.mx | password123 | 5 | 3 |

> ✨ **Nota**: El usuario admin usa credenciales mock en desarrollo. Los demás usuarios están registrados en la base de datos con contraseñas encriptadas usando bcrypt (salt=12).

---

## 🔐 RESTRICCIONES DE ACCESO POR ROL

### 1. **Admin (Administrador)**

#### ✅ Menú Permitido:
```
- ⊞ Dashboard
- 👥 Expedientes (Alumnos)
- 🧑‍🏫 Docentes / Nómina
- 🎓 Carreras
- 🏛  Grupos
- 📋 Inscripciones
- 📊 Calificaciones (Vista Admin)
- 📢 Tablero de Avisos
```

#### Rutas Accesibles (Backend):
```
GET    /api/docentes
GET    /api/docentes/:id
POST   /api/docentes          (crear docentes)
PUT    /api/docentes/:id      (editar docentes)
GET    /api/alumnos
POST   /api/alumnos           (crear alumnos)
GET    /api/carreras
GET    /api/grupos
POST   /api/grupos            (crear grupos)
GET    /api/inscripciones
POST   /api/inscripciones     (crear inscripciones)
GET    /api/calificaciones
POST   /api/calificaciones    (registrar calificaciones)
```

#### Validación Frontend (Sistema.jsx):
```javascript
const rolesPermitidos = {
  admin: ["dashboard", "alumnos", "docentes", "carreras", 
          "grupos", "inscripciones", "calificaciones-admin", "avisos"],
  // ... otros roles
};
```

Si un admin intenta acceder a página no permitida → redirije a Dashboard

---

### 2. **Profesor/Docente**

#### ✅ Menú Permitido:
```
- ⊞ Dashboard
- 🏛  Mis Grupos
- 📊 Capturar Calificaciones
- 📅 Mi Horario
- 📢 Tablero de Avisos
```

#### ❌ Páginas Bloqueadas:
```
- ❌ Docentes / Nómina        (solo admin)
- ❌ Expedientes (Alumnos)    (solo admin)
- ❌ Carreras                 (solo admin)
- ❌ Inscripciones (admin)    (solo admin)
```

#### Rutas API Exclusivas (Backend):
```
GET    /api/profesor/mis-grupos
GET    /api/profesor/mis-grupos/:grupoId/alumnos
GET    /api/profesor/dashboard-docente
POST   /api/calificaciones          (solo para sus grupos)
```

#### Middleware de Protección:
```javascript
// router.get('/api/profesor/mi-grupos', verifyToken, allowRoles('docente'), ...)
// Valida:
// 1. Token JWT válido (verifyToken)
// 2. Rol = 'docente' (allowRoles('docente'))
```

#### Validación Frontend:
```javascript
const rolesPermitidos = {
  docente: ["dashboard", "mis-grupos", "calificaciones", "horario-docente", "avisos"],
  // ...
};

if (!rolesDelUsuario.includes(page)) {
  console.warn(`❌ Acceso denegado: usuario ${state.user?.rol} intentó acceder a ${page}`);
  return <Dashboard state={state}/>;  // Redirije a Dashboard
}
```

---

### 3. **Alumno/Estudiante**

#### ✅ Menú Permitido:
```
- ⊞ Dashboard
- 📖 Mis Materias
- 📅 Mi Horario
- 📄 Kardex / Boleta
- 💳 Pagos y Becas
- 📢 Tablero de Avisos
```

#### ❌ Páginas Bloqueadas:
```
- ❌ Expedientes (Alumnos)    (solo admin)
- ❌ Docentes / Nómina        (solo admin)
- ❌ Carreras                 (solo admin)
- ❌ Mis Grupos               (solo docentes)
- ❌ Capturar Calificaciones  (solo docentes)
- ❌ Calificaciones (admin)   (solo admin)
```

#### Rutas API Exclusivas (Backend):
```
GET    /api/alumno/mis-datos
GET    /api/alumno/mis-materias
GET    /api/alumno/kardex
GET    /api/alumno/dashboard-alumno
```

#### Middleware de Protección:
```javascript
// router.get('/api/alumno/mis-datos', verifyToken, allowRoles('alumno'), ...)
// Valida:
// 1. Token JWT válido (verifyToken)
// 2. Rol = 'alumno' (allowRoles('alumno'))
```

#### Validación Frontend:
```javascript
const rolesPermitidos = {
  alumno: ["dashboard", "mis-materias", "kardex", "pagos", "horario", "avisos"],
  // ...
};

if (!rolesDelUsuario.includes(page)) {
  console.warn(`❌ Acceso denegado: usuario ${state.user?.rol} intentó acceder a ${page}`);
  return <Dashboard state={state}/>;  // Redirije a Dashboard
}
```

---

## 🔌 IMPLEMENTACIÓN TÉCNICA

### Archivos Modificados:

#### **Frontend - escuela-normal/src/pages/Sistema.jsx**
```javascript
// Línea 2202 - Función renderPage() con validación de roles
function renderPage(page, state) {
  const rolesPermitidos = {
    admin: ["dashboard", "alumnos", "docentes", "carreras", "grupos", "inscripciones", "calificaciones-admin", "avisos"],
    docente: ["dashboard", "mis-grupos", "calificaciones", "horario-docente", "avisos"],
    alumno: ["dashboard", "mis-materias", "kardex", "pagos", "horario", "avisos"]
  };

  const rolesDelUsuario = rolesPermitidos[state.user?.rol] || [];

  if (!rolesDelUsuario.includes(page)) {
    console.warn(`❌ Acceso denegado: usuario ${state.user?.rol} intentó acceder a ${page}`);
    return <Dashboard state={state}/>;  // Redirigir a dashboard
  }

  switch(page) {
    // Renderizar páginas según validación anterior
    //...
  }
}
```

#### **Backend - Middleware**

##### `middleware/auth.js` (verifyToken)
- Extrae token JWT del header `Authorization: Bearer <token>`
- Verifica firma del token usando `process.env.JWT_SECRET`
- Agrega `req.user` con datos { id, email, rol }

##### `middleware/roles.js` (allowRoles)
```javascript
const allowRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.rol)) {
    return res.status(403).json({ ok: false, message: 'Acceso denegado' });
  }
  next();
};
```

#### **Backend - Rutas Exclusivas**

##### `src/routes/profesor.routes.js` (NEW)
```javascript
router.get('/mi-grupos', verifyToken, allowRoles('docente'), async (req, res) => {
  // Solo docentes pueden acceder
  // Devuelve grupos asignados al docente autenticado
});

router.get('/mi-grupos/:grupoId/alumnos', verifyToken, allowRoles('docente'), async (req, res) => {
  // Solo docentes, solo pueden ver alumnos de SUS grupos
});

router.get('/dashboard-docente', verifyToken, allowRoles('docente'), async (req, res) => {
  // Estadísticas personales del docente
});
```

##### `src/routes/alumno.routes.js` (NEW)
```javascript
router.get('/mis-datos', verifyToken, allowRoles('alumno'), async (req, res) => {
  // Solo alumnos pueden acceder a sus datos
});

router.get('/mis-materias', verifyToken, allowRoles('alumno'), async (req, res) => {
  // Solo alumnos, solo VEN sus materias inscritas
});

router.get('/kardex', verifyToken, allowRoles('alumno'), async (req, res) => {
  // Historial académico, solo disponible para alumnos
});

router.get('/dashboard-alumno', verifyToken, allowRoles('alumno'), async (req, res) => {
  // Estadísticas académicas personales
});
```

#### `server.js` (Rutas Registradas)
```javascript
app.use('/api/profesor',  require('./src/routes/profesor.routes'));
app.use('/api/alumno',    require('./src/routes/alumno.routes'));
app.use('/api/docentes',  require('./src/routes/docentes.routes'));
// ... otras rutas
```

---

## 🧪 PRUEBAS RECOMENDADAS

### Test 1: Login como Admin
```bash
Email: admin
Password: 12345
Resultado Esperado:
✅ Acceso a Dashboard Admin
✅ Visibilidad de colunmnas: Docentes, Alumnos, Carreras, Grupos, etc.
✅ NO acceso a "Mis Grupos" ni "Mis Materias"
```

### Test 2: Login como Profesor
```bash
Email: profe@ensem.edu.mx
Password: password123
Resultado Esperado:
✅ Acceso a Dashboard Profesor
✅ Visibilidad: Mis Grupos, Capturar Calificaciones, Mi Horario
❌ NO acceso a: Docentes, Expedientes, Carreras, etc.
❌ Botón "Registrar Docente" desaparecido
```

### Test 3: Login como Alumno
```bash
Email: alumno@ensem.edu.mx
Password: password123
Resultado Esperado:
✅ Acceso a Dashboard Alumno
✅ Visibilidad: Mis Materias, Mi Horario, Kardex, Pagos y Becas
❌ NO acceso a: Mis Grupos, Docentes, Expedientes, etc.
❌ Menús de Admin desaparecidos
```

### Test 4: Intentar Acceso No Autorizado (Frontend)
```
1. Loguear como Alumno
2. En consola: navigate('/sistema?page=docentes')
Resultado Esperado:
❌ Página no carga, redirige a Dashboard
✅ Console.warn: "❌ Acceso denegado: usuario alumno intentó acceder a docentes"
```

### Test 5: Intentar Acceso No Autorizado (API)
```bash
PROFESOR intentar acceder /api/alumno/mis-datos
curl -H "Authorization: Bearer <profesor_token>" http://localhost:3000/api/alumno/mis-datos

Resultado Esperado:
❌ HTTP 403 Forbidden
❌ JSON: { ok: false, message: 'Acceso denegado' }
```

---

## 📊 DIAGRAMA DE FLUJO

```
LOGIN
  ↓
[Email + Contraseña]
  ↓
POST /api/auth/login
  ├─ Si Usuario = 'admin' + '12345' → Generar JWT mock
  └─ Si en BD → Verificar bcrypt hash → Generar JWT real
  ↓
JavaScript localStorage.setItem('auth', token)
  ↓
NAVIGATE /sistema
  ↓
Sistema.jsx carga user.rol del JWT
  ↓
NAV[user.rol] determina menú disponible
  ↓
renderPage(page, state)
  ├─ Valida: page está en rolesPermitidos[user.rol]?
  ├─ Si NO → Redirige a Dashboard (Frontend Security)
  └─ Si SÍ → Renderiza componente
  ↓
Si API call → Headers incluyen Authorization: Bearer <token>
  ↓
Backend verifyToken middleware
  ├─ Extrae token
  ├─ Valida JWT
  └─ Agrega req.user { id, email, rol }
  ↓
Backend allowRoles('admin'|'docente'|'alumno')
  ├─ Si req.user.rol coincide → next()
  └─ Si NO → 403 Forbidden
  ↓
Controlador procesa request con acceso garantizado
```

---

## 🎯 RESUMEN DE CAMBIOS IMPLEMENTADOS

### ✅ Backend
- [x] Middleware de autenticación JWT funcional
- [x] Middleware de autorización por rol
- [x] Rutas exclusivas para profesor (/api/profesor/*)
- [x] Rutas exclusivas para alumno (/api/alumno/*)
- [x] Rutas admin protegidas (Docentes, Alumnos, etc.)
- [x] Login endpoint genera JWT real con rol del usuario
- [x] Base de datos con 3 usuarios de prueba encriptados

### ✅ Frontend
- [x] Sistema.jsx validación de rol en NAV
- [x] renderPage() con protección de rutas
- [x] Sidebar dinámico según rol
- [x] Redirección a Dashboard si acceso denegado
- [x] Console.warn para debug de accesos denegados
- [x] Headers Authorization en todos los fetch

### ✅ Base de Datos
- [x] Usuario Profesor: profe@ensem.edu.mx (ID: 3, rol_id: 2)
- [x] Usuario Alumna: alumna@ensem.edu.mx (ID: 4, rol_id: 3)
- [x] Usuario Alumno: alumno@ensem.edu.mx (ID: 5, rol_id: 3)
- [x] Todas las contraseñas encriptadas con bcrypt

---

## 🚀 PRÓXIMOS PASOS

1. **Vincular Docentes a Usuarios**: Actualizar tabla `docentes` para agregar `usuario_id` del usuario "Profesor"
2. **Vincular Alumnos a Usuarios**: Actualizar tabla `alumnos` para agregar `usuario_id` de usuarios "Alumna" y "Alumno"
3. **Crear Grupos Asignados**: Asignar profesor a grupos en tabla `grupos` para probar `/api/profesor/mis-grupos`
4. **Crear Inscripciones**: Inscribir alumnos en grupos para probar `/api/alumno/mis-materias`

---

**Documentación preparada: 19 de Abril de 2026**
**Sistema: SIENSEM v1.0 - Control Escolar con Roles**
