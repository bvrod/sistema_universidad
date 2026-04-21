# 🚀 Guía Rápida - Sistema SIENSEM con Roles

## ¿Qué cambió?

Tu `Sistema.jsx` ahora tiene un **sistema completo de roles** que adapta toda la interfaz según quién inicia sesión.

---

## 👥 Los Tres Roles

### 👨‍💼 ADMIN
**¿Quién?** Administrador del sistema  
**Accedes a:**
- Dashboard de administración con 4 métricas principales
- Sección Académica: gestión de programas y materias
- Sección Administrativa: expedientes y estado de matrículas
- Comunicación: tablero de avisos
- Gestión completa: carreras, alumnos, docentes, grupos, etc.

**Credencial de prueba:**
```
Email: admin@ensem.edu.mx
Contraseña: 12345
```

---

### 🧑‍🏫 DOCENTE
**¿Quién?** Profesor de la institución  
**Accedes a:**
- Dashboard con grupos asignados
- Sección Académica: vista de mis cursos
- Mis Grupos: lista de grupos con alumnos
- Capturar Calificaciones: formularios para subir notas

**Credencial de prueba:**
```
Email: clopez@ensem.edu.mx
Contraseña: 12345
```

---

### 🎓 ALUMNO
**¿Quién?** Estudiante de carrera  
**Accedes a:**
- Dashboard personal: materias, promedio, créditos
- Sección Académica: mi carga académica
- Mi Expediente: estado académico, pagos, becas
- Avisos: comunicados institucionales
- Kardex y Plan de Estudios

**Credencial de prueba:**
```
Email: lhernandez@ensem.edu.mx
Contraseña: 12345
```

---

## 🔒 Seguridad

✅ **Un Alumno NO PUEDE:**
- Ver opciones de Admin en el menú
- Acceder a gestión de docentes/alumnos
- Ver información de otros estudiantes
- Cambiar roles (datos protegidos en localStorage)

✅ **Si el rol es inválido:**
- Se limpia automáticamente localStorage
- Se redirige a Landing Page
- Debe iniciar sesión nuevamente

---

## 📊 Nuevo Contenido

### Sección Académica
**Admin:** Números de carreras, materias, docentes activos  
**Docente:** Mis cursos con detalles de alumnos inscritos  
**Alumno:** Mi carga actual con créditos por materia

### Sección Administrativa
**Admin:** Estadísticas de matrículas y pagos  
**Alumno:** Mi estado académico, situación de pagos, beca asignada

### Tablero de Comunicación
- Avisos con fecha
- Clasificación por colores (importante=rojo, info=azul, etc)
- Iconos visuales para rápida identificación

---

## 🎨 Colores Institucionales

Todo utiliza la paleta ENSEM:
- 🟦 **Azul Marino (#001F3F)**: Principal
- 🟨 **Oro (#E6D690)**: Destaque institucional
- 🟪 **Mostaza (#FFCC00)**: Acentos
- 🟩 **Verde (#1a7c4f)**: Éxito/Activo
- 🟥 **Rojo (#B91C1C)**: Importante/Pendiente

---

## 📱 Estructura del Menú Lateral (Sidebar)

El menú cambia automáticamente según tu rol:

```
ADMIN                    DOCENTE                  ALUMNO
├─ Dashboard            ├─ Dashboard            ├─ Dashboard
├─ Sección Académica    ├─ Mis Cursos          ├─ Mis Materias
├─ Sección Admin        ├─ Mis Grupos          ├─ Avisos
├─ Comunicación         ├─ Calificaciones      ├─ Plan Estudios
├─ [9 opciones más]     └─ [Fin menú]          ├─ Kardex
└─ [Fin menú]                                   └─ [Fin menú]
```

---

## 🔧 Cómo Agregar un Nuevo Rol (Futuro)

Si necesitas agregar un cuarto rol (ej: "coordinador"):

1. **Agrega a NAV_ITEMS:**
```javascript
coordinador: [
  {key:"dashboard",icon:"⊞",label:"Dashboard"},
  {key:"sec-academico",icon:"📚",label:"Mi Área"},
  // ... más opciones
],
```

2. **Agrega caso en Dashboard():**
```javascript
if (user.rol === "coordinador") {
  return <div>Tu contenido aquí</div>;
}
```

3. **Agrega validador de rol (línea 2440):**
```javascript
const rolesValidos = ['admin', 'docente', 'alumno', 'coordinador'];
```

¡Listo! Se agrega automáticamente.

---

## ⚠️ Posibles Problemas y Soluciones

| Problema | Causa | Solución |
|---|---|---|
| Menú gris/sin opciones | Rol vacío en localStorage | Logout y vuelve a login |
| Acceso denegado al entrar | Auth no sincronizado | Recarga la página (F5) |
| Dashboard no carga datos | Datos mock no inicializados | Revisa consola (F12) del navegador |
| Colores "raros" en secciones | CSS de mercado/antiguo en caché | Ctrl+F5 (limpiar caché) |

---

## 📞 Testing Rápido

Para probar rápidamente los tres roles:

1. Abre el navegador en `http://localhost:5173`
2. Haz clic en **▼ Accesos rápidos (demo)** en pantalla login
3. Selecciona uno de los 3 botones (Admin / Docente / Alumno)
4. Se auto-completa email/contraseña
5. ¡Inicia sesión y explora! 🚀

---

## 🎯 Funcionalidades Principales

| Feature | Admin | Docente | Alumno |
|---------|-------|---------|--------|
| Dashboard personalizado | ✅ | ✅ | ✅ |
| Ver alumnos | ✅ Admin | - | Solo propio |
| Subir calificaciones | - | ✅ | - |
| Ver kardex | ✅ | - | ✅ |
| Gestionar carreras | ✅ | - | Ver |
| Recibir avisos | ✅ | ✅ | ✅ |
| Ver becas asignadas | ✅ Admin | - | ✅ |

---

## 🟢 Estado Final

```
✅ Validación de roles implementada
✅ Dashboards personalizados por rol
✅ Sidebar dinámico (3 versiones)
✅ Secciones Académica & Administrativa
✅ Tablero de Comunicación
✅ Paleta institucional en todo
✅ Sin errores de compilación
✅ Seguridad de datos verificada
```

---

## 📖 Documentación Completa

Para detalles técnicos, arquitectura y código, revisa:  
**`SISTEMA_ROLES_DOCUMENTATION.md`**

---

**¡Tu SIENSEM está listo para gestionar 3 tipos de usuarios con seguridad y elegancia! 🎓**
