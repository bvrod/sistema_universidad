# 🧪 Guía de Testing - Sistema SIENSEM

## ✅ Cómo Probar el Sistema de Roles

### Paso 1: Inicia el Servidor
```bash
cd c:\Users\brise\sistema_universidad\backend
npm start
```

### Paso 2: Inicia el Frontend
```bash
cd c:\Users\brise\sistema_universidad\escuela-normal
npm run dev
```

### Paso 3: Abre http://localhost:5173

---

## 🎯 Escenarios de Testing

### Test 1: Login como ADMIN ✅
1. Haz clic en **▼ Accesos rápidos (demo)**
2. Selecciona el botón **👨‍💼 Administrador**
3. Haz clic en **Iniciar sesión**

**Verifica:**
- ✅ Dashboard muestra 4 tarjetas (alumnos, especialidades, docentes, materias)
- ✅ Sidebar tiene 10 opciones de menú
- ✅ Puedes navegar entre: Dashboard, Sección Académica, Sección Administrativa, Comunicación
- ✅ Los colores usan paleta navy/gold
- ✅ Al logout, vuelves a Landing Page

---

### Test 2: Login como DOCENTE ✅
1. Haz clic en **▼ Accesos rápidos (demo)**
2. Selecciona el botón **🧑‍🏫 Docente**
3. Haz clic en **Iniciar sesión**

**Verifica:**
- ✅ Dashboard muestra "Panel Docente" con 3 tarjetas
- ✅ Sidebar tiene solo 4 opciones
- ✅ Puede ver "Mis Cursos" y "Mis Grupos"
- ✅ NO tiene acceso a "Alumnos" ni "Carreras"
- ✅ Badge muestra "docente" bajo el nombre

---

### Test 3: Login como ALUMNO ✅
1. Haz clic en **▼ Accesos rápidos (demo)**
2. Selecciona el botón **🎓 Alumno**
3. Haz clic en **Iniciar sesión**

**Verifica:**
- ✅ Dashboard muestra "Mi Panel" con estado académico
- ✅ Sidebar tiene solo 5 opciones
- ✅ Puede ver sus materias, avisos, kardex
- ✅ NO tiene acceso a "Gestión de Alumnos"
- ✅ Muestra información personal (nombre, semestre)

---

## 🔒 Pruebas de Seguridad

### Test 4: Rol Inválido
1. Abre **Developer Tools** (F12)
2. Ve a **Storage → localStorage**
3. Modifica: `user` → cambia `"rol":"admin"` a `"rol":"superuser"`
4. Recarga la página

**Debe ocurrir:**
- ❌ Dashboard rechaza acceso
- ❌ Redirige a Landing Page
- ❌ localStorage se limpia

---

### Test 5: Sin Autenticación
1. Abre **Developer Tools** (F12)
2. Ve a **Storage → localStorage**
3. Elimina `auth` y `user`
4. Intenta acceder a `/sistema`

**Debe ocurrir:**
- ❌ Acceso denegado
- ❌ Redirige a `/` (Landing Page)

---

### Test 6: JSON Corrupto
1. Abre **Developer Tools** (F12) 
2. Storage → localStorage
3. Modifica `user` a: `{"invalido":"json"`
4. Recarga la página

**Debe ocurrir:**
- ✅ Try-catch captura el error
- ✅ Consola muestra error pero no crashea
- ✅ Limpia localStorage
- ✅ Redirige a Landing Page

---

## 🎨 Pruebas de Interfaz

### Test 7: Verificar Colores Institucionales
Navega por cada sección y verifica:

- 🟦 Barras laterales = Azul Marino (#001F3F)
- 🟨 Acentos = Oro (#E6D690)
- Botones importantes = Mostaza (#FFCC00)
- Estados success = Verde (#1a7c4f)

**Archivo de constantes:**
```javascript
const T = {
  navy: "#001F3F",
  gold: "#E6D690",
  mustard: "#FFCC00",
  // ... más colores
};
```

---

### Test 8: Responsive Design
1. Redimensiona la ventana a 1024px ancho
2. Verifica que Sidebar sigue visible
3. Verifica que tarjetas se reajustan
4. Abre en dispositivo móvil (por si tienes)

---

## 📊 Pruebas de Funcionalidad

### Test 9: Dashboard Admin
**Verifica cálculos:**
- Alumnos activos = filtrados por `estatus==="activo"`
- Total de materias = sumatoria de todas en `MATERIAS_POR_CARRERA`
- Distribución por especialidad = gráfico con %

**Navegación:**
- Click en "Sección Académica" → carga área de programas
- Click en "Sección Administrativa" → carga área de matrículas
- Click en "Comunicación" → muestra avisos

---

### Test 10: Sidebar Dinámico
**Verifica genérico:**
- Menú cambia según rol
- Items hacen click sin errores
- Página activa se resalta (fondo mostaza)
- Botón "Cerrar sesión" funciona

---

## 🐛 Si Encuentras Problemas

| Problema | Solución |
|----------|----------|
| Menú en blanco | Recarga con Ctrl+F5 |
| Colores raros | Limpia caché: Ctrl+Shift+Delete |
| Datos null | Verifica console.log (F12) |
| No renderiza texto | Revisa typos en `NAV_ITEMS` |
| Redirect infinito | Verifica localStorage no corrupto |

---

## 📋 Checklist Final

```markdown
✅ Rol Admin funciona con acceso completo
✅ Rol Docente muestra solo opciones docente
✅ Rol Alumno restricciones correctas
✅ Validación de rol rechaza inválidos
✅ Sidebar dinámico según rol
✅ Dashboard personalizado para cada rol
✅ 3 nuevas secciones cargan sin err ores
✅ Paleta institucional en todo  
✅ Sin Breaking Changes en código existente
✅ Sin errores en consola (F12)
```

---

## 🚀 Próximos Pasos Opcionales

Si todo funciona bien, puedes:
1. Conectar a base de datos real en lugar de MOCK
2. Agregar más avisos dinámicos en AvisosSection
3. Crear PDF de expedientes en SeccionAdministrativa
4. Agregar notificaciones en tiempo real
5. Implementar roles adicionales (coordinador, jefe académico, etc)

---

## 📞 Notas Finales

- Las credenciales de test están en `USUARIOS_MOCK` del archivo
- Los datos son mock (no se guardan en BD real aún)
- Las secciones usan datos de `state` que está inicializado
- La validación de seguridad funciona en cliente (agregar en servidor después)

**¡A probar! 🎉**
