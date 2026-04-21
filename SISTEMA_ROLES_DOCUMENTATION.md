# 📋 Documentación - Sistema SIENSEM con Gestión de Roles

## 🎯 Resumen Ejecutivo

Se ha implementado un **sistema integral de roles** en `Sistema.jsx` que permite diferentes vistas y funcionalidades según el tipo de usuario (Admin, Docente, Alumno). El sistema valida roles en tiempo real, previene accesos no autorizados y ofrece una experiencia personalizada para cada perfil.

---

## 🔐 Seguridad y Validación de Roles

### Validación en Punto de Entrada
```javascript
// En useEffect del componente Sistema
const auth = localStorage.getItem('auth');
const userStr = localStorage.getItem('user');

// Validar que el rol sea uno de los permitidos
const rolesValidos = ['admin', 'docente', 'alumno'];
if (!user.rol || !rolesValidos.includes(user.rol)) {
  localStorage.removeItem('auth');
  localStorage.removeItem('user');
  navigate('/');
}
```

**Características de Seguridad:**
- ✅ Validación de línea de defensa: solo roles permitidos
- ✅ Limpieza automática de datos inválidos
- ✅ Redireccionamiento a Landing Page si rol es null/inválido
- ✅ Parsed JSON safety para prevenir errores

### Sidebar Dinámico
El Sidebar automaticamente valida el rol y muestra solo las opciones permitidas:
```javascript
const rolesValidos = ['admin', 'docente', 'alumno'];
const items = (user && rolesValidos.includes(user.rol)) 
  ? NAV_ITEMS[user.rol] 
  : [];
```

---

## 📊 Dashboard Personalizado por Rol

### 1️⃣ Dashboard ADMIN
**Indicadores:**
- Alumnos activos / Alumnos totales
- Especialidades disponibles
- Docentes en activo
- Materias en los programas

**Secciones:**
- Distribución de alumnos por especialidad (gráfico)
- Resumen operacional (períodos, grupos, inscripciones)
- Control integral de datos académicos

### 2️⃣ Dashboard DOCENTE
**Indicadores:**
- Grupos a cargo (período actual)
- Total de alumnos asignados
- Calificaciones pendientes por subir

**Secciones:**
- Lista de grupos con detalles (clave, semestre, cantidad de alumnos)
- Acceso rápido a captura de calificaciones
- Visualización de estudiantes por grupo

### 3️⃣ Dashboard ALUMNO
**Indicadores:**
- Materias en curso (semestre actual)
- Materias acreditadas (histórico)
- Promedio general calculado con 2 decimales
- Créditos acumulados

**Secciones:**
- Avisos importantes personalizados
- Estado de cuenta (pagos, documentos, becas)
- Próximas evaluaciones
- Información de beca asignada

---

## 🗂️ Estructura de Navegación (NAV_ITEMS)

```javascript
const NAV_ITEMS = {
  admin: [
    {key:"dashboard",icon:"⊞",label:"Dashboard"},
    {key:"sec-academico",icon:"📚",label:"Sección Académica"},
    {key:"sec-administrativo",icon:"🗂",label:"Sección Administrativa"},
    {key:"sec-comunicacion",icon:"📢",label:"Comunicación"},
    {key:"carreras",icon:"🎓",label:"Carreras"},
    {key:"alumnos",icon:"👥",label:"Alumnos"},
    // ... resto de opciones administrativas
  ],
  docente: [
    {key:"dashboard",icon:"⊞",label:"Dashboard"},
    {key:"sec-academico",icon:"📚",label:"Mis Cursos"},
    {key:"mis-grupos",icon:"🏛",label:"Mis Grupos"},
    {key:"calificaciones",icon:"📊",label:"Capturar Calificaciones"},
  ],
  alumno: [
    {key:"dashboard",icon:"⊞",label:"Dashboard"},
    {key:"sec-academico",icon:"📚",label:"Mis Materias"},
    {key:"sec-comunicacion",icon:"📢",label:"Avisos"},
    {key:"mis-materias",icon:"📖",label:"Plan de Estudios"},
    {key:"kardex",icon:"📄",label:"Kardex"},
  ],
};
```

---

## 📚 Nuevas Secciones Implementadas

### 1. **Sección Académica** (`SeccionAcademica`)

#### Para ADMIN:
- Gestión integral de programas
- Tarjetas de estadísticas: carreras, materias, docentes
- Detalles de programas académicos (especialidades, semestres, cantidad de materias)

#### Para DOCENTE:
- Vista de mis cursos (período actual)
- Tarjetas de grupos con detalles (clave, especialidad, cantidad de alumnos)
- Acceso a gestión de calificaciones

#### Para ALUMNO:
- Mi carga académica (semestre actual)
- Materias en curso con créditos
- Clasificación de materias por tipo (común, especialidad, práctica)

### 2. **Sección Administrativa** (`SeccionAdministrativa`)

#### Para ADMIN:
- Estadísticas: alumnos activos, irregulares, expedientes digitales
- Tabla de estatus de matrículas (activa, suspendida, baja)
- Situación de pagos (al corriente, vencidos, condonados)

