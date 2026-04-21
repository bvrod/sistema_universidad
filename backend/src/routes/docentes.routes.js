// ============================================================
// src/routes/docentes.routes.js
// SIENSEM — Rutas de Docentes
// Flujo: React → Express (verifyToken) → MySQL → React
// ============================================================
const router          = require("express").Router();
const db              = require("../../db");
const { verifyToken } = require("../../middleware/auth");
const { allowRoles }  = require("../../middleware/roles");

// ── Columnas MySQL (tabla docentes + tabla usuarios unida si aplica)
// La tabla docentes tiene: id, usuario_id(nullable), nombre, email,
// clave, especialidad, horas_semanales, sueldo_mensual
// NO insertar usuario_id para evitar FK error — queda NULL hasta
// que el admin vincule el docente a una cuenta de acceso.
// ============================================================

// GET /api/docentes  — lista todos los docentes
router.get("/", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT
        id,
        nombre,
        email,
        clave,
        especialidad,
        horas_semanales   AS horas_asignadas,
        sueldo_mensual    AS sueldo
      FROM docentes
      ORDER BY nombre ASC
    `);
    return res.json(rows);
  } catch (err) {
    console.error("[docentes GET /]", err);
    return res.status(500).json({ ok: false, message: "Error al obtener docentes" });
  }
});

// GET /api/docentes/:id  — detalle de un docente
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const [[row]] = await db.execute(
      `SELECT
         id,
         nombre,
         email,
         clave,
         especialidad,
         horas_semanales AS horas_asignadas,
         sueldo_mensual  AS sueldo
       FROM docentes
       WHERE id = ?`,
      [req.params.id]
    );
    if (!row) return res.status(404).json({ ok: false, message: "Docente no encontrado" });
    return res.json(row);
  } catch (err) {
    console.error("[docentes GET /:id]", err);
    return res.status(500).json({ ok: false, message: "Error al obtener docente" });
  }
});

// ──────────────────────────────────────────────────────────
// POST /api/docentes  — crear docente (solo admin)
// Body: { nombre, email, clave, especialidad,
//         horas_semanales, sueldo_mensual }
// ──────────────────────────────────────────────────────────
router.post("/", verifyToken, allowRoles("admin"), async (req, res) => {
  const { nombre, email, clave, especialidad, horas_semanales, sueldo_mensual } = req.body;

  // Validaciones básicas
  if (!nombre?.trim())       return res.status(400).json({ ok: false, message: "El nombre es requerido" });
  if (!email?.trim())        return res.status(400).json({ ok: false, message: "El email es requerido" });
  if (!clave?.trim())        return res.status(400).json({ ok: false, message: "La clave de docente es requerida" });
  if (!especialidad?.trim()) return res.status(400).json({ ok: false, message: "La especialidad es requerida" });

  try {
    // Verificar duplicados de email o clave
    const [[dup]] = await db.execute(
      "SELECT id FROM docentes WHERE email = ? OR clave = ? LIMIT 1",
      [email.trim(), clave.trim()]
    );
    if (dup) {
      return res.status(409).json({ ok: false, message: "Ya existe un docente con ese email o clave" });
    }

    // INSERT real — usuario_id queda NULL hasta vinculación posterior
    const [result] = await db.execute(
      `INSERT INTO docentes
         (usuario_id, nombre, email, clave, especialidad, horas_semanales, sueldo_mensual)
       VALUES
         (NULL, ?, ?, ?, ?, ?, ?)`,
      [
        nombre.trim(),
        email.trim(),
        clave.trim(),
        especialidad.trim(),
        Number(horas_semanales) || 0,
        Number(sueldo_mensual)  || 0,
      ]
    );

    // Responder con el id generado por MySQL (insertId)
    return res.status(201).json({
      ok:      true,
      id:      result.insertId,
      message: "Docente registrado correctamente",
    });

  } catch (err) {
    console.error("[docentes POST /]", err);
    // Duplicado a nivel de BD (UNIQUE constraint)
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ ok: false, message: "Email o clave ya registrados" });
    }
    return res.status(500).json({ ok: false, message: "Error al registrar docente" });
  }
});

// ──────────────────────────────────────────────────────────
// PUT /api/docentes/:id  — actualizar docente (solo admin)
// Body: { nombre, email, clave, especialidad,
//         horas_semanales, sueldo_mensual }
// ──────────────────────────────────────────────────────────
router.put("/:id", verifyToken, allowRoles("admin"), async (req, res) => {
  const { id } = req.params;
  const { nombre, email, clave, especialidad, horas_semanales, sueldo_mensual } = req.body;

  if (!nombre?.trim()) return res.status(400).json({ ok: false, message: "El nombre es requerido" });
  if (!email?.trim())  return res.status(400).json({ ok: false, message: "El email es requerido" });
  if (!clave?.trim())  return res.status(400).json({ ok: false, message: "La clave es requerida" });

  try {
    // Verificar que el docente existe
    const [[existe]] = await db.execute(
      "SELECT id FROM docentes WHERE id = ?",
      [id]
    );
    if (!existe) return res.status(404).json({ ok: false, message: "Docente no encontrado" });

    // Verificar duplicados excluyendo el registro actual
    const [[dup]] = await db.execute(
      "SELECT id FROM docentes WHERE (email = ? OR clave = ?) AND id != ? LIMIT 1",
      [email.trim(), clave.trim(), id]
    );
    if (dup) {
      return res.status(409).json({ ok: false, message: "Otro docente ya tiene ese email o clave" });
    }

    // UPDATE real
    const [result] = await db.execute(
      `UPDATE docentes
       SET
         nombre          = ?,
         email           = ?,
         clave           = ?,
         especialidad    = ?,
         horas_semanales = ?,
         sueldo_mensual  = ?
       WHERE id = ?`,
      [
        nombre.trim(),
        email.trim(),
        clave.trim(),
        especialidad?.trim() || "",
        Number(horas_semanales) || 0,
        Number(sueldo_mensual)  || 0,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ ok: false, message: "Docente no encontrado para actualizar" });
    }

    return res.json({
      ok:      true,
      id:      Number(id),
      message: "Docente actualizado correctamente",
    });

  } catch (err) {
    console.error("[docentes PUT /:id]", err);
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ ok: false, message: "Email o clave ya registrados en otro docente" });
    }
    return res.status(500).json({ ok: false, message: "Error al actualizar docente" });
  }
});

// DELETE /api/docentes/:id  — baja lógica o eliminación (solo admin)
router.delete("/:id", verifyToken, allowRoles("admin"), async (req, res) => {
  try {
    const [result] = await db.execute(
      "DELETE FROM docentes WHERE id = ?",
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ ok: false, message: "Docente no encontrado" });
    }
    return res.json({ ok: true, message: "Docente eliminado" });
  } catch (err) {
    console.error("[docentes DELETE /:id]", err);
    // Si hay grupos asignados, MySQL lanzará FK constraint
    if (err.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        ok:      false,
        message: "No se puede eliminar: el docente tiene grupos asignados. Reasigna los grupos primero.",
      });
    }
    return res.status(500).json({ ok: false, message: "Error al eliminar docente" });
  }
});

module.exports = router;