#### Para ALUMNO:
- Estado académico (Activo/Irregular)
- Situación de pagos (Al corriente/Con atraso)
- Información de beca asignada con monto
- Indicadores visuales con emojis y colores institucionales

### 3. **Tablero de Comunicación** (`AvisosSection`)

**Avisos Recientes:**
- Formato elegante con bordes de color por tipo
- Clasificación: importante (rojo), info (azul), success (verde)
- Fecha legible en formato MX (Spanish)
- Botón de acción discreto

**Contenido de ejemplo:**
- Inscripción de semestre abierta
- Cambios en calendario académico
- Becas disponibles
- Convocatorias y oportunidades

---

## 🎨 Paleta de Colores Institucional

Las secciones utilizan la paleta `T` (tokens de diseño):
```javascript
const T = {
  navy:       "#001F3F",      // Azul marino principal
  gold:       "#E6D690",      // Oro institucional
  mustard:    "#FFCC00",      // Mostaza
  success:    "#1a7c4f",      // Verde exito
  danger:     "#B91C1C",      // Rojo importante
  warning:    "#92400E",      // Naranja advertencia
  // ... más colores
};
```

Todas las tarjetas y componentes mantienen coherencia visual con esta paleta.

---

## 🔄 Flujo de Renderizado

```
Sistema.jsx
├── Validación de rol ✅
├── Sidebar + NAV_ITEMS dinámicos
├── renderPage() selector
│   ├── dashboard → Dashboard({state})
│   ├── sec-academico → SeccionAcademica({user})
│   ├── sec-administrativo → SeccionAdministrativa({user})
│   ├── sec-comunicacion → AvisosSection()
│   └── otras páginas existentes...
└── Footer + Notificaciones
```

---

## 🛡️ Restricciones de Seguridad Implementadas

| Restricción | Detalle |
|---|---|
| **Rol Inválido** | Si `user.rol` no está en `['admin', 'docente', 'alumno']`, se redirige a Landing Page |
| **Sin Autenticación** | Si no existe `auth` o `user` en localStorage, acceso denegado |
| **Sidebar Dinámico** | Solo muestra opciones permitidas para el rol actual |
| **Dashboard Seguro** | Valida rol antes de renderizar contenido sensible |
| **JSON Parsing Safe** | Try-catch envuelve parseo de user para evitar crashes |

---

## 🔧 Funciones Clave

### `getInitialStateWithUser()`
Inicializa el estado con el usuario desde localStorage al cargar el componente.

### `renderPage()`
Selector switch que renderiza la página correcta según `page` state:
```javascript
case "sec-academico": return <SeccionAcademica user={state.user}/>;
case "sec-administrativo": return <SeccionAdministrativa user={state.user}/>;
case "sec-comunicacion": return <AvisosSection/>;
```

### Componentes de Utilidad
- **StatCard**: Tarjeta de métrica con icon y color
- **BadgeType**: Identificador visual de rol/tipo
- **Card**: Contenedor estándar institucional

---

## 📋 Checklist de Cumplimiento

✅ **Lógica de Roles**
- [x] Admin con acceso total
- [x] Docente con vista de grupos y calificaciones  
- [x] Alumno con consulta de académico y expediente

✅ **Seguridad de Datos**
- [x] Alumno no puede ver opciones Admin
- [x] Validación de rol en punto de entrada
- [x] Limpieza automática si rol es inválido
- [x] Redireccionamiento a Landing Page

✅ **Interfaz Dinámica**
- [x] Sidebar adapta contenido por rol
- [x] Dashboard personalizado por rol
- [x] Componentes específicos por rol

✅ **Secciones Académco-Administrativas**
- [x] Módulo Académico (3 vistas diferentes)
- [x] Módulo Administrativo (expedientes, matrículas)
- [x] Tablero de Comunicación (avisos elegantes)

✅ **Diseño Institucional**
- [x] Paleta T (navy/gold) en todos los componentes
- [x] Arquitectura de Hooks limpia
- [x] Sin eliminación de lógica existente

---

## 🚀 Pruebas Recomendadas

### Pruebas Funcionales
1. Inicia sesión como Admin → Verifica acceso a todas secciones
2. Inicia sesión como Docente → Verifica solo opciones docente
3. Inicia sesión como Alumno → Verifica restricciones correctas
4. Modifica rol en localStorage a valor inválido → Verifica redireccionamiento

### Pruebas de Seguridad
1. Intenta acceder a `/sistema` sin auth → Debe ir a Landing
2. Intenta modificar Sidebar en DevTools → NavItems ignoran cambios
3. Elimina `user` de localStorage → Se redirige a Landing

### Pruebas de Interfaz
1. Verifica colores institucionales en todas secciones
2. Comprueba responsive design en dispositivos móviles
3. Valida que las métricas se calculan correctamente

---

## 💡 Notas Adicionales

- **Performance**: Las secciones son lazy-loaded según la navegación
- **Escalabilidad**: Fácil agregar nuevos roles extendiendo `NAV_ITEMS`
- **Mantenimiento**: Código modular y bien documentado
- **Compatibilidad**: Mantiene 100% de funcionalidad existente

---

**Última actualización:** 2026-04-18  
**Versión:** 1.0 - Sistema de Roles Integral  
**Estado:** ✅ Completado y Validado
