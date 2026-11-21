import { useState, useContext, createContext, useReducer, useCallback, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  AlertTriangle, Award, Banknote, BookOpen, Building2, CalendarDays,
  ChartColumn, Check, CheckCircle2, ClipboardList, Clock3, CreditCard,
  Dna, FileText, FlaskConical, Globe2, GraduationCap, Languages,
  LayoutDashboard, Mail, Megaphone, Pencil, Phone, Pin, Save, Search,
  ShieldCheck, UserRound, Users, Wallet, Menu, X,
} from "lucide-react";

// ============================================================
// PALETA INSTITUCIONAL
// ============================================================
const T = {
  navy:       "#001F3F",
  navyMd:     "#002a55",
  navyLt:     "#003875",
  gold:       "#E6D690",
  goldLt:     "#f5edbc",
  goldDk:     "#c8ba70",
  mustard:    "#FFCC00",
  mustardDk:  "#e6b800",
  white:      "#FFFFFF",
  gray50:     "#F8F9FA",
  gray100:    "#EFF1F5",
  gray200:    "#D8DCE5",
  gray400:    "#8B96A8",
  gray600:    "#4A5568",
  text:       "#0D1B2A",
  textSub:    "#3D5166",
  textMuted:  "#7A8FA6",
  success:    "#1a7c4f",
  successBg:  "#e8f7f0",
  successBd:  "#34d399",
  danger:     "#B91C1C",
  dangerBg:   "#FEF2F2",
  dangerBd:   "#FCA5A5",
  warning:    "#92400E",
  warningBg:  "#FFFBEB",
  warningBd:  "#FCD34D",
};

const C = {
  primary:    T.navy,
  primaryDk:  T.navyMd,
  primaryLt:  T.navyLt,
  secondary:  T.navy,
  accent:     T.mustard,
  accentDk:   T.mustardDk,
  white:      T.white,
  bg:         T.gray50,
  surface:    T.white,
  surfaceAlt: T.gray100,
  border:     T.gray200,
  textMain:   T.text,
  textSub:    T.textSub,
  textMuted:  T.textMuted,
  success:    T.success,
  successBg:  T.successBg,
  successBd:  T.successBd,
  danger:     T.danger,
  dangerBg:   T.dangerBg,
  dangerBd:   T.dangerBd,
  warning:    T.warning,
  warningBg:  T.warningBg,
  warningBd:  T.warningBd,
};

const ICONS = {
  alert: AlertTriangle,
  award: Award,
  banknote: Banknote,
  book: BookOpen,
  building: Building2,
  calendar: CalendarDays,
  chart: ChartColumn,
  check: Check,
  checkCircle: CheckCircle2,
  clipboard: ClipboardList,
  clock: Clock3,
  creditCard: CreditCard,
  dna: Dna,
  file: FileText,
  flask: FlaskConical,
  globe: Globe2,
  graduation: GraduationCap,
  languages: Languages,
  dashboard: LayoutDashboard,
  mail: Mail,
  megaphone: Megaphone,
  pencil: Pencil,
  phone: Phone,
  pin: Pin,
  save: Save,
  search: Search,
  shield: ShieldCheck,
  teacher: UserRound,
  users: Users,
  wallet: Wallet,
};

function AppIcon({ name, size = 18, ...props }) {
  const IconComponent = ICONS[name] || FileText;
  return <IconComponent size={size} aria-hidden="true" {...props} />;
}

function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

// ============================================================
// DATOS MOCK (autónomos, sin servidor)
// ============================================================
const CARRERAS = [
  { id:1, nombre:"Lic. en Educación Secundaria", especialidad:"Matemáticas", plan:"2022", semestres:8 },
  { id:2, nombre:"Lic. en Educación Secundaria", especialidad:"Español",     plan:"2022", semestres:8 },
  { id:3, nombre:"Lic. en Educación Secundaria", especialidad:"Historia",    plan:"2022", semestres:8 },
  { id:4, nombre:"Lic. en Educación Secundaria", especialidad:"Biología",    plan:"2022", semestres:8 },
  { id:5, nombre:"Lic. en Educación Secundaria", especialidad:"Inglés",      plan:"2022", semestres:8 },
];

const MATERIAS_MAP = {
  1: {
    1:[{id:1,nombre:"Bases filosóficas del sistema educativo mexicano",horas:4,creditos:7,tipo:"comun"},
       {id:2,nombre:"Estrategias para el estudio y la comunicación I",horas:4,creditos:7,tipo:"comun"},
       {id:3,nombre:"Introducción a la enseñanza de las matemáticas",horas:4,creditos:7,tipo:"especialidad"},
       {id:4,nombre:"Desarrollo de los adolescentes I",horas:4,creditos:7,tipo:"comun"},
       {id:5,nombre:"Escuela y contexto social",horas:4,creditos:7,tipo:"comun"}],
    2:[{id:6,nombre:"La educación en el desarrollo histórico de México I",horas:4,creditos:7,tipo:"comun"},
       {id:7,nombre:"Los números y sus relaciones",horas:6,creditos:10.5,tipo:"especialidad"},
       {id:8,nombre:"Desarrollo de los adolescentes II",horas:4,creditos:7,tipo:"comun"},
       {id:9,nombre:"Observación del proceso escolar",horas:6,creditos:10.5,tipo:"practica"}],
    3:[{id:10,nombre:"La educación en el desarrollo histórico de México II",horas:4,creditos:7,tipo:"comun"},
       {id:11,nombre:"Pensamiento algebraico",horas:6,creditos:10.5,tipo:"especialidad"},
       {id:12,nombre:"Desarrollo de los adolescentes III",horas:4,creditos:7,tipo:"comun"},
       {id:13,nombre:"Observación y práctica docente I",horas:6,creditos:10.5,tipo:"practica"}],
    4:[{id:14,nombre:"Seminario de historia de la pedagogía I",horas:4,creditos:7,tipo:"comun"},
       {id:15,nombre:"Figuras y cuerpos geométricos",horas:6,creditos:10.5,tipo:"especialidad"},
       {id:16,nombre:"Desarrollo de los adolescentes IV",horas:4,creditos:7,tipo:"comun"},
       {id:17,nombre:"Observación y práctica docente II",horas:6,creditos:10.5,tipo:"practica"}],
    5:[{id:18,nombre:"Seminario de historia de la pedagogía II",horas:4,creditos:7,tipo:"comun"},
       {id:19,nombre:"Medición y cálculo geométrico",horas:6,creditos:10.5,tipo:"especialidad"},
       {id:20,nombre:"Atención a adolescentes en situaciones de riesgo",horas:4,creditos:7,tipo:"comun"},
       {id:21,nombre:"Observación y práctica docente III",horas:6,creditos:10.5,tipo:"practica"}],
    6:[{id:22,nombre:"Tecnología y didáctica de las matemáticas",horas:6,creditos:10.5,tipo:"especialidad"},
       {id:23,nombre:"Procesos cognitivos y cambio conceptual",horas:4,creditos:7,tipo:"especialidad"},
       {id:24,nombre:"Observación y práctica docente IV",horas:6,creditos:10.5,tipo:"practica"}],
    7:[{id:25,nombre:"Taller de diseño de propuestas didácticas I",horas:6,creditos:10.5,tipo:"practica"},
       {id:26,nombre:"Trabajo docente I",horas:16,creditos:28,tipo:"practica"}],
    8:[{id:27,nombre:"Taller de diseño de propuestas didácticas II",horas:6,creditos:10.5,tipo:"practica"},
       {id:28,nombre:"Trabajo docente II",horas:16,creditos:28,tipo:"practica"}],
  },
  2:{
    1:[{id:101,nombre:"Bases filosóficas del sistema educativo mexicano",horas:4,creditos:7,tipo:"comun"},
       {id:102,nombre:"Estrategias para el estudio y la comunicación I",horas:4,creditos:7,tipo:"comun"},
       {id:103,nombre:"Introducción a la enseñanza de Español",horas:4,creditos:7,tipo:"especialidad"},
       {id:104,nombre:"Desarrollo de los adolescentes I",horas:4,creditos:7,tipo:"comun"},
       {id:105,nombre:"Escuela y contexto social",horas:4,creditos:7,tipo:"comun"}],
    2:[{id:106,nombre:"La educación en el desarrollo histórico de México I",horas:4,creditos:7,tipo:"comun"},
       {id:107,nombre:"Análisis de textos",horas:6,creditos:10.5,tipo:"especialidad"},
       {id:108,nombre:"Desarrollo de los adolescentes II",horas:4,creditos:7,tipo:"comun"},
       {id:109,nombre:"Observación del proceso escolar",horas:6,creditos:10.5,tipo:"practica"}],
    3:[{id:110,nombre:"La educación en el desarrollo histórico de México II",horas:4,creditos:7,tipo:"comun"},
       {id:111,nombre:"Estrategias didácticas para comprensión y producción de textos",horas:6,creditos:10.5,tipo:"especialidad"},
       {id:112,nombre:"Desarrollo de los adolescentes III",horas:4,creditos:7,tipo:"comun"},
       {id:113,nombre:"Observación y práctica docente I",horas:6,creditos:10.5,tipo:"practica"}],
    4:[{id:114,nombre:"Seminario de historia de la pedagogía I",horas:4,creditos:7,tipo:"comun"},
       {id:115,nombre:"Análisis de textos expositivos",horas:6,creditos:10.5,tipo:"especialidad"},
       {id:116,nombre:"Desarrollo de los adolescentes IV",horas:4,creditos:7,tipo:"comun"},
       {id:117,nombre:"Observación y práctica docente II",horas:6,creditos:10.5,tipo:"practica"}],
    5:[{id:118,nombre:"Seminario de historia de la pedagogía II",horas:4,creditos:7,tipo:"comun"},
       {id:119,nombre:"Análisis de textos narrativos y poéticos",horas:6,creditos:10.5,tipo:"especialidad"},
       {id:120,nombre:"Atención a adolescentes en situaciones de riesgo",horas:4,creditos:7,tipo:"comun"},
       {id:121,nombre:"Observación y práctica docente III",horas:6,creditos:10.5,tipo:"practica"}],
    6:[{id:122,nombre:"Variación lingüística",horas:4,creditos:7,tipo:"especialidad"},
       {id:123,nombre:"Análisis de textos argumentativos",horas:6,creditos:10.5,tipo:"especialidad"},
       {id:124,nombre:"Observación y práctica docente IV",horas:6,creditos:10.5,tipo:"practica"}],
    7:[{id:125,nombre:"Taller de diseño de propuestas didácticas I",horas:6,creditos:10.5,tipo:"practica"},
       {id:126,nombre:"Trabajo docente I",horas:16,creditos:28,tipo:"practica"}],
    8:[{id:127,nombre:"Taller de diseño de propuestas didácticas II",horas:6,creditos:10.5,tipo:"practica"},
       {id:128,nombre:"Trabajo docente II",horas:16,creditos:28,tipo:"practica"}],
  },
};

for (let cid of [3,4,5]) {
  const esp = {
    3:["Introducción a la enseñanza de la Historia","Historia universal I","Historia universal II","Historia de México I","Historia de México II","Historia de México III"],
    4:["Introducción a la enseñanza de la Biología","La ciencia de la vida","Procesos vitales","Biología I: microorganismos","Biología II: plantas","Biología III: animales"],
    5:["Introducción a la enseñanza de Lengua Extranjera","Inglés I","Inglés II","Inglés III","Inglés IV","Evolución histórica de la lengua inglesa"],
  }[cid];
  MATERIAS_MAP[cid] = {};
  for (let s=1;s<=8;s++) {
    const b=(cid*100)+(s*10);
    MATERIAS_MAP[cid][s] = s<=6 ? [
      {id:b+1,nombre:"Bases filosóficas del sistema educativo mexicano",horas:4,creditos:7,tipo:"comun"},
      {id:b+2,nombre:esp[s-1],horas:6,creditos:10.5,tipo:"especialidad"},
      {id:b+3,nombre:`Desarrollo de los adolescentes ${["I","II","III","IV","(Riesgo)","(Contexto)"][s-1]}`,horas:4,creditos:7,tipo:"comun"},
      {id:b+4,nombre:s===1?"Escuela y contexto social":`Observación y práctica docente ${["","I","II","III","IV"][s]||"IV"}`,horas:s===1?4:6,creditos:s===1?7:10.5,tipo:s===1?"comun":"practica"},
    ] : [
      {id:b+1,nombre:`Taller de diseño de propuestas didácticas ${s===7?"I":"II"}`,horas:6,creditos:10.5,tipo:"practica"},
      {id:b+2,nombre:`Trabajo docente ${s===7?"I":"II"}`,horas:16,creditos:28,tipo:"practica"},
    ];
  }
}

const USUARIOS_MOCK = [
  {id:1,nombre:"Alejandro Morales Vega",   email:"admin@ensem.edu.mx",      password:"admin123",   rol:"admin"},
  {id:2,nombre:"Carmen López Sandoval",    email:"clopez@ensem.edu.mx",     password:"docente123", rol:"docente", docente_id:1},
  {id:3,nombre:"Luis Hernández García",    email:"lhernandez@ensem.edu.mx", password:"alumno123",  rol:"alumno",  carrera_id:1, semestre:3, matricula:"2022-001"},
];

const ALUMNOS_MOCK = [
  {id:1,nombre:"Luis Hernández García",  matricula:"2022-001",carrera_id:1,semestre:3,estatus:"activo",email:"lhernandez@ensem.edu.mx",pagos_al_dia:true,  beca:50000},
  {id:2,nombre:"Ana Martínez Pérez",     matricula:"2022-002",carrera_id:1,semestre:3,estatus:"activo",email:"amartinez@ensem.edu.mx",pagos_al_dia:true,  beca:0},
  {id:3,nombre:"Carlos Ramos Torres",    matricula:"2022-003",carrera_id:2,semestre:2,estatus:"activo",email:"cramos@ensem.edu.mx",   pagos_al_dia:false, beca:0},
  {id:4,nombre:"Sofía Jiménez Ruiz",     matricula:"2022-004",carrera_id:3,semestre:5,estatus:"activo",email:"sjimenez@ensem.edu.mx", pagos_al_dia:true,  beca:30000},
  {id:5,nombre:"Miguel Ángel Vargas",    matricula:"2022-005",carrera_id:4,semestre:1,estatus:"activo",email:"mvargas@ensem.edu.mx",  pagos_al_dia:true,  beca:0},
  {id:6,nombre:"Valeria Castro Méndez",  matricula:"2021-001",carrera_id:5,semestre:6,estatus:"activo",email:"vcastro@ensem.edu.mx",  pagos_al_dia:true,  beca:20000},
  {id:7,nombre:"Roberto Salinas Cruz",   matricula:"2023-001",carrera_id:1,semestre:1,estatus:"activo",email:"rsalinas@ensem.edu.mx", pagos_al_dia:false, beca:0},
];

const DOCENTES_MOCK = [
  {id:1,nombre:"Mtra. Carmen López Sandoval",  clave:"DOC-001",especialidad:"Matemáticas",email:"clopez@ensem.edu.mx",  horas_asignadas:18,sueldo:18500},
  {id:2,nombre:"Dr. Fernando Ruiz Castro",      clave:"DOC-002",especialidad:"Español",    email:"fruiz@ensem.edu.mx",   horas_asignadas:16,sueldo:22000},
  {id:3,nombre:"Mtra. Patricia Soto Nava",      clave:"DOC-003",especialidad:"Historia",   email:"psoto@ensem.edu.mx",   horas_asignadas:14,sueldo:17000},
  {id:4,nombre:"Dr. Héctor Morales Ríos",       clave:"DOC-004",especialidad:"Biología",   email:"hmorales@ensem.edu.mx",horas_asignadas:20,sueldo:23500},
  {id:5,nombre:"Mtra. Sandra Flores Vega",      clave:"DOC-005",especialidad:"Inglés",     email:"sflores@ensem.edu.mx", horas_asignadas:12,sueldo:16000},
];

const GRUPOS_MOCK = [
  {id:1,clave:"MAT-3A",carrera_id:1,semestre:3,docente_id:1,periodo:"2025-1",cupo:35},
  {id:2,clave:"MAT-3B",carrera_id:1,semestre:3,docente_id:1,periodo:"2025-1",cupo:35},
  {id:3,clave:"ESP-2A",carrera_id:2,semestre:2,docente_id:2,periodo:"2025-1",cupo:30},
  {id:4,clave:"HIS-5A",carrera_id:3,semestre:5,docente_id:3,periodo:"2025-1",cupo:28},
];

const ALUMNOS_POR_GRUPO = {
  1:[{id:1,nombre:"Luis Hernández García",matricula:"2022-001"},{id:2,nombre:"Ana Martínez Pérez",matricula:"2022-002"},{id:7,nombre:"Roberto Salinas Cruz",matricula:"2023-001"}],
  2:[{id:1,nombre:"Luis Hernández García",matricula:"2022-001"},{id:2,nombre:"Ana Martínez Pérez",matricula:"2022-002"}],
  3:[{id:3,nombre:"Carlos Ramos Torres",matricula:"2022-003"}],
  4:[{id:4,nombre:"Sofía Jiménez Ruiz",matricula:"2022-004"}],
};

const KARDEX_MOCK = [
  {semestre:1,materia:"Bases filosóficas del sistema educativo mexicano",creditos:7, p1:9,  p2:8.5,p3:9,  final:8.85,resultado:"ACREDITADA",tipo:"comun"},
  {semestre:1,materia:"Estrategias para el estudio y la comunicación I", creditos:7, p1:8,  p2:9,  p3:8.5,final:8.55,resultado:"ACREDITADA",tipo:"comun"},
  {semestre:1,materia:"Introducción a la enseñanza de las matemáticas",  creditos:7, p1:10, p2:9.5,p3:9,  final:9.45,resultado:"ACREDITADA",tipo:"especialidad"},
  {semestre:1,materia:"Desarrollo de los adolescentes I",                 creditos:7, p1:8.5,p2:8,  p3:9,  final:8.55,resultado:"ACREDITADA",tipo:"comun"},
  {semestre:1,materia:"Escuela y contexto social",                        creditos:7, p1:7,  p2:8,  p3:8.5,final:7.95,resultado:"ACREDITADA",tipo:"comun"},
  {semestre:2,materia:"La educación en el desarrollo histórico de México I",creditos:7,p1:8, p2:7.5,p3:8,  final:7.85,resultado:"ACREDITADA",tipo:"comun"},
  {semestre:2,materia:"Los números y sus relaciones",                     creditos:10.5,p1:9.5,p2:10,p3:9.5,final:9.70,resultado:"ACREDITADA",tipo:"especialidad"},
  {semestre:2,materia:"Desarrollo de los adolescentes II",                creditos:7, p1:8,  p2:8.5,p3:9,  final:8.55,resultado:"ACREDITADA",tipo:"comun"},
  {semestre:2,materia:"Observación del proceso escolar",                  creditos:10.5,p1:9,p2:8.5,p3:9, final:8.85,resultado:"ACREDITADA",tipo:"practica"},
  {semestre:3,materia:"La educación en el desarrollo histórico de México II",creditos:7,p1:8.5,p2:null,p3:null,final:null,resultado:"EN CURSO",tipo:"comun"},
  {semestre:3,materia:"Pensamiento algebraico",                           creditos:10.5,p1:9,p2:null,p3:null,final:null,resultado:"EN CURSO",tipo:"especialidad"},
  {semestre:3,materia:"Desarrollo de los adolescentes III",               creditos:7, p1:7.5,p2:null,p3:null,final:null,resultado:"EN CURSO",tipo:"comun"},
  {semestre:3,materia:"Observación y práctica docente I",                 creditos:10.5,p1:8,p2:null,p3:null,final:null,resultado:"EN CURSO",tipo:"practica"},
];

const HORARIO_MOCK = [
  {dia:"Lunes",    hora:"08:00–10:00",materia:"Pensamiento algebraico",          aula:"A-12",tipo:"especialidad"},
  {dia:"Lunes",    hora:"10:00–12:00",materia:"Desarrollo de los adolescentes III",aula:"B-04",tipo:"comun"},
  {dia:"Martes",   hora:"08:00–10:00",materia:"Observación y práctica docente I", aula:"Secundaria Anexa",tipo:"practica"},
  {dia:"Miércoles",hora:"08:00–10:00",materia:"La educación histórica de México II",aula:"A-12",tipo:"comun"},
  {dia:"Miércoles",hora:"10:00–12:00",materia:"Pensamiento algebraico",          aula:"A-12",tipo:"especialidad"},
  {dia:"Jueves",   hora:"08:00–10:00",materia:"Observación y práctica docente I", aula:"Secundaria Anexa",tipo:"practica"},
  {dia:"Viernes",  hora:"08:00–10:00",materia:"Desarrollo de los adolescentes III",aula:"B-04",tipo:"comun"},
];

const AVISOS_MOCK = [
  {id:1,titulo:"Inscripción de semestre abierta",tipo:"danger",  fecha:"2025-04-15",contenido:"La reinscripción para el periodo 2025-1 está abierta. Plazo hasta el 30 de abril de 2025.",icon:"pin"},
  {id:2,titulo:"Actualización del calendario académico",tipo:"navy",fecha:"2025-04-12",contenido:"Se han reprogramado las fechas de evaluación extraordinaria. Revisa el calendario en la página de Control Escolar.",icon:"clipboard"},
  {id:3,titulo:"Convocatoria de becas disponible",tipo:"success",fecha:"2025-04-10",contenido:"Abierta la convocatoria para becas de estímulo académico 2025-1. Requisito: promedio mínimo 8.5.",icon:"graduation"},
  {id:4,titulo:"Jornada de Práctica Docente — Recordatorio",tipo:"warning",fecha:"2025-04-08",contenido:"Recordar entregar el plan de clase sellado antes del 20 de abril. Dirigirse a la oficina de Prácticas.",icon:"book"},
];

const GRAFICA_INSCRIPCIONES = [
  {mes:"Ago",alumnos:120},{mes:"Sep",alumnos:115},{mes:"Oct",alumnos:118},
  {mes:"Nov",alumnos:114},{mes:"Dic",alumnos:110},{mes:"Ene",alumnos:122},
  {mes:"Feb",alumnos:125},{mes:"Mar",alumnos:123},{mes:"Abr",alumnos:121},
];

const GRAFICA_CALIFICACIONES = [
  {rango:"6-7",cantidad:12},{rango:"7-8",cantidad:28},{rango:"8-9",cantidad:35},{rango:"9-10",cantidad:18},
];

const GRAFICA_ESPECIALIDADES = CARRERAS.map(c=>({
  name: c.especialidad,
  value: ALUMNOS_MOCK.filter(a=>a.carrera_id===c.id).length,
}));

const PALETTE_CHART = [T.navy,"#1B5495","#2468b5","#0d3b73","#00509d"];

// ============================================================
// CONTEXTO GLOBAL
// ============================================================
const AppContext = createContext(null);

const baseState = {
  user:null, alumnos:ALUMNOS_MOCK, docentes:DOCENTES_MOCK,
  grupos:GRUPOS_MOCK, inscripciones:[], notification:null,
};

function getInitState() {
  try {
    const u = localStorage.getItem("user");
    if (u) return { ...baseState, user: JSON.parse(u) };
  } catch(_) {}
  return baseState;
}

function reducer(s, a) {
  switch(a.type) {
    case "LOGIN":            return {...s, user:a.p};
    case "LOGOUT":           return {...s, user:null};
    case "ADD_ALUMNO":       return {...s, alumnos:[...s.alumnos, a.p]};
    case "UPD_ALUMNO":       return {...s, alumnos:s.alumnos.map(x=>x.id===a.p.id?a.p:x)};
    case "ADD_DOCENTE":      return {...s, docentes:[...s.docentes, a.p]};
    case "UPD_DOCENTE":      return {...s, docentes:s.docentes.map(x=>x.id===a.p.id?a.p:x)};
    case "ADD_GRUPO":        return {...s, grupos:[...s.grupos, a.p]};
    case "SET_DOCENTES":     return {...s, docentes: Array.isArray(a.p) ? a.p : s.docentes};
    case "NOTIFY":           return {...s, notification:a.p};
    case "CLEAR_NOTIFY":     return {...s, notification:null};
    default:                 return s;
  }
}

// ============================================================
// ESTILOS GLOBALES
// ============================================================
const GLOBAL_CSS = `
  @keyframes fadeIn  {from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
  @keyframes slideUp {from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
  @keyframes spin    {to{transform:rotate(360deg)}}
  @keyframes pop     {0%{opacity:0;transform:scale(0.92) translateY(-16px)}60%{transform:scale(1.02)}100%{opacity:1;transform:scale(1) translateY(0)}}
  @keyframes bar     {from{width:0}to{width:100%}}
  *{box-sizing:border-box;} body{margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;text-align:left;}
  h1,h2,h3{letter-spacing:normal;}
  button:disabled{cursor:not-allowed;}
  input:focus,select:focus{outline:none!important;} button{font-family:inherit;}
`;

// ============================================================
// COMPONENTES BASE
// ============================================================
const AppCtx = AppContext;

function useToast() {
  const { dispatch } = useContext(AppCtx);
  return useCallback((text, type="success") => {
    dispatch({ type:"NOTIFY", p:{ text, type } });
    setTimeout(() => dispatch({ type:"CLEAR_NOTIFY" }), 3500);
  }, [dispatch]);
}

function Toast({ msg, onClose }) {
  if (!msg) return null;
  const isErr = msg.type === "error";
  return (
    <div style={{
      position:"fixed", bottom:24, right:24, zIndex:9999,
      background: isErr ? C.dangerBg : C.successBg,
      border:`1.5px solid ${isErr?C.danger:C.success}`,
      borderLeft:`4px solid ${isErr?C.danger:C.success}`,
      borderRadius:10, padding:"14px 20px",
      display:"flex", alignItems:"center", gap:12,
      minWidth:300, boxShadow:"0 4px 20px rgba(0,0,0,0.12)",
      animation:"slideUp 0.25s ease",
    }}>
      <AppIcon name={isErr?"alert":"checkCircle"} size={16} color={isErr?C.danger:C.success}/>
      <span style={{flex:1,fontSize:14,color:C.textMain,fontWeight:500}}>{msg.text}</span>
      <button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",color:C.textMuted,fontSize:18}}>×</button>
    </div>
  );
}

function Badge({ tipo }) {
  const m = {
    comun:          [C.primary, "#e8edf5","Común"],
    especialidad:   ["#6b2d8b","#f5eafd","Especialidad"],
    practica:       [C.success, C.successBg,"Práctica"],
    activo:         [C.success, C.successBg,"Activo"],
    presente:       [C.success, C.successBg,"Presente"],
    falta:          [C.danger, C.dangerBg,"Falta"],
    justificada:    [C.warning, C.warningBg,"Justificada"],
    retardo:        ["#1d4ed8","#eff6ff","Retardo"],
    "ACREDITADA":   [C.success, C.successBg,"Acreditada"],
    "EN CURSO":     [C.warning, C.warningBg,"En curso"],
    "NO ACREDITADA":[C.danger,  C.dangerBg, "No acreditada"],
    no_acreditada:  [C.danger,  C.dangerBg, "No acreditada"],
    admin:          [C.primary,"#e8edf5","Administrador"],
    docente:        ["#1B5495","#ebf3ff","Docente"],
    alumno:         [C.success, C.successBg,"Alumno"],
  };
  const [color,bg,label] = m[tipo] || [C.textMuted, C.surfaceAlt, tipo];
  return (
    <span style={{
      display:"inline-flex",alignItems:"center",padding:"3px 10px",
      borderRadius:20,fontSize:12,fontWeight:600,background:bg,color,
      border:`1px solid ${color}22`,whiteSpace:"nowrap",
    }}>{label}</span>
  );
}

function Card({ children, style={} }) {
  return (
    <div style={{
      background:C.surface, borderRadius:10,
      boxShadow:"0 1px 3px rgba(0,0,0,0.06),0 1px 2px rgba(0,0,0,0.04)",
      border:`1px solid ${C.border}`, ...style,
    }}>{children}</div>
  );
}

function StatCard({ label, value, icon, color, sub }) {
  return (
    <Card style={{padding:"20px 24px",borderTop:`3px solid ${color}`}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div>
          <p style={{margin:"0 0 4px",fontSize:12,fontWeight:700,color:C.textMuted,textTransform:"uppercase",letterSpacing:"0.06em"}}>{label}</p>
          <p style={{margin:0,fontSize:28,fontWeight:800,color:C.textMain}}>{value}</p>
          {sub && <p style={{margin:"4px 0 0",fontSize:12,color:C.textMuted}}>{sub}</p>}
        </div>
        <div style={{width:44,height:44,borderRadius:10,background:color+"18",display:"flex",alignItems:"center",justifyContent:"center",color}}><AppIcon name={icon} size={22}/></div>
      </div>
    </Card>
  );
}

function SectionHeader({ title, subtitle, action }) {
  return (
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24,gap:12,flexWrap:"wrap"}}>
      <div>
        <h1 style={{margin:"0 0 4px",fontSize:22,fontWeight:800,color:C.textMain}}>{title}</h1>
        {subtitle && <p style={{margin:0,fontSize:14,color:C.textMuted}}>{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

function Inp({ label, value, onChange, type="text", placeholder, required, error }) {
  const [foc,setFoc] = useState(false);
  return (
    <div>
      {label && <label style={{display:"block",fontSize:12,fontWeight:700,color:C.textSub,textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:5}}>
        {label}{required && <span style={{color:C.danger}}> *</span>}
      </label>}
      <input type={type} value={value} onChange={onChange} placeholder={placeholder}
        onFocus={()=>setFoc(true)} onBlur={()=>setFoc(false)}
        style={{width:"100%",boxSizing:"border-box",padding:"10px 14px",borderRadius:7,fontSize:14,
          border:`1.5px solid ${error?C.danger:foc?C.primary:C.border}`,
          background:C.surface,color:C.textMain,transition:"border-color 0.15s",fontFamily:"inherit"}}/>
      {error && <p style={{margin:"4px 0 0",fontSize:12,color:C.danger}}>{error}</p>}
    </div>
  );
}

function Sel({ label, value, onChange, options, required }) {
  return (
    <div>
      {label && <label style={{display:"block",fontSize:12,fontWeight:700,color:C.textSub,textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:5}}>
        {label}{required && <span style={{color:C.danger}}> *</span>}
      </label>}
      <select value={value} onChange={onChange}
        style={{width:"100%",boxSizing:"border-box",padding:"10px 14px",borderRadius:7,fontSize:14,
          border:`1.5px solid ${C.border}`,background:C.surface,color:C.textMain,fontFamily:"inherit",cursor:"pointer"}}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function Btn({ children, variant="accent", size="md", onClick, disabled, fullWidth, icon }) {
  const [hov,setHov] = useState(false);
  const sz = {sm:{padding:"6px 14px",fontSize:13},md:{padding:"9px 18px",fontSize:14},lg:{padding:"12px 24px",fontSize:15}};
  const vr = {
    accent:    {background:hov?C.accentDk:C.accent,color:C.textMain},
    primary:   {background:hov?C.primaryDk:C.primary,color:C.white},
    outline:   {background:"transparent",color:C.primary,border:`1.5px solid ${C.primary}`},
    danger:    {background:hov?"#991b1b":C.danger,color:C.white},
    ghost:     {background:hov?C.surfaceAlt:"transparent",color:C.textSub,border:`1px solid ${C.border}`},
    success:   {background:hov?"#155e3b":C.success,color:C.white},
  };
  return (
    <button disabled={disabled} onClick={onClick}
      onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:6,
        border:"none",borderRadius:7,cursor:disabled?"not-allowed":"pointer",
        fontWeight:600,transition:"all 0.15s",
        whiteSpace:"nowrap",width:fullWidth?"100%":"auto",...sz[size],
        ...(disabled?{background:"#e2e8f0",color:"#334155",opacity:1}:vr[variant])}}>
      {icon && (icon === "+" ? <span aria-hidden="true">{icon}</span> : <AppIcon name={icon} size={15}/>)}
      {children}
    </button>
  );
}

function Modal({ title, open, onClose, children, width=540 }) {
  if (!open) return null;
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,15,31,0.55)",backdropFilter:"blur(3px)",
      display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:16}}
      onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{background:C.surface,borderRadius:12,width,maxWidth:"95vw",maxHeight:"90vh",
        display:"flex",flexDirection:"column",boxShadow:"0 24px 64px rgba(0,0,0,0.3)",animation:"fadeIn 0.2s ease"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",
          padding:"16px 24px",background:C.primary,borderRadius:"12px 12px 0 0"}}>
          <h3 style={{margin:0,fontSize:16,fontWeight:700,color:C.white}}>{title}</h3>
          <button onClick={onClose} style={{background:"rgba(255,255,255,0.15)",border:"none",color:C.white,
            width:28,height:28,borderRadius:"50%",cursor:"pointer",fontSize:16,
            display:"flex",alignItems:"center",justifyContent:"center"}}>×</button>
        </div>
        <div style={{padding:24,overflowY:"auto",flex:1}}>{children}</div>
      </div>
    </div>
  );
}

function ModalFooter({ onCancel, onConfirm, confirmLabel="Guardar", loading=false }) {
  return (
    <div style={{display:"flex",gap:8,justifyContent:"flex-end",marginTop:22,paddingTop:16,borderTop:`1px solid ${C.border}`}}>
      <Btn variant="ghost" onClick={onCancel}>Cancelar</Btn>
      <Btn variant="accent" onClick={onConfirm} disabled={loading}>{loading?"Guardando...":confirmLabel}</Btn>
    </div>
  );
}

function DataTable({ columns, rows, onEdit, onDelete }) {
  const [hov,setHov] = useState(null);
  return (
    <div style={{overflowX:"auto"}}>
      <table style={{width:"100%",borderCollapse:"collapse"}}>
        <thead>
          <tr style={{background:C.primary}}>
            {columns.map(c=>(
              <th key={c.key} style={{padding:"11px 16px",textAlign:"left",fontSize:12,
                fontWeight:700,color:C.white,textTransform:"uppercase",letterSpacing:"0.06em",whiteSpace:"nowrap"}}>{c.label}</th>
            ))}
            {(onEdit||onDelete) && <th style={{padding:"11px 16px",fontSize:12,fontWeight:700,color:C.white,textAlign:"center",textTransform:"uppercase",letterSpacing:"0.06em"}}>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {rows.length===0 ? (
            <tr><td colSpan={columns.length+1} style={{padding:"36px",textAlign:"center",color:C.textMuted,fontSize:14}}>Sin registros</td></tr>
          ) : rows.map((row,i)=>(
            <tr key={row.id||i} onMouseEnter={()=>setHov(i)} onMouseLeave={()=>setHov(null)}
              style={{background:hov===i?"#ebf3ff":i%2===0?C.white:C.surfaceAlt,transition:"background 0.1s"}}>
              {columns.map(col=>(
                <td key={col.key} style={{padding:"12px 16px",fontSize:14,color:C.textMain,borderBottom:`1px solid ${C.border}`,verticalAlign:"middle"}}>
                  {col.render ? col.render(row[col.key],row) : row[col.key]}
                </td>
              ))}
              {(onEdit||onDelete) && (
                <td style={{padding:"10px 16px",borderBottom:`1px solid ${C.border}`,textAlign:"center"}}>
                  <div style={{display:"flex",gap:6,justifyContent:"center"}}>
                    {onEdit && <button onClick={()=>onEdit(row)} style={{background:"transparent",border:`1.5px solid ${C.primary}`,color:C.primary,borderRadius:5,padding:"4px 12px",fontSize:12,cursor:"pointer",fontWeight:600}}>Editar</button>}
                    {onDelete && <button onClick={()=>onDelete(row)} style={{background:"transparent",border:`1.5px solid ${C.danger}`,color:C.danger,borderRadius:5,padding:"4px 12px",fontSize:12,cursor:"pointer",fontWeight:600}}>Eliminar</button>}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MatriculaBadge({ val }) {
  return (
    <span style={{display:"inline-flex",alignItems:"center",padding:"4px 12px",borderRadius:6,
      background:"#ebf3ff",border:`1px solid ${C.primary}30`,fontSize:13,fontWeight:700,
      color:C.primary,letterSpacing:"0.03em",fontFamily:"'SF Mono','Fira Code',monospace"}}>
      {val}
    </span>
  );
}

function AvatarCircle({ nombre, color=C.primary, bg="#ebf3ff" }) {
  const init = (nombre||"").split(" ").slice(0,2).map(w=>w[0]).join("");
  return (
    <div style={{width:34,height:34,borderRadius:"50%",flexShrink:0,background:bg,
      border:`1.5px solid ${color}`,display:"flex",alignItems:"center",justifyContent:"center",
      fontSize:12,fontWeight:800,color}}>
      {init}
    </div>
  );
}

function EnsemLogo({ size=44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
      <rect width="44" height="44" rx="8" fill={T.mustard}/>
      <polygon points="22,5 4,38 40,38" fill={T.navy}/>
      <circle cx="22" cy="27" r="7" fill={T.mustard} stroke={T.navy} strokeWidth="1.5"/>
      <rect x="21" y="21" width="2" height="8" fill={T.navy}/>
      <polygon points="22,17 20,22 24,22" fill={T.navyMd}/>
    </svg>
  );
}

function WelcomeOverlay({ user, onDone }) {
  const [vis,setVis] = useState(true);
  useEffect(()=>{
    const t1=setTimeout(()=>setVis(false),2800);
    const t2=setTimeout(()=>onDone(),3200);
    return ()=>{clearTimeout(t1);clearTimeout(t2);};
  },[onDone]);
  return (
    <div style={{position:"fixed",inset:0,zIndex:9999,
      background:`linear-gradient(135deg,${C.primaryDk},${C.primary})`,
      display:"flex",alignItems:"center",justifyContent:"center",
      opacity:vis?1:0,transition:"opacity 0.45s ease"}}>
      <div style={{textAlign:"center",animation:"pop 0.5s ease forwards"}}>
        <div style={{width:80,height:80,borderRadius:16,background:C.white,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px",boxShadow:"0 8px 32px rgba(0,0,0,0.25)"}}>
          <EnsemLogo size={68}/>
        </div>
        <div style={{fontSize:13,color:"rgba(255,255,255,0.65)",marginBottom:8,fontWeight:500,letterSpacing:"0.08em",textTransform:"uppercase"}}>Bienvenido al sistema</div>
        <div style={{fontSize:26,fontWeight:800,color:C.white,marginBottom:6}}>{user?.nombre}</div>
        <Badge tipo={user?.rol}/>
        <div style={{marginTop:28,width:200,height:4,borderRadius:2,background:"rgba(255,255,255,0.2)",overflow:"hidden",margin:"28px auto 0"}}>
          <div style={{height:4,background:C.accent,borderRadius:2,animation:"bar 2.5s linear forwards"}}/>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// LOGIN
// ============================================================
function LoginPage({ onLogin }) {
  const [email,setEmail] = useState("admin@ensem.edu.mx");
  const [pass,setPass]   = useState("admin123");
  const [err,setErr]     = useState("");
  const [loading,setLoading] = useState(false);
  const [showHelp,setShowHelp] = useState(false);

  const handle = async () => {
    setErr(""); setLoading(true);

    let resp;
    try {
      resp = await fetch("http://localhost:3001/api/auth/login", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email, password: pass }),
      });
    } catch (netErr) {
      setErr("No se puede conectar con el servidor. Verifica que el backend esté corriendo en el puerto 3000.");
      setLoading(false);
      return;
    }

    if (!resp.ok) {
      const errData = await resp.json().catch(() => ({}));
      setErr(errData.message || "Credenciales incorrectas. Verifica tu correo y contraseña.");
      setLoading(false);
      return;
    }

    const data = await resp.json();

    // El backend devuelve { token, user } según schema.sql
    const jwtToken   = data.token || data.access_token || "";
    const userPayload = data.user  || {};

    if (!jwtToken) {
      setErr("El servidor no devolvió un token JWT. Revisa la respuesta del backend.");
      setLoading(false);
      return;
    }

    // Guardamos el JWT real como string en ambas claves que usa el sistema
    localStorage.setItem("auth",  jwtToken);
    localStorage.setItem("token", jwtToken);
    localStorage.setItem("user",  JSON.stringify(userPayload));

    setLoading(false);
    onLogin(userPayload);
  };

  return (
    <div style={{minHeight:"100vh",background:`linear-gradient(145deg,${C.primaryDk} 0%,${C.primary} 45%,#1B5495 100%)`,
      display:"flex",alignItems:"center",justifyContent:"center",padding:20,position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",inset:0,opacity:0.04,
        backgroundImage:`repeating-linear-gradient(45deg,${C.accent} 0,${C.accent} 1px,transparent 0,transparent 50%)`,backgroundSize:"20px 20px"}}/>
      <div style={{position:"absolute",top:-80,right:-80,width:320,height:320,borderRadius:"50%",background:"rgba(255,204,0,0.07)"}}/>
      <div style={{position:"absolute",bottom:-100,left:-100,width:400,height:400,borderRadius:"50%",background:"rgba(255,255,255,0.03)"}}/>
      <div style={{width:"100%",maxWidth:420,position:"relative",zIndex:1,animation:"fadeIn 0.4s ease"}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{width:88,height:88,borderRadius:18,background:C.white,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 18px",boxShadow:"0 8px 32px rgba(0,0,0,0.3)"}}>
            <EnsemLogo size={72}/>
          </div>
          <h1 style={{margin:"0 0 4px",fontSize:24,fontWeight:800,color:C.white}}>E.N.S.E.M.</h1>
          <p style={{margin:"0 0 2px",fontSize:13,color:"rgba(255,255,255,0.7)"}}>Escuela Normal Superior del Estado de México</p>
          <p style={{margin:0,fontSize:11,fontWeight:700,color:C.accent,letterSpacing:"0.1em",textTransform:"uppercase"}}>Sistema de Control Escolar · Plan 2022</p>
        </div>
        <div style={{background:C.surface,borderRadius:14,boxShadow:"0 20px 60px rgba(0,0,0,0.3)",overflow:"hidden"}}>
          <div style={{height:4,background:`linear-gradient(90deg,${C.primary},${C.accent})`}}/>
          <div style={{padding:28}}>
            <h2 style={{margin:"0 0 20px",fontSize:17,fontWeight:700,color:C.textMain,textAlign:"center"}}>Iniciar sesión</h2>
            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              <Inp label="Correo institucional" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="usuario@ensem.edu.mx" required/>
              <Inp label="Contraseña" type="password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="••••••••" required/>
            </div>
            {err && (
              <div style={{margin:"14px 0 0",padding:"10px 14px",borderRadius:8,background:C.dangerBg,border:`1px solid ${C.dangerBd}`,color:C.danger,fontSize:13,display:"flex",gap:8,alignItems:"center"}}>
                <AppIcon name="alert" size={16}/><span>{err}</span>
              </div>
            )}
            <button onClick={handle} disabled={loading}
              style={{width:"100%",marginTop:20,padding:"12px",background:loading?C.accentDk:C.accent,color:C.textMain,
                border:"none",borderRadius:8,fontSize:15,fontWeight:700,cursor:loading?"wait":"pointer",
                transition:"background 0.15s",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
              {loading && <span style={{width:16,height:16,border:`2px solid ${C.textMain}`,borderTopColor:"transparent",borderRadius:"50%",display:"inline-block",animation:"spin 0.7s linear infinite"}}/>}
              {loading?"Verificando...":"Iniciar sesión"}
            </button>
            <p style={{margin:"16px 0 0",fontSize:12,color:C.textMuted,textAlign:"center"}}>Formemos hombres que forjen pueblos</p>
          </div>
        </div>
        <div style={{marginTop:14}}>
          <button onClick={()=>setShowHelp(!showHelp)} style={{width:"100%",padding:"9px",background:"rgba(255,255,255,0.1)",border:"1px solid rgba(255,255,255,0.2)",borderRadius:8,color:"rgba(255,255,255,0.8)",fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>
            {showHelp?"▲ Ocultar accesos rápidos":"▼ Accesos rápidos (demo)"}
          </button>
          {showHelp && (
            <div style={{marginTop:8,display:"flex",flexDirection:"column",gap:6}}>
              {[{label:"Administrador",u:USUARIOS_MOCK[0],icon:"building"},{label:"Docente",u:USUARIOS_MOCK[1],icon:"teacher"},{label:"Alumno",u:USUARIOS_MOCK[2],icon:"graduation"}].map(({label,u,icon})=>(
                <button key={u.id} onClick={()=>{setEmail(u.email);setPass(u.password);}}
                  style={{padding:"10px 14px",background:"rgba(255,255,255,0.1)",border:"1px solid rgba(255,255,255,0.2)",borderRadius:8,cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",fontFamily:"inherit"}}>
                  <span style={{fontSize:13,color:C.white,display:"flex",gap:8,alignItems:"center"}}><AppIcon name={icon} size={16}/><span>{label}</span></span>
                  <span style={{fontSize:12,color:"rgba(255,255,255,0.45)"}}>{u.email}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// SIDEBAR & NAVBAR
// ============================================================
const NAV = {
  admin:[
    {key:"dashboard",icon:"dashboard",label:"Dashboard"},
    {key:"alumnos",icon:"users",label:"Expedientes"},
    {key:"docentes",icon:"teacher",label:"Docentes / Nómina"},
    {key:"carreras",icon:"graduation",label:"Carreras"},
    {key:"grupos",icon:"building",label:"Grupos"},
    {key:"inscripciones",icon:"clipboard",label:"Inscripciones"},
    {key:"calificaciones-admin",icon:"chart",label:"Calificaciones"},
    {key:"avisos",icon:"megaphone",label:"Tablero Avisos"},
  ],
  docente:[
    {key:"dashboard",icon:"dashboard",label:"Dashboard"},
    {key:"mis-grupos",icon:"building",label:"Mis Grupos"},
    {key:"calificaciones",icon:"chart",label:"Capturar Calificaciones"},
    {key:"horario-docente",icon:"calendar",label:"Mi Horario"},
    {key:"avisos",icon:"megaphone",label:"Tablero Avisos"},
  ],
  alumno:[
    {key:"dashboard",icon:"dashboard",label:"Dashboard"},
    {key:"mis-materias",icon:"book",label:"Mis Materias"},
    {key:"horario",icon:"calendar",label:"Mi Horario"},
    {key:"kardex",icon:"file",label:"Kardex / Boleta"},
    {key:"pagos",icon:"wallet",label:"Pagos y Becas"},
    {key:"avisos",icon:"megaphone",label:"Tablero Avisos"},
  ],
};

function Sidebar({ page, onNav, user, onLogout, open, onClose }) {
  const [hov,setHov] = useState(null);
  const items = NAV[user?.rol] || [];
  const initials = (user?.nombre||"").split(" ").map(w=>w[0]).slice(0,2).join("");
  return (
    <div className={`system-sidebar${open ? " is-open" : ""}`} style={{width:228,background:C.primary,display:"flex",flexDirection:"column",minHeight:"100vh",position:"fixed",left:0,top:0,zIndex:200}}>
      <div style={{padding:"18px 18px 14px",borderBottom:"1px solid rgba(255,255,255,0.12)",display:"flex",alignItems:"center",gap:10}}>
        <EnsemLogo size={36}/>
        <div>
          <div style={{fontSize:14,fontWeight:800,color:C.white,lineHeight:1.2}}>ENSEM</div>
          <div style={{fontSize:10,color:"rgba(255,255,255,0.5)",lineHeight:1.4}}>Control Escolar</div>
        </div>
      </div>
      <nav style={{flex:1,padding:"12px 10px",overflowY:"auto"}}>
        <p style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,0.35)",textTransform:"uppercase",letterSpacing:"0.1em",padding:"6px 10px 4px",margin:0}}>Menú principal</p>
        {items.map(item=>{
          const active=page===item.key, isHov=hov===item.key;
          return (
            <button key={item.key} onClick={()=>{onNav(item.key);onClose();}}
              onMouseEnter={()=>setHov(item.key)} onMouseLeave={()=>setHov(null)}
              style={{display:"flex",alignItems:"center",gap:10,width:"100%",padding:"10px 12px",borderRadius:8,border:"none",cursor:"pointer",marginBottom:2,textAlign:"left",transition:"all 0.12s",fontFamily:"inherit",
                background:active?C.accent:isHov?"rgba(255,255,255,0.1)":"transparent",
                color:active?C.textMain:C.white,fontSize:14,fontWeight:active?700:400}}>
              <span style={{display:"flex",opacity:active?1:0.8}}><AppIcon name={item.icon} size={17}/></span>
              <span style={{flex:1}}>{item.label}</span>
              {active && <div style={{width:4,height:4,borderRadius:"50%",background:C.primary}}/>}
            </button>
          );
        })}
      </nav>
      <div style={{padding:"12px 14px",borderTop:"1px solid rgba(255,255,255,0.12)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
          <div style={{width:34,height:34,borderRadius:"50%",background:C.accent,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:C.textMain}}>{initials}</div>
          <div style={{overflow:"hidden",flex:1}}>
            <div style={{fontSize:12,fontWeight:700,color:C.white,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{(user?.nombre||"").split(" ").slice(0,2).join(" ")}</div>
            <div style={{marginTop:3}}><Badge tipo={user?.rol}/></div>
          </div>
        </div>
        <button onClick={onLogout} style={{width:"100%",padding:"8px",background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.18)",borderRadius:7,color:C.white,fontSize:13,cursor:"pointer",fontFamily:"inherit",transition:"background 0.15s"}}>
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}

function Navbar({ label, user, onMenuClick, mobileMenuOpen }) {
  return (
    <div className="system-navbar" style={{height:56,background:C.primary,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 28px",position:"sticky",top:0,zIndex:100}}>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <button
          className="system-mobile-toggle"
          type="button"
          aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={mobileMenuOpen}
          onClick={onMenuClick}
        >
          {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <span style={{fontSize:13,color:"rgba(255,255,255,0.55)"}}>ENSEM</span>
        <span style={{color:"rgba(255,255,255,0.3)"}}>›</span>
        <span style={{fontSize:14,fontWeight:600,color:C.white}}>{label}</span>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:14}}>
        <span style={{fontSize:13,color:"rgba(255,255,255,0.55)"}}>Ciclo escolar 2024-2025</span>
        <div style={{width:1,height:16,background:"rgba(255,255,255,0.2)"}}/>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:30,height:30,borderRadius:"50%",background:C.accent,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:C.textMain}}>
            {(user?.nombre||"").split(" ").map(w=>w[0]).slice(0,2).join("")}
          </div>
          <span style={{fontSize:13,color:C.white,fontWeight:500}}>{(user?.nombre||"").split(" ").slice(0,2).join(" ")}</span>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// TABLERO DE AVISOS (todos los roles)
// ============================================================
function AvisosPage() {
  const { dispatch } = useContext(AppCtx);
  const toast = useToast();
  const colorMap = { danger:C.danger, navy:C.primary, success:C.success, warning:C.warning };
  const bgMap    = { danger:C.dangerBg, navy:"rgba(0,31,63,0.07)", success:C.successBg, warning:C.warningBg };

  return (
    <div>
      <SectionHeader title="Tablero de Avisos" subtitle="Comunicados oficiales de la institución"/>
      <div style={{display:"flex",flexDirection:"column",gap:14}}>
        {AVISOS_MOCK.map(av=>(
          <Card key={av.id} style={{padding:"20px 24px",borderLeft:`4px solid ${colorMap[av.tipo]||C.primary}`,background:bgMap[av.tipo]||"transparent"}}>
            <div style={{display:"flex",gap:16,alignItems:"flex-start"}}>
              <span style={{lineHeight:1,flexShrink:0}}><AppIcon name={av.icon} size={24}/></span>
              <div style={{flex:1}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:8,marginBottom:6}}>
                  <h3 style={{margin:0,fontSize:15,fontWeight:700,color:C.textMain}}>{av.titulo}</h3>
                  <span style={{fontSize:12,color:C.textMuted}}>{new Date(av.fecha).toLocaleDateString("es-MX",{year:"numeric",month:"long",day:"numeric"})}</span>
                </div>
                <p style={{margin:0,fontSize:14,color:C.textSub,lineHeight:1.6}}>{av.contenido}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// DASHBOARD ADMIN (con gráficas)
// ============================================================
function DashboardAdmin({ state }) {
  const activos = state.alumnos.filter(a=>a.estatus==="activo").length;
  const totalMat = Object.values(MATERIAS_MAP).flatMap(s=>Object.values(s)).flat().length;
  const sueldoTotal = state.docentes.reduce((sum, d) => sum + Number(d.sueldo || 0), 0);

  return (
    <div style={{animation:"fadeIn 0.4s ease"}}>
      <SectionHeader title="Panel Administrativo" subtitle="Escuela Normal Superior del Estado de México · Ciclo 2024-2025 · Datos de demostración"/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:24}}>
        <StatCard label="Alumnos activos"  value={activos}               icon="users" color={C.primary}  sub={`De ${state.alumnos.length} registrados`}/>
        <StatCard label="Especialidades"   value={CARRERAS.length}        icon="graduation" color="#1B5495"    sub="Plan 2022"/>
        <StatCard label="Docentes"         value={state.docentes.length}  icon="teacher" color={C.accent}  sub="En activo"/>
        <StatCard label="Materias totales" value={totalMat}               icon="book" color={C.success}  sub="En los programas"/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1.2fr 1fr",gap:16,marginBottom:16}}>
        <Card style={{padding:"20px 24px"}}>
          <h3 style={{margin:"0 0 16px",fontSize:15,fontWeight:700,color:C.textMain}}>Inscripciones mensuales</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={GRAFICA_INSCRIPCIONES}>
              <XAxis dataKey="mes" tick={{fontSize:12,fill:C.textMuted}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:12,fill:C.textMuted}} axisLine={false} tickLine={false} domain={[0,"dataMax"]} allowDecimals={false}/>
              <Tooltip contentStyle={{borderRadius:8,border:`1px solid ${C.border}`,fontSize:13}}/>
              <Line type="monotone" dataKey="alumnos" stroke={C.primary} strokeWidth={2.5} dot={{fill:C.primary,r:3}} connectNulls name="Alumnos"/>
              <Legend wrapperStyle={{fontSize:12}}/>
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <Card style={{padding:"20px 24px"}}>
          <h3 style={{margin:"0 0 16px",fontSize:15,fontWeight:700,color:C.textMain}}>Distribución por especialidad</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={GRAFICA_ESPECIALIDADES} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({name,value})=>`${name}: ${value}`} stroke="none" paddingAngle={0}>
                {GRAFICA_ESPECIALIDADES.map((_,i)=><Cell key={i} fill={PALETTE_CHART[i%PALETTE_CHART.length]}/>)}
              </Pie>
              <Tooltip contentStyle={{borderRadius:8,border:`1px solid ${C.border}`,fontSize:13}}/>
              <Legend wrapperStyle={{fontSize:12}}/>
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <Card style={{padding:"20px 24px"}}>
          <h3 style={{margin:"0 0 16px",fontSize:15,fontWeight:700,color:C.textMain}}>Distribución de calificaciones</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={GRAFICA_CALIFICACIONES}>
              <XAxis dataKey="rango" tick={{fontSize:12,fill:C.textMuted}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:12,fill:C.textMuted}} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{borderRadius:8,border:`1px solid ${C.border}`,fontSize:13}}/>
              <Legend wrapperStyle={{fontSize:12}}/>
              <Bar dataKey="cantidad" fill={C.primary} radius={[4,4,0,0]} name="Alumnos"/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card style={{padding:"20px 24px"}}>
          <h3 style={{margin:"0 0 14px",fontSize:15,fontWeight:700,color:C.textMain}}>Resumen operacional</h3>
          {[
            {txt:"Periodo de demostración",val:"2025-1",icon:"calendar"},
            {txt:"Grupos conformados",val:state.grupos.length,icon:"building"},
            {txt:"Nómina mensual total",val:new Intl.NumberFormat("es-MX",{style:"currency",currency:"MXN"}).format(sueldoTotal),icon:"banknote"},
            {txt:"Documentos pendientes",val:"0",icon:"file"},
          ].map((item,i)=>(
            <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"11px 0",borderBottom:i<3?`1px solid ${C.border}`:"none"}}>
              <div style={{display:"flex",gap:10,alignItems:"center"}}>
                <AppIcon name={item.icon} size={16}/>
                <span style={{fontSize:13,color:C.textMain}}>{item.txt}</span>
              </div>
              <span style={{fontSize:13,fontWeight:700,color:"#1B5495"}}>{item.val}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ============================================================
// DASHBOARD DOCENTE
// ============================================================
function DashboardDocente({ state }) {
  const gruposDoc = state.grupos.filter(g=>g.docente_id===1);
  const totalAlumnos = gruposDoc.reduce((s,g)=>(ALUMNOS_POR_GRUPO[g.id]||[]).length+s, 0);
  const docente = state.docentes.find(d=>d.id===1) || {};

  return (
    <div style={{animation:"fadeIn 0.4s ease"}}>
      <SectionHeader title="Panel Docente" subtitle={`Bienvenido, ${state.user?.nombre}`}/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:24}}>
        <StatCard label="Grupos a cargo"   value={gruposDoc.length}  icon="building" color={C.primary}  sub="Periodo 2025-1"/>
        <StatCard label="Total de alumnos" value={totalAlumnos}       icon="users" color="#1B5495"/>
        <StatCard label="Horas asignadas"  value={docente.horas_asignadas||0} icon="clock" color={C.accent} sub="por semana"/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1.3fr 1fr",gap:16}}>
        <Card style={{padding:"20px 24px"}}>
          <h3 style={{margin:"0 0 14px",fontSize:15,fontWeight:700,color:C.textMain}}>Mis grupos · Periodo 2025-1</h3>
          {gruposDoc.map(g=>(
            <div key={g.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 0",borderBottom:`1px solid ${C.border}`}}>
              <div>
                <div style={{fontSize:14,fontWeight:700,color:C.primary,fontFamily:"monospace"}}>{g.clave}</div>
                <div style={{fontSize:13,color:C.textMuted,marginTop:2}}>
                  {CARRERAS.find(c=>c.id===g.carrera_id)?.especialidad} · Sem. {g.semestre} · {pluralize((ALUMNOS_POR_GRUPO[g.id]||[]).length,"alumno","alumnos")}
                </div>
              </div>
              <Badge tipo="activo"/>
            </div>
          ))}
        </Card>
        <Card style={{padding:"20px 24px"}}>
          <h3 style={{margin:"0 0 14px",fontSize:15,fontWeight:700,color:C.textMain}}>Datos de nómina</h3>
          {[
            {label:"Sueldo mensual",val:new Intl.NumberFormat("es-MX",{style:"currency",currency:"MXN"}).format(docente.sueldo||0)},
            {label:"Horas semanales",val:`${docente.horas_asignadas||0}h`},
            {label:"Especialidad",val:docente.especialidad||"—"},
            {label:"Clave docente",val:docente.clave||"—"},
          ].map((r,i)=>(
            <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:i<3?`1px solid ${C.border}`:"none"}}>
              <span style={{fontSize:13,color:C.textMuted}}>{r.label}</span>
              <span style={{fontSize:13,fontWeight:700,color:C.textMain}}>{r.val}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ============================================================
// DASHBOARD ALUMNO
// ============================================================
function DashboardAlumno({ state }) {
  const alumno = ALUMNOS_MOCK.find(a=>a.matricula===state.user?.matricula) || ALUMNOS_MOCK[0];
  const acreditadas = KARDEX_MOCK.filter(k=>k.final!==null);
  const enCurso = KARDEX_MOCK.filter(k=>k.final===null);
  const promedio = acreditadas.length>0 ? (acreditadas.reduce((s,k)=>s+k.final,0)/acreditadas.length).toFixed(2) : "--";

  return (
    <div style={{animation:"fadeIn 0.4s ease"}}>
      <SectionHeader title="Mi Panel" subtitle={`${state.user?.nombre} · Matemáticas · 3er Semestre`}/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:24}}>
        <StatCard label="Materias en curso"   value={enCurso.length}     icon="book" color={C.primary}/>
        <StatCard label="Materias acreditadas" value={acreditadas.length} icon="checkCircle" color={C.success} sub={`${acreditadas.reduce((s,k)=>s+k.creditos,0)} créditos`}/>
        <StatCard label="Promedio general"    value={promedio}            icon="chart" color="#1B5495"/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <Card style={{padding:"20px 24px",borderLeft:`4px solid ${C.primary}`}}>
          <h3 style={{margin:"0 0 12px",fontSize:14,fontWeight:700,color:C.textMain,display:"flex",alignItems:"center",gap:8}}><AppIcon name="pin" size={16}/> Avisos importantes</h3>
          {AVISOS_MOCK.slice(0,3).map((av,i)=>(
            <div key={av.id} style={{display:"flex",gap:8,alignItems:"flex-start",padding:"8px 0",borderBottom:i<2?`1px solid ${C.border}`:"none"}}>
              <span style={{fontSize:14}}>{av.icon}</span>
              <div>
                <div style={{fontSize:13,fontWeight:600,color:C.textMain}}>{av.titulo}</div>
                <div style={{fontSize:12,color:C.textMuted,marginTop:2}}>{new Date(av.fecha).toLocaleDateString("es-MX",{month:"long",day:"numeric"})}</div>
              </div>
            </div>
          ))}
        </Card>
        <Card style={{padding:"20px 24px"}}>
          <h3 style={{margin:"0 0 12px",fontSize:14,fontWeight:700,color:C.textMain,display:"flex",alignItems:"center",gap:8}}><AppIcon name="creditCard" size={16}/> Estado de cuenta</h3>
          {[
            {label:"Matrícula",val:alumno.matricula},
            {label:"Pagos al día",val:alumno.pagos_al_dia?"Sí":"Pendientes"},
            {label:"Beca asignada",val:alumno.beca>0?`$${alumno.beca.toLocaleString("es-MX")} MXN`:"Sin beca"},
            {label:"Estatus",val:alumno.estatus},
          ].map((r,i)=>(
            <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:i<3?`1px solid ${C.border}`:"none"}}>
              <span style={{fontSize:13,color:C.textMuted}}>{r.label}</span>
              <span style={{fontSize:13,fontWeight:700,color:C.textMain}}>{r.val}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

function Dashboard({ state }) {
  if (!state.user) return null;
  if (state.user.rol==="admin")   return <DashboardAdmin state={state}/>;
  if (state.user.rol==="docente") return <DashboardDocente state={state}/>;
  return <DashboardAlumno state={state}/>;
}

// ============================================================
// EXPEDIENTES DE ALUMNOS (admin)
// ============================================================
function AlumnosPage() {
  const { state, dispatch } = useContext(AppCtx);
  const toast = useToast();
  const [search,setSearch]  = useState("");
  const [fCar,setFCar]      = useState("");
  const [fSem,setFSem]      = useState("");
  const [modal,setModal]    = useState(false);
  const [editing,setEditing]= useState(null);
  const emptyForm = { nombre:"",apellido_p:"",apellido_m:"",email:"",matricula:"",carrera_id:"1",semestre:"1",pagos_al_dia:true,beca:0 };
  const [form,setForm]      = useState(emptyForm);
  const [errors,setErrors]  = useState({});
  const [saving,setSaving]  = useState(false);
  const [alumnoSel, setAlumnoSel] = useState(null);
  const [modalFicha, setModalFicha] = useState(false);

  const filtered = useMemo(()=>state.alumnos.filter(a=>{
    const t=search.toLowerCase();
    return (!t||a.nombre.toLowerCase().includes(t)||a.matricula.toLowerCase().includes(t)||a.email.toLowerCase().includes(t))
      && (!fCar||String(a.carrera_id)===fCar)
      && (!fSem||String(a.semestre)===fSem);
  }),[state.alumnos,search,fCar,fSem]);

  const openNew  = () => { setEditing(null); setForm(emptyForm); setErrors({}); setModal(true); };
  const openEdit = (a) => { setEditing(a); setForm({...a,carrera_id:String(a.carrera_id),semestre:String(a.semestre)}); setErrors({}); setModal(true); };

  const validate = () => {
    const e={};
    if (!form.nombre.trim())     e.nombre="Requerido";
    if (!form.apellido_p.trim()) e.apellido_p="Requerido";
    if (!form.email.trim())      e.email="Requerido";
    if (!form.matricula.trim())  e.matricula="Requerida";
    setErrors(e);
    return Object.keys(e).length===0;
  };

  const save = async () => {
    if (!validate()) return;
    setSaving(true);

    const nombre  = `${form.nombre} ${form.apellido_p} ${form.apellido_m}`.trim();
    const payload = {
      nombre,
      email:      form.email.trim(),
      matricula:  form.matricula.trim(),
      carrera_id: Number(form.carrera_id),
      semestre:   Number(form.semestre),
      beca:       Number(form.beca || 0),
      pagos_al_dia: !!form.pagos_al_dia,
      estatus:    "activo",
    };

    const token = localStorage.getItem("auth");
    const url   = editing
      ? `http://localhost:3001/api/alumnos/${editing.id}`
      : "http://localhost:3001/api/alumnos";

    let resp;
    try {
      resp = await fetch(url, {
        method:  editing ? "PUT" : "POST",
        headers: {
          "Content-Type":  "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
    } catch (netErr) {
      toast("No se pudo conectar con el servidor.", "error");
      setSaving(false);
      return;
    }

    if (resp.status === 401) {
      toast("Sesión expirada. Inicia sesión nuevamente.", "error");
      localStorage.clear();
      setSaving(false);
      return;
    }

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      toast(err.message || `Error del servidor (${resp.status})`, "error");
      setSaving(false);
      return;
    }

    const data = await resp.json();

    const alumnoGuardado = {
      ...payload,
      id: editing ? editing.id : (data.id || data.alumno_id || data.insertId),
    };

    if (editing) {
      dispatch({ type:"UPD_ALUMNO", p: alumnoGuardado });
      toast("Alumno actualizado correctamente");
    } else {
      dispatch({ type:"ADD_ALUMNO", p: alumnoGuardado });
      toast("Alumno registrado en la base de datos");
    }
    setSaving(false);
    setModal(false);
  };

  const cols = [
    { key:"nombre", label:"Alumno", render:(v,row)=>(
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        <AvatarCircle nombre={row.nombre}/>
        <div>
          <div style={{fontSize:14,fontWeight:600,color:C.textMain}}>{row.nombre}</div>
          <div style={{fontSize:12,color:C.textMuted}}>{row.email}</div>
        </div>
      </div>
    )},
    { key:"matricula",  label:"Matrícula",   render:v=><MatriculaBadge val={v}/> },
    { key:"carrera_id", label:"Especialidad", render:v=>CARRERAS.find(c=>c.id===v)?.especialidad||"—" },
    { key:"semestre",   label:"Sem.",         render:v=><b>{v}°</b> },
    { key:"pagos_al_dia",label:"Pagos",       render:v=>v ? <Badge tipo="activo"/> : <span style={{color:C.danger,fontWeight:600,fontSize:13}}>Pendiente</span> },
    { key:"beca",       label:"Beca",         render:v=>v>0?`$${Number(v).toLocaleString("es-MX")}`:"—" },
  ];

  return (
    <div>
      <SectionHeader title="Expedientes de Alumnos" subtitle={`${pluralize(state.alumnos.length,"alumno","alumnos")} registrado${state.alumnos.length === 1 ? "" : "s"}`}
        action={<Btn variant="accent" icon="+" onClick={openNew}>Registrar alumno</Btn>}/>
      <Card style={{padding:"14px 18px",marginBottom:16}}>
        <div style={{display:"flex",gap:12,alignItems:"flex-end",flexWrap:"wrap"}}>
          <div style={{flex:2,minWidth:200}}><Inp label="Buscar" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Nombre, matrícula o email..."/></div>
          <div style={{flex:1,minWidth:150}}>
            <Sel label="Especialidad" value={fCar} onChange={e=>setFCar(e.target.value)}
              options={[{value:"",label:"Todas"},...CARRERAS.map(c=>({value:String(c.id),label:c.especialidad}))]}/>
          </div>
          <div style={{width:120}}>
            <Sel label="Semestre" value={fSem} onChange={e=>setFSem(e.target.value)}
              options={[{value:"",label:"Todos"},...[1,2,3,4,5,6,7,8].map(s=>({value:String(s),label:`${s}°`}))]}/>
          </div>
          {(search||fCar||fSem) && <Btn variant="ghost" size="sm" onClick={()=>{setSearch("");setFCar("");setFSem("");}}>Limpiar</Btn>}
        </div>
      </Card>
      <Card><DataTable columns={cols} rows={filtered} onEdit={openEdit} onRowClick={(row) => { setAlumnoSel(row); setModalFicha(true); }} /></Card>
      <Modal title={editing?"Editar alumno":"Registrar alumno"} open={modal} onClose={()=>setModal(false)} width={600}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:12}}>
          <Inp label="Nombre(s)"       value={form.nombre}      onChange={e=>setForm({...form,nombre:e.target.value})}      required error={errors.nombre}/>
          <Inp label="Apellido paterno" value={form.apellido_p}  onChange={e=>setForm({...form,apellido_p:e.target.value})}  required error={errors.apellido_p}/>
          <Inp label="Apellido materno" value={form.apellido_m}  onChange={e=>setForm({...form,apellido_m:e.target.value})}/>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
          <Inp label="Correo electrónico" type="email" value={form.email}    onChange={e=>setForm({...form,email:e.target.value})}    required error={errors.email}/>
          <Inp label="Matrícula"          value={form.matricula} onChange={e=>setForm({...form,matricula:e.target.value})} required error={errors.matricula}/>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:12}}>
          <Sel label="Especialidad" value={form.carrera_id} onChange={e=>setForm({...form,carrera_id:e.target.value})}
            options={CARRERAS.map(c=>({value:String(c.id),label:c.especialidad}))} required/>
          <Sel label="Semestre" value={form.semestre} onChange={e=>setForm({...form,semestre:e.target.value})}
            options={[1,2,3,4,5,6,7,8].map(s=>({value:String(s),label:`${s}°`}))}/>
          <Inp label="Beca (MXN)" type="number" value={String(form.beca||"")} onChange={e=>setForm({...form,beca:e.target.value})} placeholder="0"/>
        </div>
        <label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",fontSize:14,color:C.textMain}}>
          <input type="checkbox" checked={!!form.pagos_al_dia} onChange={e=>setForm({...form,pagos_al_dia:e.target.checked})} style={{width:16,height:16,accentColor:C.primary}}/>
          Pagos al día
        </label>
        <ModalFooter onCancel={()=>setModal(false)} onConfirm={save} loading={saving} confirmLabel={editing?"Guardar cambios":"Registrar alumno"}/>
      </Modal>

      {/* Modal ficha individual */}
      <ModalFichaAlumno
        alumno={alumnoSel}
        open={modalFicha}
        onClose={() => { setModalFicha(false); setAlumnoSel(null); }}
      />
    </div>
  );
}

// ============================================================
// DOCENTES / NÓMINA (admin)
// ============================================================
function DocentesPage() {
  const { state, dispatch } = useContext(AppCtx);
  const toast = useToast();
  const [modal,setModal]    = useState(false);
  const [editing,setEditing]= useState(null);
  const emptyForm = { nombre:"",email:"",clave:"",especialidad:"Matemáticas",horas_asignadas:12,sueldo:16000 };
  const [form,setForm]      = useState(emptyForm);
  const [saving,setSaving]  = useState(false);

  const openNew  = () => { setEditing(null); setForm(emptyForm); setModal(true); };
  const openEdit = (d) => { setEditing(d); setForm({...d}); setModal(true); };

  const save = async () => {
    if (!form.nombre.trim() || !form.email.trim() || !form.clave.trim()) {
      toast("Completa los campos requeridos", "error");
      return;
    }
    setSaving(true);

    // Payload con los nombres de columna que espera el backend
    const payload = {
      nombre:          form.nombre.trim(),
      email:           form.email.trim(),
      clave:           form.clave.trim(),
      especialidad:    form.especialidad,
      horas_semanales: Number(form.horas_asignadas),
      sueldo_mensual:  Number(form.sueldo),
    };

    const token = localStorage.getItem("auth");
    const url   = editing
      ? `http://localhost:3001/api/docentes/${editing.id}`
      : "http://localhost:3001/api/docentes";

    let resp;
    try {
      resp = await fetch(url, {
        method:  editing ? "PUT" : "POST",
        headers: {
          "Content-Type":  "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
    } catch (netErr) {
      toast("No se pudo conectar con el servidor.", "error");
      setSaving(false);
      return;
    }

    if (resp.status === 401) {
      toast("Sesión expirada. Inicia sesión nuevamente.", "error");
      localStorage.clear();
      setSaving(false);
      return;
    }

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      toast(err.message || `Error del servidor (${resp.status})`, "error");
      setSaving(false);
      return;
    }

    const data = await resp.json();

    // Construir el registro completo con los campos que muestra la UI
    const docenteGuardado = {
      id:              editing ? editing.id : (data.id || data.insertId),
      nombre:          payload.nombre,
      email:           payload.email,
      clave:           payload.clave,
      especialidad:    payload.especialidad,
      horas_asignadas: payload.horas_semanales,
      sueldo:          payload.sueldo_mensual,
    };

    if (editing) {
      dispatch({ type: "UPD_DOCENTE", p: docenteGuardado });
      toast("Docente actualizado correctamente");
    } else {
      dispatch({ type: "ADD_DOCENTE", p: docenteGuardado });
      toast("Docente registrado en la base de datos");
    }

    setSaving(false);
    setModal(false);
  };

  const sueldoTotal = state.docentes.reduce((s, d) => s + Number(d.sueldo || 0), 0);

  return (
    <div>
      <SectionHeader title="Docentes y Nómina" subtitle={`${state.docentes.length} docentes registrados`}
        action={<Btn variant="accent" icon="+" onClick={openNew}>Registrar docente</Btn>}/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:24}}>
        <StatCard label="Total docentes"   value={state.docentes.length}                                      icon="teacher" color={C.primary}/>
        <StatCard label="Horas totales"    value={state.docentes.reduce((s,d)=>s+(d.horas_asignadas||0),0)}   icon="clock"  color="#1B5495" sub="por semana"/>
        <StatCard label="Nómina mensual"   value={new Intl.NumberFormat("es-MX",{style:"currency",currency:"MXN"}).format(sueldoTotal)}                  icon="banknote"  color={C.success}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:24}}>
        {state.docentes.map(d=>(
          <Card key={d.id} style={{padding:"20px 22px",borderTop:`3px solid #1B5495`}}>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
              <AvatarCircle nombre={d.nombre} color="#1B5495" bg="#ebf3ff"/>
              <div>
                <div style={{fontSize:14,fontWeight:700,color:C.textMain}}>{d.nombre}</div>
                <span style={{display:"inline-block",padding:"2px 8px",borderRadius:5,background:"#ebf3ff",color:"#1B5495",fontSize:11,fontWeight:700,fontFamily:"monospace"}}>{d.clave}</span>
              </div>
            </div>
            <div style={{fontSize:13,color:C.textSub,marginBottom:4}}><b>Especialidad:</b> {d.especialidad}</div>
            <div style={{fontSize:13,color:C.textSub,marginBottom:4}}><b>Horas:</b> {d.horas_asignadas}h/sem</div>
            <div style={{fontSize:13,color:C.textSub,marginBottom:12}}><b>Sueldo:</b> {new Intl.NumberFormat("es-MX",{style:"currency",currency:"MXN"}).format(d.sueldo||0)}/mes</div>
            <div style={{display:"flex",gap:8}}>
              <Badge tipo="docente"/>
              <button onClick={()=>openEdit(d)} style={{background:"transparent",border:`1.5px solid ${C.primary}`,color:C.primary,borderRadius:5,padding:"4px 12px",fontSize:12,cursor:"pointer",fontWeight:600}}>Editar</button>
            </div>
          </Card>
        ))}
      </div>
      <Modal title={editing?"Editar docente":"Registrar docente"} open={modal} onClose={()=>setModal(false)}>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <Inp label="Nombre completo"       value={form.nombre}           onChange={e=>setForm({...form,nombre:e.target.value})}           required placeholder="Mtra./Dr. Nombre Apellido"/>
          <Inp label="Correo institucional" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}            required placeholder="docente@ensem.edu.mx"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Inp label="Clave docente" value={form.clave}    onChange={e=>setForm({...form,clave:e.target.value})}    required placeholder="DOC-006"/>
            <Sel label="Especialidad"  value={form.especialidad} onChange={e=>setForm({...form,especialidad:e.target.value})}
              options={CARRERAS.map(c=>({value:c.especialidad,label:c.especialidad}))}/>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Inp label="Horas semanales" type="number" value={String(form.horas_asignadas)} onChange={e=>setForm({...form,horas_asignadas:e.target.value})}/>
            <Inp label="Sueldo mensual (MXN)" type="number" value={String(form.sueldo)}    onChange={e=>setForm({...form,sueldo:e.target.value})}/>
          </div>
        </div>
        <ModalFooter onCancel={()=>setModal(false)} onConfirm={save} loading={saving} confirmLabel={editing?"Guardar cambios":"Registrar"}/>
      </Modal>
    </div>
  );
}

// ============================================================
// CARRERAS (admin)
// ============================================================
function CarrerasPage() {
  const [sel,setSel]   = useState(null);
  const [sem,setSem]   = useState(1);
  const carrera = CARRERAS.find(c=>c.id===sel);
  const materias = sel ? (MATERIAS_MAP[sel]?.[sem]||[]) : [];

  return (
    <div>
      <SectionHeader title="Carreras y Planes de Estudio" subtitle="Plan 2022 · Licenciatura en Educación Secundaria"/>
      {!sel ? (
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16}}>
          {CARRERAS.map((c,i)=>(
            <Card key={c.id} style={{padding:"22px 24px",cursor:"pointer",borderTop:`3px solid ${C.primary}`,transition:"box-shadow 0.15s"}} onClick={()=>setSel(c.id)}>
              <div style={{marginBottom:10,color:C.primary}}><AppIcon name={["flask","book","globe","dna","graduation"][i]} size={24}/></div>
              <div style={{fontSize:15,fontWeight:700,color:C.textMain,marginBottom:4}}>{c.especialidad}</div>
              <div style={{fontSize:13,color:C.textMuted,marginBottom:12}}>Plan {c.plan} · {c.semestres} semestres</div>
              <div style={{fontSize:13,color:C.textSub,marginBottom:14}}>{Object.values(MATERIAS_MAP[c.id]||{}).flat().length} materias en el plan</div>
              <Btn variant="outline" size="sm">Ver plan de estudios →</Btn>
            </Card>
          ))}
        </div>
      ) : (
        <div>
          <button onClick={()=>setSel(null)} style={{display:"flex",alignItems:"center",gap:6,marginBottom:20,background:"transparent",border:`1px solid ${C.border}`,color:C.textSub,borderRadius:7,padding:"8px 14px",fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>← Volver a carreras</button>
          <Card style={{marginBottom:16,padding:"16px 24px"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12}}>
              <div>
                <div style={{fontSize:17,fontWeight:700,color:C.textMain}}>{carrera.especialidad}</div>
                <div style={{fontSize:13,color:C.textMuted}}>Plan {carrera.plan} · Lic. en Educación Secundaria Modalidad Mixta</div>
              </div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                {Object.keys(MATERIAS_MAP[sel]||{}).map(s=>(
                  <button key={s} onClick={()=>setSem(Number(s))}
                    style={{border:`1.5px solid ${sem===Number(s)?C.primary:C.border}`,background:sem===Number(s)?C.primary:"transparent",color:sem===Number(s)?C.white:C.textSub,borderRadius:6,padding:"6px 12px",cursor:"pointer",fontSize:13,fontWeight:600,fontFamily:"inherit"}}>
                    {s}°
                  </button>
                ))}
              </div>
            </div>
          </Card>
          <Card>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 20px",borderBottom:`1px solid ${C.border}`}}>
              <h3 style={{margin:0,fontSize:14,fontWeight:700,color:C.textMain}}>Semestre {sem}</h3>
              <span style={{fontSize:13,color:C.textMuted}}>{materias.length} materias · {materias.reduce((s,m)=>s+m.creditos,0).toFixed(1)} créditos · {materias.reduce((s,m)=>s+m.horas,0)} horas</span>
            </div>
            <DataTable columns={[
              {key:"nombre",    label:"Materia"},
              {key:"tipo",      label:"Tipo",     render:v=><Badge tipo={v}/>},
              {key:"horas",     label:"Horas",    render:v=>`${v}h`},
              {key:"creditos",  label:"Créditos"},
            ]} rows={materias}/>
          </Card>
        </div>
      )}
    </div>
  );
}

// ============================================================
// GRUPOS (admin)
// ============================================================
function GruposPage() {
  const { state, dispatch } = useContext(AppCtx);
  const toast = useToast();
  const [modal,setModal] = useState(false);
  const [form,setForm]   = useState({clave:"",carrera_id:"1",semestre:"1",docente_id:"1",periodo:"2025-1",cupo:"35"});

  const save = () => {
    if (!form.clave.trim()) { toast("Ingresa la clave del grupo","error"); return; }
    dispatch({ type:"ADD_GRUPO", p:{ id:Date.now(),...form,carrera_id:Number(form.carrera_id),semestre:Number(form.semestre),docente_id:Number(form.docente_id),cupo:Number(form.cupo) } });
    toast(`Grupo ${form.clave} creado`);
    setModal(false);
  };

  return (
    <div>
      <SectionHeader title="Grupos" subtitle={`${state.grupos.length} grupos registrados`}
        action={<Btn variant="accent" icon="+" onClick={()=>setModal(true)}>Crear grupo</Btn>}/>
      <Card>
        <DataTable columns={[
          {key:"clave",      label:"Clave",       render:v=><span style={{fontFamily:"monospace",fontWeight:800,color:C.primary,fontSize:14}}>{v}</span>},
          {key:"carrera_id", label:"Especialidad", render:v=>CARRERAS.find(c=>c.id===v)?.especialidad||"—"},
          {key:"semestre",   label:"Semestre",     render:v=>`${v}°`},
          {key:"docente_id", label:"Docente",      render:v=>state.docentes.find(d=>d.id===v)?.nombre||"—"},
          {key:"periodo",    label:"Periodo"},
          {key:"cupo",       label:"Cupo",         render:v=>pluralize(v,"alumno","alumnos")},
        ]} rows={state.grupos}/>
      </Card>
      <Modal title="Crear grupo" open={modal} onClose={()=>setModal(false)}>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Inp label="Clave del grupo" value={form.clave} onChange={e=>setForm({...form,clave:e.target.value})} placeholder="MAT-3A" required/>
            <Sel label="Periodo" value={form.periodo} onChange={e=>setForm({...form,periodo:e.target.value})} options={["2025-1","2025-2","2026-1"].map(p=>({value:p,label:p}))}/>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Sel label="Especialidad" value={form.carrera_id} onChange={e=>setForm({...form,carrera_id:e.target.value})} options={CARRERAS.map(c=>({value:String(c.id),label:c.especialidad}))} required/>
            <Sel label="Semestre" value={form.semestre} onChange={e=>setForm({...form,semestre:e.target.value})} options={[1,2,3,4,5,6,7,8].map(s=>({value:String(s),label:`${s}°`}))}/>
          </div>
          <Sel label="Docente" value={form.docente_id} onChange={e=>setForm({...form,docente_id:e.target.value})} options={state.docentes.map(d=>({value:String(d.id),label:d.nombre}))} required/>
          <Inp label="Cupo máximo" type="number" value={form.cupo} onChange={e=>setForm({...form,cupo:e.target.value})}/>
        </div>
        <ModalFooter onCancel={()=>setModal(false)} onConfirm={save} confirmLabel="Crear grupo"/>
      </Modal>
    </div>
  );
}

// ============================================================
// INSCRIPCIONES (admin)
// ============================================================
function InscripcionesPage() {
  const { state, dispatch } = useContext(AppCtx);
  const toast = useToast();
  const [step,setStep]   = useState(1);
  const [alumnoId,setAl] = useState("");
  const [periodo,setPer] = useState("2025-1");
  const [materias,setMat]= useState([]);
  const [sel,setSel]     = useState([]);
  const [loading,setLoad]= useState(false);
  const [done,setDone]   = useState(false);

  const alumno = state.alumnos.find(a=>String(a.id)===alumnoId);

  const loadMaterias = async () => {
    if (!alumno) return;
    setLoad(true);
    await new Promise(r=>setTimeout(r,500));
    const mat = MATERIAS_MAP[alumno.carrera_id]?.[alumno.semestre]||[];
    setMat(mat); setSel(mat.map(m=>m.id)); setStep(2); setLoad(false);
  };

  const inscribir = async () => {
    setLoad(true);
    await new Promise(r=>setTimeout(r,700));
    toast(`${sel.length} materias inscritas para ${alumno?.nombre}`);
    setLoad(false); setDone(true);
  };

  const reset = () => { setStep(1); setAl(""); setMat([]); setSel([]); setDone(false); };

  if (done) return (
    <div style={{textAlign:"center",padding:"60px 24px",animation:"fadeIn 0.4s ease"}}>
      <div style={{marginBottom:16,color:C.success}}><AppIcon name="checkCircle" size={48}/></div>
      <h2 style={{color:C.textMain,margin:"0 0 8px"}}>Inscripción completada</h2>
      <p style={{color:C.textMuted,margin:"0 0 24px"}}>{sel.length} materias inscritas para {alumno?.nombre}</p>
      <Btn variant="accent" onClick={reset}>Nueva inscripción</Btn>
    </div>
  );

  const steps = ["Seleccionar alumno","Revisar materias","Confirmar"];

  return (
    <div>
      <SectionHeader title="Inscripciones" subtitle="Inscripción automática por semestre"/>
      <div style={{display:"flex",alignItems:"center",gap:0,marginBottom:24}}>
        {steps.map((s,i)=>(
          <div key={s} style={{display:"flex",alignItems:"center",flex:i<steps.length-1?1:"auto"}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:30,height:30,borderRadius:"50%",background:step>i+1?C.success:step===i+1?C.primary:C.border,color:step>=i+1?C.white:C.textMuted,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:800,flexShrink:0}}>{step>i+1?"✓":i+1}</div>
              <span style={{fontSize:13,color:step===i+1?C.textMain:C.textMuted,fontWeight:step===i+1?700:400}}>{s}</span>
            </div>
            {i<steps.length-1 && <div style={{flex:1,height:1,background:C.border,margin:"0 12px"}}/>}
          </div>
        ))}
      </div>
      {step===1 && (
        <Card style={{padding:24}}>
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <Sel label="Seleccionar alumno *" value={alumnoId} onChange={e=>setAl(e.target.value)}
              options={[{value:"",label:"— Selecciona un alumno —"},...state.alumnos.map(a=>({value:String(a.id),label:`${a.nombre} · ${a.matricula} · ${CARRERAS.find(c=>c.id===a.carrera_id)?.especialidad} · ${a.semestre}°`}))]}/>
            <Sel label="Periodo escolar" value={periodo} onChange={e=>setPer(e.target.value)}
              options={[{value:"2025-1",label:"2025-1 (Ene–Jun 2025)"},{value:"2025-2",label:"2025-2 (Ago–Dic 2025)"},{value:"2026-1",label:"2026-1 (Ene–Jun 2026)"}]}/>
            {alumno && (
              <div style={{padding:"12px 16px",background:"#ebf3ff",borderRadius:8,border:`1px solid ${C.primary}22`}}>
                <p style={{margin:0,fontSize:13,fontWeight:700,color:C.primary}}>{alumno.nombre}</p>
                <p style={{margin:"4px 0 0",fontSize:13,color:C.textSub}}>{CARRERAS.find(c=>c.id===alumno.carrera_id)?.especialidad} · Semestre {alumno.semestre} · {alumno.matricula}</p>
              </div>
            )}
            <div><Btn variant="primary" disabled={!alumnoId||loading} onClick={loadMaterias}>{loading?"Cargando...":"Cargar materias del semestre →"}</Btn></div>
          </div>
        </Card>
      )}
      {step===2 && (
        <div>
          <Card style={{padding:"18px 24px",marginBottom:16}}>
            <p style={{margin:"0 0 12px",fontSize:14,color:C.textSub}}>Desmarca las materias que no deban inscribirse:</p>
            {materias.map(m=>(
              <label key={m.id} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 14px",borderRadius:8,marginBottom:6,cursor:"pointer",background:sel.includes(m.id)?"#ebf3ff":C.surfaceAlt,border:`1.5px solid ${sel.includes(m.id)?C.primary:C.border}`}}>
                <input type="checkbox" checked={sel.includes(m.id)} onChange={e=>setSel(e.target.checked?[...sel,m.id]:sel.filter(id=>id!==m.id))} style={{width:16,height:16,accentColor:C.primary}}/>
                <div style={{flex:1}}>
                  <p style={{margin:0,fontSize:14,color:C.textMain}}>{m.nombre}</p>
                  <p style={{margin:"2px 0 0",fontSize:12,color:C.textMuted}}>{m.horas}h · {m.creditos} créditos</p>
                </div>
                <Badge tipo={m.tipo}/>
              </label>
            ))}
          </Card>
          <div style={{display:"flex",justifyContent:"space-between"}}>
            <Btn variant="ghost" onClick={()=>setStep(1)}>← Anterior</Btn>
            <Btn variant="primary" disabled={sel.length===0} onClick={()=>setStep(3)}>Continuar → ({sel.length} materias)</Btn>
          </div>
        </div>
      )}
      {step===3 && (
        <div>
          <Card style={{padding:24,marginBottom:16}}>
            <h3 style={{margin:"0 0 14px",fontSize:15,fontWeight:700,color:C.textMain}}>Resumen de inscripción</h3>
            {[["Alumno",alumno?.nombre],["Matrícula",alumno?.matricula],["Especialidad",CARRERAS.find(c=>c.id===alumno?.carrera_id)?.especialidad],["Semestre",`${alumno?.semestre}°`],["Periodo",periodo],["Materias",sel.length],["Créditos",materias.filter(m=>sel.includes(m.id)).reduce((s,m)=>s+m.creditos,0).toFixed(1)]].map(([k,v])=>(
              <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
                <span style={{fontSize:13,color:C.textMuted}}>{k}</span>
                <span style={{fontSize:13,fontWeight:700,color:C.textMain}}>{v}</span>
              </div>
            ))}
          </Card>
          <div style={{display:"flex",justifyContent:"space-between"}}>
            <Btn variant="ghost" onClick={()=>setStep(2)}>← Anterior</Btn>
            <Btn variant="accent" disabled={loading} onClick={inscribir}>{loading?"Procesando...":"✓ Confirmar inscripción"}</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// CALIFICACIONES ADMIN (vista)
// ============================================================
function CalificacionesAdmin() {
  const { state } = useContext(AppCtx);
  return (
    <div>
      <SectionHeader title="Calificaciones" subtitle="Distribución de ejemplo y ocupación por grupo"/>
      <Card style={{padding:"20px 24px",marginBottom:16}}>
        <h3 style={{margin:"0 0 4px",fontSize:15,fontWeight:700,color:C.textMain}}>Distribución por rango</h3>
        <p style={{margin:"0 0 16px",fontSize:12,color:C.textMuted}}>Muestra de demostración; aún no representa registros capturados por grupo.</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={GRAFICA_CALIFICACIONES}>
            <XAxis dataKey="rango" tick={{fontSize:12,fill:C.textMuted}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fontSize:12,fill:C.textMuted}} axisLine={false} tickLine={false} allowDecimals={false}/>
            <Tooltip contentStyle={{borderRadius:8,border:`1px solid ${C.border}`,fontSize:13}} formatter={value=>[value,"Estudiantes"]}/>
            <Legend wrapperStyle={{fontSize:12}}/>
            <Bar dataKey="cantidad" fill={C.primary} radius={[4,4,0,0]} name="Estudiantes"/>
          </BarChart>
        </ResponsiveContainer>
      </Card>
      <SectionHeader title="Ocupación por grupo" subtitle="Inscripciones actuales respecto al cupo máximo"/>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        {state.grupos.map(g=>{
          const carrera=CARRERAS.find(c=>c.id===g.carrera_id);
          const docente=state.docentes.find(d=>d.id===g.docente_id);
          const ags=ALUMNOS_POR_GRUPO[g.id]||[];
          const ocupacion = g.cupo > 0 ? Math.min((ags.length / g.cupo) * 100, 100) : 0;
          return (
            <Card key={g.id} style={{padding:"20px 22px"}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:12}}>
                <span style={{fontFamily:"monospace",fontSize:16,fontWeight:800,color:C.primary}}>{g.clave}</span>
                <Badge tipo="activo"/>
              </div>
              <div style={{fontSize:13,color:C.textSub,marginBottom:2}}>{carrera?.especialidad} · Semestre {g.semestre}</div>
              <div style={{fontSize:13,color:C.textMuted,marginBottom:12}}>{docente?.nombre}</div>
              <div style={{height:8,background:C.border,borderRadius:4,marginBottom:6,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${ocupacion}%`,background:C.primary,borderRadius:4,transition:"width 0.2s ease"}}/>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:C.textMuted}}>
                <span>{ags.length} {ags.length === 1 ? "estudiante inscrito" : "estudiantes inscritos"}</span>
                <span>{g.cupo ? `${Math.round(ocupacion)}% del cupo` : "Cupo no definido"}</span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// CAPTURAR CALIFICACIONES (docente) con asistencias
// ============================================================
function CalificacionesDocente() {
  const { state, dispatch } = useContext(AppCtx);
  const toast = useToast();
  const misGrupos = state.grupos.filter(g=>g.docente_id===1);
  const [grupoId,setGrupoId] = useState(misGrupos[0]?.id||1);
  const [tab,setTab]         = useState("cals");
  const [saving,setSaving]   = useState(false);
  const [cals,setCals]       = useState({});
  const [asist,setAsist]     = useState({});
  const [fecha,setFecha]     = useState(new Date().toISOString().split("T")[0]);

  const alumnos = ALUMNOS_POR_GRUPO[grupoId]||[];
  const grupoActual = state.grupos.find(g=>g.id===grupoId);

  useEffect(()=>{
    const initC={},initA={};
    (ALUMNOS_POR_GRUPO[grupoId]||[]).forEach(a=>{ initC[a.id]={p1:"",p2:"",p3:""}; initA[a.id]={}; });
    setCals(initC); setAsist(initA);
  },[grupoId]);

  const calcF = (p1,p2,p3) => (!p1&&!p2&&!p3) ? null : (parseFloat(p1||0)*.3+parseFloat(p2||0)*.3+parseFloat(p3||0)*.4).toFixed(2);
  const setA  = (aid,f,v)  => setAsist(prev=>({...prev,[aid]:{...prev[aid],[f]:v}}));
  const faltas= aid => Object.values(asist[aid]||{}).filter(v=>v==="falta").length;
  const justif= aid => Object.values(asist[aid]||{}).filter(v=>v==="justificada").length;

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r=>setTimeout(r,700));
    toast("Calificaciones guardadas correctamente");
    setSaving(false);
  };

  const tabBtnStyle = (t) => ({
    padding:"9px 18px",border:"none",cursor:"pointer",fontFamily:"inherit",fontSize:14,
    fontWeight:tab===t?700:500,color:tab===t?C.white:C.textSub,
    background:tab===t?C.primary:"transparent",
    borderBottom:tab===t?"none":`1px solid ${C.border}`,
    borderRadius:tab===t?"7px 7px 0 0":0,transition:"all 0.15s",
  });

  return (
    <div>
      <SectionHeader title="Captura de Calificaciones" subtitle="Gestiona calificaciones y asistencias de tus grupos"/>
      <Card style={{padding:"14px 18px",marginBottom:16}}>
        <div style={{display:"flex",gap:14,alignItems:"flex-end",flexWrap:"wrap"}}>
          <div style={{flex:1,minWidth:200}}>
            <Sel label="Seleccionar grupo" value={String(grupoId)} onChange={e=>setGrupoId(Number(e.target.value))}
              options={misGrupos.map(g=>({value:String(g.id),label:`${g.clave} — ${CARRERAS.find(c=>c.id===g.carrera_id)?.especialidad} ${g.semestre}° · ${g.periodo}`}))}/>
          </div>
          {grupoActual && <div style={{fontSize:13,color:C.textMuted}}>{CARRERAS.find(c=>c.id===grupoActual.carrera_id)?.especialidad} · Semestre {grupoActual.semestre} · <strong style={{color:C.textMain}}>{pluralize(alumnos.length,"alumno","alumnos")}</strong></div>}
        </div>
      </Card>
      <div style={{display:"flex",borderBottom:`1px solid ${C.border}`,marginBottom:16}}>
        <button style={tabBtnStyle("cals")} onClick={()=>setTab("cals")}><AppIcon name="chart" size={16}/> Calificaciones</button>
        <button style={tabBtnStyle("asist")} onClick={()=>setTab("asist")}><AppIcon name="calendar" size={16}/> Asistencias</button>
      </div>

      {tab==="cals" && (
        <Card style={{overflow:"hidden"}}>
          <div style={{padding:"13px 20px",background:C.surfaceAlt,borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between"}}>
            <span style={{fontSize:14,fontWeight:700,color:C.textMain}}>Lista de alumnos · {grupoActual?.clave}</span>
            <span style={{fontSize:12,color:C.textMuted}}>P1 × 30% + P2 × 30% + P3 × 40%</span>
          </div>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead>
              <tr style={{background:C.primary}}>
                {["Alumno","Matrícula","Parcial 1","Parcial 2","Parcial 3","Final","Resultado"].map(h=>(
                  <th key={h} style={{padding:"10px 14px",textAlign:["Parcial 1","Parcial 2","Parcial 3","Final"].includes(h)?"center":"left",fontSize:12,fontWeight:700,color:C.white,textTransform:"uppercase",letterSpacing:"0.05em"}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {alumnos.map((a,i)=>{
                const cal=cals[a.id]||{p1:"",p2:"",p3:""};
                const fin=calcF(cal.p1,cal.p2,cal.p3);
                const apr=fin&&parseFloat(fin)>=6;
                return (
                  <tr key={a.id} style={{background:i%2===0?C.white:C.surfaceAlt}}>
                    <td style={{padding:"12px 14px",borderBottom:`1px solid ${C.border}`,fontSize:14,fontWeight:600,color:C.textMain}}>{a.nombre}</td>
                    <td style={{padding:"12px 14px",borderBottom:`1px solid ${C.border}`}}><MatriculaBadge val={a.matricula}/></td>
                    {["p1","p2","p3"].map(p=>(
                      <td key={p} style={{padding:"9px 14px",borderBottom:`1px solid ${C.border}`,textAlign:"center"}}>
                        <input type="number" min="0" max="10" step="0.5" value={cal[p]}
                          onChange={e=>setCals({...cals,[a.id]:{...cal,[p]:e.target.value}})}
                          style={{width:70,textAlign:"center",padding:"6px 10px",border:`1.5px solid ${C.border}`,borderRadius:6,fontSize:14,fontFamily:"inherit",color:C.textMain,background:C.white,outline:"none"}}
                          onFocus={e=>e.target.style.borderColor=C.primary}
                          onBlur={e=>e.target.style.borderColor=C.border}
                          placeholder="—"/>
                      </td>
                    ))}
                    <td style={{padding:"12px 14px",borderBottom:`1px solid ${C.border}`,textAlign:"center"}}>
                      <span style={{fontSize:15,fontWeight:800,color:!fin?C.border:apr?C.success:C.danger}}>{fin||"—"}</span>
                    </td>
                    <td style={{padding:"12px 14px",borderBottom:`1px solid ${C.border}`,textAlign:"center"}}>
                      {!fin?"—":<Badge tipo={apr?"ACREDITADA":"no_acreditada"}/>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div style={{padding:"14px 20px",borderTop:`1px solid ${C.border}`,textAlign:"right",background:C.surfaceAlt}}>
            <Btn variant="accent" onClick={handleSave} disabled={saving}>{saving?"Guardando...":<><AppIcon name="save" size={15}/> Guardar calificaciones</>}</Btn>
          </div>
        </Card>
      )}

      {tab==="asist" && (
        <div>
          <Card style={{padding:"14px 18px",marginBottom:14}}>
            <div style={{display:"flex",gap:14,alignItems:"flex-end",flexWrap:"wrap"}}>
              <div><Inp label="Fecha de clase" type="date" value={fecha} onChange={e=>setFecha(e.target.value)}/></div>
              <div style={{display:"flex",gap:6,paddingBottom:2}}>
                <button onClick={()=>{const n={...asist};alumnos.forEach(a=>{n[a.id]={...n[a.id],[fecha]:"presente"};});setAsist(n);}}
                  style={{padding:"7px 12px",background:C.successBg,border:`1px solid ${C.successBd}`,color:C.success,borderRadius:6,cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"inherit"}}>✓ Todos presentes</button>
                <button onClick={()=>{const n={...asist};alumnos.forEach(a=>{n[a.id]={...n[a.id],[fecha]:"falta"};});setAsist(n);}}
                  style={{padding:"7px 12px",background:C.dangerBg,border:`1px solid ${C.dangerBd}`,color:C.danger,borderRadius:6,cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"inherit"}}>✕ Todos falta</button>
              </div>
            </div>
          </Card>
          <Card style={{overflow:"hidden"}}>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead>
                <tr style={{background:C.primary}}>
                  {["Alumno","Asistencia hoy","Faltas","Justificadas","Justificar"].map(h=>(
                    <th key={h} style={{padding:"10px 14px",textAlign:h==="Alumno"?"left":"center",fontSize:12,fontWeight:700,color:C.white,textTransform:"uppercase",letterSpacing:"0.04em"}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {alumnos.map((a,i)=>{
                  const hoy=asist[a.id]?.[fecha]||null;
                  const f=faltas(a.id), j=justif(a.id);
                  const fechasFalta=Object.entries(asist[a.id]||{}).filter(([,v])=>v==="falta").map(([d])=>d);
                  return (
                    <tr key={a.id} style={{background:i%2===0?C.white:C.surfaceAlt}}>
                      <td style={{padding:"12px 14px",borderBottom:`1px solid ${C.border}`,fontSize:14,fontWeight:600,color:C.textMain}}>{a.nombre}</td>
                      <td style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`,textAlign:"center"}}>
                        <div style={{display:"flex",gap:6,justifyContent:"center"}}>
                          {[{v:"presente",l:"✓ Presente",bg:C.successBg,bd:C.successBd,c:C.success},{v:"falta",l:"✕ Falta",bg:C.dangerBg,bd:C.dangerBd,c:C.danger}].map(opt=>(
                            <button key={opt.v} onClick={()=>setA(a.id,fecha,opt.v)}
                              style={{padding:"5px 12px",borderRadius:6,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all 0.1s",background:hoy===opt.v?opt.bg:"transparent",border:`1.5px solid ${hoy===opt.v?opt.bd:C.border}`,color:hoy===opt.v?opt.c:C.textMuted,transform:hoy===opt.v?"scale(1.05)":"none"}}>
                              {opt.l}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td style={{padding:"12px 14px",borderBottom:`1px solid ${C.border}`,textAlign:"center"}}>
                        <span style={{padding:"3px 10px",borderRadius:12,background:f>0?C.dangerBg:"transparent",color:f>0?C.danger:C.textMuted,fontSize:13,fontWeight:f>0?800:400}}>{f}</span>
                      </td>
                      <td style={{padding:"12px 14px",borderBottom:`1px solid ${C.border}`,textAlign:"center"}}>
                        <span style={{padding:"3px 10px",borderRadius:12,background:j>0?C.warningBg:"transparent",color:j>0?C.warning:C.textMuted,fontSize:13,fontWeight:j>0?800:400}}>{j}</span>
                      </td>
                      <td style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`,textAlign:"center"}}>
                        {fechasFalta.length>0?(
                          <div style={{display:"flex",gap:4,justifyContent:"center",flexWrap:"wrap"}}>
                            {fechasFalta.map(fd=>(
                              <button key={fd} onClick={()=>setA(a.id,fd,"justificada")}
                                style={{padding:"3px 9px",fontSize:11,fontWeight:600,cursor:"pointer",background:C.warningBg,border:`1px solid ${C.warningBd}`,color:C.warning,borderRadius:5,fontFamily:"inherit"}}>{fd}</button>
                            ))}
                          </div>
                        ):<span style={{fontSize:12,color:C.textMuted}}>Sin faltas</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div style={{padding:"14px 20px",borderTop:`1px solid ${C.border}`,background:C.surfaceAlt,textAlign:"right"}}>
              <Btn variant="accent" onClick={()=>{ toast("Asistencias guardadas"); }}><AppIcon name="save" size={15}/> Guardar asistencias</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ============================================================
// MIS GRUPOS (docente) con sub-tabs
// ============================================================
function MisGrupos() {
  const { state, dispatch } = useContext(AppCtx);
  const toast = useToast();
  const [sel,setSel]     = useState(null);
  const [subTab,setSubT] = useState("alumnos");
  const [cals,setCals]   = useState({});
  const [asist,setAsist] = useState({});
  const [fecha,setFecha] = useState(new Date().toISOString().split("T")[0]);
  const [saving,setSav]  = useState(false);

  const misGrupos = state.grupos.filter(g=>g.docente_id===1);
  const grupo     = state.grupos.find(g=>g.id===sel);
  const alumnos   = ALUMNOS_POR_GRUPO[sel]||[];

  useEffect(()=>{
    if (sel) {
      const c={},a={};
      (ALUMNOS_POR_GRUPO[sel]||[]).forEach(x=>{ c[x.id]={p1:"",p2:"",p3:""}; a[x.id]={}; });
      setCals(c); setAsist(a);
    }
  },[sel]);

  const calcF  = (p1,p2,p3) => (!p1&&!p2&&!p3)?null:(parseFloat(p1||0)*.3+parseFloat(p2||0)*.3+parseFloat(p3||0)*.4).toFixed(2);
  const setA   = (aid,f,v)  => setAsist(prev=>({...prev,[aid]:{...prev[aid],[f]:v}}));
  const faltas = aid => Object.values(asist[aid]||{}).filter(v=>v==="falta").length;
  const justif = aid => Object.values(asist[aid]||{}).filter(v=>v==="justificada").length;

  const tabB = (t,label) => (
    <button onClick={()=>setSubT(t)} style={{padding:"8px 16px",border:"none",cursor:"pointer",fontFamily:"inherit",fontSize:14,
      fontWeight:subTab===t?700:500,color:subTab===t?C.primary:C.textMuted,background:"transparent",
      borderBottom:subTab===t?`2px solid ${C.primary}`:"2px solid transparent",transition:"all 0.12s"}}>
      {label}
    </button>
  );

  if (sel) return (
    <div>
      <div style={{marginBottom:16,display:"flex",alignItems:"center",gap:12}}>
        <button onClick={()=>{setSel(null);setSubT("alumnos");}} style={{background:"transparent",border:`1px solid ${C.border}`,color:C.textSub,borderRadius:7,padding:"7px 14px",fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>← Mis grupos</button>
        <div>
          <h1 style={{margin:0,fontSize:20,fontWeight:800,color:C.textMain}}>Grupo: {grupo?.clave}</h1>
          <p style={{margin:0,fontSize:13,color:C.textMuted}}>{CARRERAS.find(c=>c.id===grupo?.carrera_id)?.especialidad} · Semestre {grupo?.semestre} · {grupo?.periodo}</p>
        </div>
      </div>
      <div style={{display:"flex",borderBottom:`1px solid ${C.border}`,marginBottom:16}}>
        {tabB("alumnos",<><AppIcon name="users" size={16}/> Lista de alumnos</>)}
        {tabB("calificaciones",<><AppIcon name="chart" size={16}/> Calificaciones</>)}
        {tabB("asistencias",<><AppIcon name="calendar" size={16}/> Asistencias</>)}
      </div>

      {subTab==="alumnos" && (
        <Card>
          <div style={{padding:"13px 18px",background:C.surfaceAlt,borderBottom:`1px solid ${C.border}`}}>
            <span style={{fontSize:14,fontWeight:700,color:C.textMain}}>Alumnos inscritos — {alumnos.length}</span>
          </div>
          <DataTable columns={[
            {key:"nombre",    label:"Alumno",    render:(v,row)=><div style={{display:"flex",alignItems:"center",gap:10}}><AvatarCircle nombre={row.nombre}/><span style={{fontSize:14,fontWeight:600,color:C.textMain}}>{row.nombre}</span></div>},
            {key:"matricula", label:"Matrícula", render:v=><MatriculaBadge val={v}/>},
            {key:"id",        label:"Faltas",    render:v=><span style={{fontSize:13,color:faltas(v)>0?C.danger:C.textMuted,fontWeight:faltas(v)>0?700:400}}>{faltas(v)} faltas</span>},
          ]} rows={alumnos}/>
        </Card>
      )}

      {subTab==="calificaciones" && (
        <Card style={{overflow:"hidden"}}>
          <div style={{padding:"13px 20px",background:C.surfaceAlt,borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between"}}>
            <span style={{fontSize:14,fontWeight:700,color:C.textMain}}>Calificaciones · {grupo?.clave}</span>
            <span style={{fontSize:12,color:C.textMuted}}>P1×30% + P2×30% + P3×40%</span>
          </div>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead>
              <tr style={{background:C.primary}}>
                {["Alumno","P1","P2","P3","Final","Resultado"].map(h=>(
                  <th key={h} style={{padding:"10px 14px",textAlign:["P1","P2","P3","Final"].includes(h)?"center":"left",fontSize:12,fontWeight:700,color:C.white,textTransform:"uppercase",letterSpacing:"0.05em"}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {alumnos.map((a,i)=>{
                const cal=cals[a.id]||{p1:"",p2:"",p3:""};
                const fin=calcF(cal.p1,cal.p2,cal.p3);
                const apr=fin&&parseFloat(fin)>=6;
                return (
                  <tr key={a.id} style={{background:i%2===0?C.white:C.surfaceAlt}}>
                    <td style={{padding:"11px 14px",borderBottom:`1px solid ${C.border}`,fontSize:14,fontWeight:600,color:C.textMain}}>{a.nombre}</td>
                    {["p1","p2","p3"].map(p=>(
                      <td key={p} style={{padding:"9px 14px",borderBottom:`1px solid ${C.border}`,textAlign:"center"}}>
                        <input type="number" min="0" max="10" step="0.5" value={cal[p]}
                          onChange={e=>setCals({...cals,[a.id]:{...cal,[p]:e.target.value}})}
                          style={{width:68,textAlign:"center",padding:"6px 8px",border:`1.5px solid ${C.border}`,borderRadius:6,fontSize:14,fontFamily:"inherit",color:C.textMain,background:C.white,outline:"none"}}
                          onFocus={e=>e.target.style.borderColor=C.primary}
                          onBlur={e=>e.target.style.borderColor=C.border}
                          placeholder="—"/>
                      </td>
                    ))}
                    <td style={{padding:"11px 14px",borderBottom:`1px solid ${C.border}`,textAlign:"center"}}>
                      <span style={{fontSize:15,fontWeight:800,color:!fin?C.border:apr?C.success:C.danger}}>{fin||"—"}</span>
                    </td>
                    <td style={{padding:"11px 14px",borderBottom:`1px solid ${C.border}`,textAlign:"center"}}>
                      {!fin?"—":<Badge tipo={apr?"ACREDITADA":"no_acreditada"}/>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div style={{padding:"14px 20px",borderTop:`1px solid ${C.border}`,background:C.surfaceAlt,textAlign:"right"}}>
            <Btn variant="accent" onClick={async()=>{setSav(true);await new Promise(r=>setTimeout(r,700));toast("Calificaciones guardadas");setSav(false);}}>{saving?"Guardando...":<><AppIcon name="save" size={15}/> Guardar</>}</Btn>
          </div>
        </Card>
      )}

      {subTab==="asistencias" && (
        <div>
          <Card style={{padding:"14px 18px",marginBottom:14}}>
            <div style={{display:"flex",gap:14,alignItems:"flex-end",flexWrap:"wrap"}}>
              <div><Inp label="Fecha de clase" type="date" value={fecha} onChange={e=>setFecha(e.target.value)}/></div>
              <div style={{display:"flex",gap:6,paddingBottom:2}}>
                <button onClick={()=>{const n={...asist};alumnos.forEach(a=>{n[a.id]={...n[a.id],[fecha]:"presente"};});setAsist(n);}}
                  style={{padding:"7px 12px",background:C.successBg,border:`1px solid ${C.successBd}`,color:C.success,borderRadius:6,cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"inherit"}}>✓ Todos presentes</button>
                <button onClick={()=>{const n={...asist};alumnos.forEach(a=>{n[a.id]={...n[a.id],[fecha]:"falta"};});setAsist(n);}}
                  style={{padding:"7px 12px",background:C.dangerBg,border:`1px solid ${C.dangerBd}`,color:C.danger,borderRadius:6,cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"inherit"}}>✕ Todos falta</button>
              </div>
            </div>
          </Card>
          <Card style={{overflow:"hidden"}}>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead>
                <tr style={{background:C.primary}}>
                  {["Alumno","Asistencia","Faltas","Justificadas","Justificar falta"].map(h=>(
                    <th key={h} style={{padding:"10px 14px",textAlign:h==="Alumno"?"left":"center",fontSize:12,fontWeight:700,color:C.white,textTransform:"uppercase",letterSpacing:"0.04em"}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {alumnos.map((a,i)=>{
                  const hoy=asist[a.id]?.[fecha]||null;
                  const f=faltas(a.id),j=justif(a.id);
                  const fFaltas=Object.entries(asist[a.id]||{}).filter(([,v])=>v==="falta").map(([d])=>d);
                  return (
                    <tr key={a.id} style={{background:i%2===0?C.white:C.surfaceAlt}}>
                      <td style={{padding:"12px 14px",borderBottom:`1px solid ${C.border}`,fontSize:14,fontWeight:600,color:C.textMain}}>{a.nombre}</td>
                      <td style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`,textAlign:"center"}}>
                        <div style={{display:"flex",gap:6,justifyContent:"center"}}>
                          {[{v:"presente",l:"✓",bg:C.successBg,bd:C.successBd,c:C.success},{v:"falta",l:"✕",bg:C.dangerBg,bd:C.dangerBd,c:C.danger}].map(opt=>(
                            <button key={opt.v} onClick={()=>setA(a.id,fecha,opt.v)}
                              style={{padding:"5px 14px",borderRadius:6,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",background:hoy===opt.v?opt.bg:"transparent",border:`1.5px solid ${hoy===opt.v?opt.bd:C.border}`,color:hoy===opt.v?opt.c:C.textMuted,transition:"all 0.1s"}}>
                              {opt.l}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td style={{padding:"12px 14px",borderBottom:`1px solid ${C.border}`,textAlign:"center"}}>
                        <span style={{padding:"3px 10px",borderRadius:12,background:f>0?C.dangerBg:"transparent",color:f>0?C.danger:C.textMuted,fontSize:13,fontWeight:f>0?800:400}}>{f}</span>
                      </td>
                      <td style={{padding:"12px 14px",borderBottom:`1px solid ${C.border}`,textAlign:"center"}}>
                        <span style={{padding:"3px 10px",borderRadius:12,background:j>0?C.warningBg:"transparent",color:j>0?C.warning:C.textMuted,fontSize:13,fontWeight:j>0?800:400}}>{j}</span>
                      </td>
                      <td style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`,textAlign:"center"}}>
                        {fFaltas.length>0?(
                          <div style={{display:"flex",gap:4,justifyContent:"center",flexWrap:"wrap"}}>
                            {fFaltas.map(fd=>(
                              <button key={fd} onClick={()=>setA(a.id,fd,"justificada")}
                                style={{padding:"3px 9px",fontSize:11,fontWeight:600,cursor:"pointer",background:C.warningBg,border:`1px solid ${C.warningBd}`,color:C.warning,borderRadius:5,fontFamily:"inherit"}}>{fd}</button>
                            ))}
                          </div>
                        ):<span style={{fontSize:12,color:C.textMuted}}>Sin faltas</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div style={{padding:"14px 20px",borderTop:`1px solid ${C.border}`,background:C.surfaceAlt,textAlign:"right"}}>
              <Btn variant="accent" onClick={()=>toast("Asistencias guardadas")}><AppIcon name="save" size={15}/> Guardar asistencias</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );

  return (
    <div>
      <SectionHeader title="Mis Grupos" subtitle="Periodo 2025-1"/>
      {misGrupos.length===0 ? (
        <div style={{textAlign:"center",padding:"40px",color:C.textMuted}}>Sin grupos asignados en este periodo</div>
      ) : (
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16}}>
          {misGrupos.map(g=>(
            <Card key={g.id} style={{padding:"20px 22px",cursor:"pointer",borderTop:`3px solid ${C.primary}`}} onClick={()=>setSel(g.id)}>
              <div style={{fontSize:20,fontWeight:800,color:C.primary,marginBottom:8,fontFamily:"monospace"}}>{g.clave}</div>
              <div style={{fontSize:13,color:C.textSub,marginBottom:2}}>{CARRERAS.find(c=>c.id===g.carrera_id)?.especialidad}</div>
              <div style={{fontSize:13,color:C.textMuted,marginBottom:14}}>Semestre {g.semestre} · {g.periodo}</div>
              <div style={{fontSize:13,color:C.textMuted,marginBottom:14}}>{pluralize((ALUMNOS_POR_GRUPO[g.id]||[]).length,"alumno","alumnos")} inscritos</div>
              <Btn variant="outline" size="sm">Ver grupo →</Btn>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// HORARIO (alumno y docente)
// ============================================================
function HorarioPage({ user }) {
  const DIAS = ["Lunes","Martes","Miércoles","Jueves","Viernes"];
  const colores = { comun:"#1B5495", especialidad:C.primary, practica:C.success };
  return (
    <div>
      <SectionHeader title="Mi Horario" subtitle="Semestre 3 · Periodo 2025-1"/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10}}>
        {DIAS.map(dia=>{
          const clasesHoy = HORARIO_MOCK.filter(h=>h.dia===dia);
          return (
            <div key={dia}>
              <div style={{fontSize:13,fontWeight:700,color:C.textMuted,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:10,textAlign:"center"}}>{dia}</div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {clasesHoy.length===0 ? (
                  <div style={{padding:"14px 10px",borderRadius:8,background:C.gray100,textAlign:"center",fontSize:12,color:C.textMuted}}>Sin clases</div>
                ) : clasesHoy.map((c,i)=>(
                  <div key={i} style={{padding:"12px 12px",borderRadius:8,background:colores[c.tipo]+"14",border:`1.5px solid ${colores[c.tipo]}30`,borderLeft:`4px solid ${colores[c.tipo]}`}}>
                    <div style={{fontSize:11,color:colores[c.tipo],fontWeight:700,marginBottom:4}}>{c.hora}</div>
                    <div style={{fontSize:12,fontWeight:600,color:C.textMain,lineHeight:1.4,marginBottom:4}}>{c.materia}</div>
                    <div style={{fontSize:11,color:C.textMuted,display:"flex",alignItems:"center",gap:4}}><AppIcon name="building" size={13}/>{c.aula}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{marginTop:20,display:"flex",gap:14,flexWrap:"wrap"}}>
        {[{tipo:"comun",label:"Común"},{tipo:"especialidad",label:"Especialidad"},{tipo:"practica",label:"Práctica"}].map(l=>(
          <div key={l.tipo} style={{display:"flex",alignItems:"center",gap:6}}>
            <div style={{width:12,height:12,borderRadius:2,background:colores[l.tipo]}}/>
            <span style={{fontSize:12,color:C.textMuted}}>{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// MIS MATERIAS (alumno)
// ============================================================
function MisMateriasPage() {
  const inscripciones = KARDEX_MOCK.filter(k=>k.resultado==="EN CURSO");
  return (
    <div>
      <SectionHeader title="Mis Materias" subtitle="Semestre 3 · Periodo 2025-1"/>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        {inscripciones.map((m,i)=>(
          <Card key={i} style={{padding:"20px 22px",borderLeft:`4px solid ${m.tipo==="comun"?"#1B5495":m.tipo==="especialidad"?C.primary:C.success}`}}>
            <p style={{margin:"0 0 8px",fontSize:14,fontWeight:700,color:C.textMain}}>{m.materia}</p>
            <div style={{display:"flex",gap:8,marginBottom:14}}><Badge tipo={m.tipo}/><span style={{fontSize:12,color:C.textMuted}}>{m.creditos} créditos</span></div>
            <div style={{display:"flex",gap:20}}>
              {[["Parcial 1",m.p1],["Parcial 2","—"],["Parcial 3","—"]].map(([l,v])=>(
                <div key={l} style={{textAlign:"center"}}>
                  <p style={{margin:"0 0 2px",fontSize:11,color:C.textMuted,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.05em"}}>{l}</p>
                  <p style={{margin:0,fontSize:20,fontWeight:800,color:v!=="—"?"#1B5495":C.border}}>{v}</p>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// KARDEX / BOLETA (alumno)
// ============================================================
function KardexPage() {
  const sems       = [...new Set(KARDEX_MOCK.map(k=>k.semestre))].sort();
  const acreditadas= KARDEX_MOCK.filter(k=>k.final!==null);
  const promedio   = acreditadas.length>0?(acreditadas.reduce((s,k)=>s+k.final,0)/acreditadas.length).toFixed(2):"--";
  const credAcr    = acreditadas.reduce((s,k)=>s+k.creditos,0);
  const credTotal  = KARDEX_MOCK.reduce((s,k)=>s+k.creditos,0);
  return (
    <div>
      <SectionHeader title="Kardex Académico" subtitle="Lic. en Educación Secundaria · Matemáticas · Plan 2022"/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:24}}>
        <StatCard label="Promedio general"    value={promedio}                                       icon="chart" color={C.primary}/>
        <StatCard label="Materias acreditadas" value={acreditadas.length}                             icon="checkCircle" color={C.success}/>
        <StatCard label="Créditos acreditados" value={`${credAcr.toFixed(0)}/${credTotal.toFixed(0)}`} icon="graduation" color="#1B5495"/>
        <StatCard label="Semestre actual"      value="3°"                                             icon="calendar" color={T.mustard} sub="Periodo 2025-1"/>
      </div>
      {sems.map(sem=>{
        const mat=KARDEX_MOCK.filter(k=>k.semestre===sem);
        const prom=mat.filter(k=>k.final).length>0?(mat.filter(k=>k.final).reduce((s,k)=>s+k.final,0)/mat.filter(k=>k.final).length).toFixed(2):null;
        return (
          <div key={sem} style={{marginBottom:20}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
              <h3 style={{margin:0,fontSize:15,fontWeight:800,color:C.textMain}}>
                Semestre {sem}
                <span style={{fontWeight:400,fontSize:13,color:C.textMuted,marginLeft:8}}>{mat.length} materias</span>
              </h3>
              {prom && <span style={{fontSize:13,color:C.textSub}}>Promedio: <strong style={{color:C.primary}}>{prom}</strong></span>}
            </div>
            <Card style={{overflow:"hidden"}}>
              <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead>
                  <tr style={{background:C.primary}}>
                    {["Materia","Tipo","Créditos","P1","P2","P3","Final","Resultado"].map(h=>(
                      <th key={h} style={{padding:"10px 14px",textAlign:["P1","P2","P3","Final","Créditos"].includes(h)?"center":"left",fontSize:11,fontWeight:700,color:C.white,textTransform:"uppercase",letterSpacing:"0.05em"}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {mat.map((m,i)=>(
                    <tr key={i} style={{background:i%2===0?C.white:C.surfaceAlt}}>
                      <td style={{padding:"11px 14px",fontSize:13,color:C.textMain,borderBottom:`1px solid ${C.border}`,maxWidth:260}}>
                        <span title={m.materia} style={{display:"block",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{m.materia}</span>
                      </td>
                      <td style={{padding:"11px 14px",borderBottom:`1px solid ${C.border}`}}><Badge tipo={m.tipo}/></td>
                      <td style={{padding:"11px 14px",textAlign:"center",fontSize:13,color:C.textMain,borderBottom:`1px solid ${C.border}`}}>{m.creditos}</td>
                      {["p1","p2","p3"].map(p=>(
                        <td key={p} style={{padding:"11px 14px",textAlign:"center",fontSize:13,color:m[p]!=null?C.textMain:C.border,borderBottom:`1px solid ${C.border}`}}>{m[p]??"-"}</td>
                      ))}
                      <td style={{padding:"11px 14px",textAlign:"center",fontSize:14,fontWeight:800,borderBottom:`1px solid ${C.border}`,color:m.final==null?C.border:m.final>=6?C.success:C.danger}}>
                        {m.final??"-"}
                      </td>
                      <td style={{padding:"11px 14px",borderBottom:`1px solid ${C.border}`}}>
                        <Badge tipo={m.final==null?"EN CURSO":m.final>=6?"ACREDITADA":"NO ACREDITADA"}/>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        );
      })}
      <Card style={{padding:"12px 18px"}}>
        <p style={{margin:0,fontSize:12,color:C.textMuted}}>
          Calificación mínima aprobatoria: <strong>6.0</strong> · Fórmula: P1 × 30% + P2 × 30% + P3 × 40%
          &nbsp;|&nbsp; <Badge tipo="comun"/> &nbsp;<Badge tipo="especialidad"/> &nbsp;<Badge tipo="practica"/>
        </p>
      </Card>
    </div>
  );
}

// ============================================================
// PAGOS Y BECAS (alumno)
// ============================================================
function PagosPage({ user }) {
  const alumno = ALUMNOS_MOCK.find(a=>a.matricula===user?.matricula) || ALUMNOS_MOCK[0];
  const HISTORIAL = [
    {concepto:"Inscripción 2024-1",monto:1200,estatus:"pagado",fecha:"2024-01-15"},
    {concepto:"Cuota semestral — 1er pago",monto:2400,estatus:"pagado",fecha:"2024-02-01"},
    {concepto:"Cuota semestral — 2do pago",monto:2400,estatus:"pagado",fecha:"2024-04-01"},
    {concepto:"Cuota semestral — 3er pago",monto:2400,estatus:alumno.pagos_al_dia?"pagado":"pendiente",fecha:"2024-06-01"},
  ];
  return (
    <div>
      <SectionHeader title="Pagos y Becas" subtitle="Estado de cuenta y apoyos asignados"/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:24}}>
        <StatCard label="Estado de pagos" value={alumno.pagos_al_dia?"Al día":"Pendiente"} icon={alumno.pagos_al_dia?"checkCircle":"alert"} color={alumno.pagos_al_dia?C.success:C.danger}/>
        <StatCard label="Beca asignada"   value={alumno.beca>0?`$${alumno.beca.toLocaleString("es-MX")}`:"Sin beca"} icon="graduation" color="#1B5495"/>
        <StatCard label="Total pagado"    value={`$${HISTORIAL.filter(h=>h.estatus==="pagado").reduce((s,h)=>s+h.monto,0).toLocaleString("es-MX")}`} icon="creditCard" color={C.primary}/>
      </div>
      {alumno.beca>0 && (
        <Card style={{padding:"20px 24px",background:C.successBg,borderLeft:`4px solid ${C.success}`,marginBottom:16}}>
          <h3 style={{margin:"0 0 8px",fontSize:14,fontWeight:700,color:C.success,display:"flex",alignItems:"center",gap:8}}><AppIcon name="graduation" size={16}/> Beca activa — Beca Benito Juárez</h3>
          <p style={{margin:0,fontSize:14,color:C.textSub}}>Monto: <strong>${alumno.beca.toLocaleString("es-MX")} MXN</strong> · Ciclo escolar 2024-2025</p>
        </Card>
      )}
      <Card>
        <div style={{padding:"14px 20px",borderBottom:`1px solid ${C.border}`}}>
          <h3 style={{margin:0,fontSize:14,fontWeight:700,color:C.textMain}}>Historial de pagos</h3>
        </div>
        <DataTable columns={[
          {key:"concepto",label:"Concepto"},
          {key:"monto",   label:"Monto",   render:v=>`$${v.toLocaleString("es-MX")} MXN`},
          {key:"fecha",   label:"Fecha",   render:v=>new Date(v).toLocaleDateString("es-MX")},
          {key:"estatus", label:"Estatus", render:v=>v==="pagado"?<Badge tipo="activo"/>:<span style={{color:C.danger,fontWeight:700,fontSize:13}}>Pendiente</span>},
        ]} rows={HISTORIAL}/>
      </Card>
    </div>
  );
}

// ============================================================
// HORARIO DOCENTE
// ============================================================
function HorarioDocente() {
  const DIAS = ["Lunes","Martes","Miércoles","Jueves","Viernes"];
  const HORARIO_DOC = [
    {dia:"Lunes",    hora:"07:00–09:00",grupo:"MAT-3A",aula:"A-12",semestre:3},
    {dia:"Lunes",    hora:"09:00–11:00",grupo:"MAT-3B",aula:"A-14",semestre:3},
    {dia:"Martes",   hora:"07:00–09:00",grupo:"MAT-3A",aula:"A-12",semestre:3},
    {dia:"Miércoles",hora:"07:00–09:00",grupo:"MAT-3B",aula:"A-14",semestre:3},
    {dia:"Jueves",   hora:"07:00–09:00",grupo:"MAT-3A",aula:"A-12",semestre:3},
    {dia:"Viernes",  hora:"07:00–09:00",grupo:"MAT-3B",aula:"A-14",semestre:3},
  ];
  return (
    <div>
      <SectionHeader title="Mi Horario" subtitle="Periodo 2025-1"/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10}}>
        {DIAS.map(dia=>{
          const clases=HORARIO_DOC.filter(h=>h.dia===dia);
          return (
            <div key={dia}>
              <div style={{fontSize:13,fontWeight:700,color:C.textMuted,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:10,textAlign:"center"}}>{dia}</div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {clases.length===0?(
                  <div style={{padding:"14px 10px",borderRadius:8,background:C.gray100,textAlign:"center",fontSize:12,color:C.textMuted}}>Libre</div>
                ):clases.map((c,i)=>(
                  <div key={i} style={{padding:"12px 12px",borderRadius:8,background:"rgba(0,31,63,0.07)",border:`1.5px solid ${C.primary}30`,borderLeft:`4px solid ${C.primary}`}}>
                    <div style={{fontSize:11,color:C.primary,fontWeight:700,marginBottom:4}}>{c.hora}</div>
                    <div style={{fontSize:13,fontWeight:700,color:C.textMain,marginBottom:4,fontFamily:"monospace"}}>{c.grupo}</div>
                    <div style={{fontSize:11,color:C.textMuted,display:"flex",alignItems:"center",gap:4}}><AppIcon name="building" size={13}/>{c.aula}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// ROUTING TABLE
// ============================================================
const PAGE_LABELS = {
  dashboard:"Dashboard", alumnos:"Expedientes de Alumnos", docentes:"Docentes y Nómina",
  carreras:"Carreras", grupos:"Grupos", inscripciones:"Inscripciones",
  "calificaciones-admin":"Calificaciones", calificaciones:"Capturar Calificaciones",
  "mis-grupos":"Mis Grupos", "mis-materias":"Mis Materias", kardex:"Kardex Académico",
  pagos:"Pagos y Becas", horario:"Mi Horario", "horario-docente":"Mi Horario",
  avisos:"Tablero de Avisos",
};

function renderPage(page, state) {
  // Validar acceso por rol
  const rolesPermitidos = {
    // Admin puede acceder a todo
    admin: ["dashboard", "alumnos", "docentes", "carreras", "grupos", "inscripciones", "calificaciones-admin", "avisos"],
    // Docente puede acceder a su información y calificaciones
    docente: ["dashboard", "mis-grupos", "calificaciones", "horario-docente", "avisos"],
    // Alumno puede acceder solo a su información académica
    alumno: ["dashboard", "mis-materias", "kardex", "pagos", "horario", "avisos"]
  };

  const rolesDelUsuario = rolesPermitidos[state.user?.rol] || [];

  if (!rolesDelUsuario.includes(page)) {
    console.warn(`Acceso denegado: usuario ${state.user?.rol} intentó acceder a ${page}`);
    // Redirigir a dashboard si intenta acceder a una página no permitida
    return <Dashboard state={state}/>;
  }

  switch(page) {
    // Dashboard (todos los roles)
    case "dashboard":           return <Dashboard state={state}/>;
    
    // Alumno
    case "mis-materias":        return <MisMateriasPage/>;
    case "kardex":              return <KardexPage/>;
    case "pagos":               return <PagosPage user={state.user}/>;
    case "horario":             return <HorarioPage user={state.user}/>;
    
    // Docente
    case "mis-grupos":          return <MisGrupos/>;
    case "calificaciones":      return <CalificacionesDocente/>;
    case "horario-docente":     return <HorarioDocente/>;
    
    // Admin
    case "alumnos":             return <AlumnosPage/>;
    case "docentes":            return <DocentesPageFase1/>;
    case "carreras":            return <CarrerasPage/>;
    case "grupos":              return <GruposPageFase1/>;
    case "inscripciones":       return <InscripcionesPage/>;
    case "calificaciones-admin":return <CalificacionesAdmin/>;
    
    // Todos los roles
    case "avisos":              return <AvisosPage/>;
    
    default:                    return <Dashboard state={state}/>;
  }
}

// ============================================================
// HELPER: llamada autenticada al backend
// ────────────────────────────────────────────────────────────
function apiCall(method, path, body = null) {
  const token = localStorage.getItem('token') || localStorage.getItem('auth') || '';
  const opts = {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  };
  if (body) opts.body = JSON.stringify(body);
  return fetch(`http://localhost:3001/api${path}`, opts);
}

// ============================================================
//  1. ModalAsistencia
//     Abre desde "Ver Grupo" en la card de docente.
//     Carga alumnos del grupo, permite marcar estado y guarda
//     via POST /api/asistencia
// ============================================================
function ModalAsistencia({ grupoId, grupoClave, open, onClose }) {
  const toast = useToast();
  const [fecha, setFecha]         = useState(new Date().toISOString().split('T')[0]);
  const [alumnos, setAlumnos]     = useState([]);
  const [loading, setLoading]     = useState(false);
  const [saving, setSaving]       = useState(false);
  const [estados, setEstados]     = useState({});   // { alumno_id: estado }

  // ── Carga alumnos al abrir o al cambiar fecha ─────────────
  useEffect(() => {
    if (!open || !grupoId) return;
    let cancelled = false;
    setLoading(true);

    const cargar = async () => {
      try {
        const resp = await apiCall('GET', `/asistencia/${grupoId}/${fecha}`);
        if (resp.ok) {
          const data = await resp.json();
          if (!cancelled) {
            setAlumnos(data.alumnos);
            const init = {};
            data.alumnos.forEach(a => {
              init[a.alumno_id] = a.estado === 'sin_registro' ? 'presente' : a.estado;
            });
            setEstados(init);
          }
        } else {
          // Backend no disponible → usar datos mock
          const mock = (ALUMNOS_POR_GRUPO[grupoId] || []).map(a => ({
            alumno_id: a.id,
            nombre:    a.nombre,
            matricula: a.matricula,
            estado:    'presente',
          }));
          if (!cancelled) {
            setAlumnos(mock);
            const init = {};
            mock.forEach(a => { init[a.alumno_id] = 'presente'; });
            setEstados(init);
          }
        }
      } catch {
        // Fallback mock
        const mock = (ALUMNOS_POR_GRUPO[grupoId] || []).map(a => ({
          alumno_id: a.id,
          nombre:    a.nombre,
          matricula: a.matricula,
          estado:    'presente',
        }));
        if (!cancelled) {
          setAlumnos(mock);
          const init = {};
          mock.forEach(a => { init[a.alumno_id] = 'presente'; });
          setEstados(init);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    cargar();
    return () => { cancelled = true; };
  }, [open, grupoId, fecha]);

  // ── Marcar todos ──────────────────────────────────────────
  const marcarTodos = (estado) => {
    const next = {};
    alumnos.forEach(a => { next[a.alumno_id] = estado; });
    setEstados(next);
  };

  // ── Guardar ───────────────────────────────────────────────
  const guardar = async () => {
    setSaving(true);
    const registros = alumnos.map(a => ({
      alumno_id: a.alumno_id,
      estado:    estados[a.alumno_id] || 'presente',
    }));

    try {
      const resp = await apiCall('POST', '/asistencia', {
        grupo_id: grupoId,
        fecha,
        registros,
      });
      if (resp.ok) {
        toast('Asistencias guardadas correctamente');
        onClose();
      } else {
        const err = await resp.json().catch(() => ({}));
        toast(err.message || 'Error al guardar', 'error');
      }
    } catch {
      // Modo demo sin backend
      toast(`Asistencias del ${fecha} guardadas (demo)`, 'success');
      onClose();
    } finally {
      setSaving(false);
    }
  };

  // ── Colores por estado ────────────────────────────────────
  const OPCIONES = [
    { v: 'presente',    l: '✓ Presente',    bg: C.successBg,  bd: C.successBd,  c: C.success },
    { v: 'falta',       l: '✕ Falta',       bg: C.dangerBg,   bd: C.dangerBd,   c: C.danger  },
    { v: 'justificada', l: 'Justificada',  bg: C.warningBg,  bd: C.warningBd,  c: C.warning },
    { v: 'retardo',     l: 'Retardo',       bg: '#f0f4ff',    bd: '#93c5fd',     c: '#1d4ed8' },
  ];

  const conteo = (v) => Object.values(estados).filter(e => e === v).length;

  if (!open) return null;

  return (
    <div
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,15,31,0.62)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1100, padding: 16,
      }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        background: C.surface, borderRadius: 14, width: 820, maxWidth: '97vw',
        maxHeight: '92vh', display: 'flex', flexDirection: 'column',
        boxShadow: '0 28px 72px rgba(0,0,0,0.35)',
      }}>
        {/* Header */}
        <div style={{
          background: `linear-gradient(135deg, ${C.primary}, #1B5495)`,
          borderRadius: '14px 14px 0 0', padding: '16px 24px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#fff' }}>
              <AppIcon name="calendar" size={18}/> Pasar Asistencia — {grupoClave}
            </div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 2 }}>
              {pluralize(alumnos.length,"alumno","alumnos")} inscritos
            </div>
          </div>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff',
            width: 30, height: 30, borderRadius: '50%', cursor: 'pointer',
            fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>×</button>
        </div>

        {/* Toolbar */}
        <div style={{
          padding: '14px 22px', borderBottom: `1px solid ${C.border}`,
          display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end',
          background: C.surfaceAlt,
        }}>
          <div>
            <label style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 4 }}>
              Fecha de clase
            </label>
            <input
              type="date" value={fecha} onChange={e => setFecha(e.target.value)}
              style={{ padding: '8px 12px', border: `1.5px solid ${C.border}`, borderRadius: 7, fontSize: 14, fontFamily: 'inherit', color: C.textMain, background: C.white }}
            />
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {OPCIONES.map(o => (
              <button key={o.v} onClick={() => marcarTodos(o.v)} style={{
                padding: '7px 12px', borderRadius: 6, cursor: 'pointer', fontSize: 12,
                fontWeight: 600, fontFamily: 'inherit', background: o.bg,
                border: `1px solid ${o.bd}`, color: o.c,
              }}>
                Todos {o.l}
              </button>
            ))}
          </div>
          {/* Conteo rápido */}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
            {OPCIONES.map(o => (
              <div key={o.v} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: o.c }}>{conteo(o.v)}</div>
                <div style={{ fontSize: 10, color: C.textMuted, textTransform: 'uppercase' }}>{o.v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Lista */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 22px' }}>
          {loading ? (
            <div style={{ padding: 40, textAlign: 'center', color: C.textMuted }}>
              <div style={{ width: 24, height: 24, border: `2px solid ${C.primary}`, borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 10px', animation: 'spin 0.7s linear infinite' }} />
              Cargando alumnos…
            </div>
          ) : alumnos.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: C.textMuted }}>Sin alumnos en este grupo.</div>
          ) : alumnos.map((a, i) => {
            const est = estados[a.alumno_id] || 'presente';
            const opt = OPCIONES.find(o => o.v === est) || OPCIONES[0];
            return (
              <div key={a.alumno_id} style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '12px 0', borderBottom: `1px solid ${C.border}`,
                background: i % 2 === 0 ? 'transparent' : C.surfaceAlt + '44',
              }}>
                <AvatarCircle nombre={a.nombre} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: C.textMain }}>{a.nombre}</div>
                  <MatriculaBadge val={a.matricula} />
                </div>
                {/* Selector de estado */}
                <div style={{ display: 'flex', gap: 5 }}>
                  {OPCIONES.map(o => (
                    <button key={o.v} onClick={() => setEstados({ ...estados, [a.alumno_id]: o.v })}
                      style={{
                        padding: '6px 12px', borderRadius: 6, cursor: 'pointer',
                        fontSize: 12, fontWeight: 700, fontFamily: 'inherit',
                        background: est === o.v ? o.bg : 'transparent',
                        border: `1.5px solid ${est === o.v ? o.bd : C.border}`,
                        color: est === o.v ? o.c : C.textMuted,
                        transform: est === o.v ? 'scale(1.06)' : 'none',
                        transition: 'all 0.12s',
                      }}>
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div style={{
          padding: '14px 22px', borderTop: `1px solid ${C.border}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          background: C.surfaceAlt,
        }}>
          <span style={{ fontSize: 13, color: C.textMuted }}>
            {fecha} · {pluralize(alumnos.length,"alumno","alumnos")}
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn variant="ghost" onClick={onClose}>Cancelar</Btn>
            <Btn variant="accent" onClick={guardar} disabled={saving || loading}>
              {saving ? 'Guardando…' : <><AppIcon name="save" size={15}/> Guardar asistencias</>}
            </Btn>
          </div>
        </div>
      </div>
    </div>
  );
}


// ============================================================
//  2. ModalPlanEstudios
//     Abre desde "Ver Plan de Estudios" en la card de docente.
//     Carga el plan via GET /api/docentes/:id/plan
//     Permite editar materias via PUT /api/docentes/:id/plan
//     (solo admin puede editar; docentes solo ven)
// ============================================================
function ModalPlanEstudios({ docenteId, docenteNombre, open, onClose, userRol }) {
  const toast = useToast();
  const [data, setData]         = useState(null);   // { docente, grupos, materiasPorGrupo }
  const [loading, setLoading]   = useState(false);
  const [grupoSel, setGrupoSel] = useState(null);
  const [semSel, setSemSel]     = useState(null);
  const [editando, setEditando] = useState(null);   // materia en edición
  const [formEdit, setFormEdit] = useState({});
  const [saving, setSaving]     = useState(false);

  // ── Carga ─────────────────────────────────────────────────
  useEffect(() => {
    if (!open || !docenteId) return;
    let cancelled = false;
    setLoading(true);

    const cargar = async () => {
      try {
        const resp = await apiCall('GET', `/docentes/${docenteId}/plan`);
        if (resp.ok) {
          const d = await resp.json();
          if (!cancelled) {
            setData(d);
            if (d.grupos.length > 0) {
              setGrupoSel(d.grupos[0].id);
              setSemSel(d.grupos[0].semestre);
            }
          }
        } else {
          throw new Error('Backend no disponible');
        }
      } catch {
        // Fallback a datos mock
        const docente = DOCENTES_MOCK.find(d => d.id === docenteId) || {};
        const carreraId = CARRERAS.findIndex(c => c.especialidad === docente.especialidad) + 1 || 1;
        const gruposMock = GRUPOS_MOCK.filter(g => g.docente_id === docenteId);
        const materiasPorGrupo = {};
        gruposMock.forEach(g => {
          materiasPorGrupo[g.id] = MATERIAS_MAP[g.carrera_id]?.[g.semestre] || [];
        });
        if (!cancelled) {
          setData({ docente, grupos: gruposMock, materiasPorGrupo });
          if (gruposMock.length > 0) {
            setGrupoSel(gruposMock[0].id);
            setSemSel(gruposMock[0].semestre);
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    cargar();
    return () => { cancelled = true; };
  }, [open, docenteId]);

  // ── Editar materia ────────────────────────────────────────
  const abrirEdicion = (materia) => {
    setEditando(materia);
    setFormEdit({ ...materia });
  };

  const guardarEdicion = async () => {
    if (!formEdit.nombre?.trim()) { toast('El nombre es requerido', 'error'); return; }
    setSaving(true);
    try {
      const resp = await apiCall('PUT', `/docentes/${docenteId}/plan`, {
        materia_id: formEdit.id,
        nombre:     formEdit.nombre,
        horas:      formEdit.horas,
        creditos:   formEdit.creditos,
        tipo:       formEdit.tipo,
      });
      if (resp.ok) {
        // Actualizar localmente
        setData(prev => {
          const materias = { ...prev.materiasPorGrupo };
          Object.keys(materias).forEach(gid => {
            materias[gid] = materias[gid].map(m =>
              m.id === formEdit.id ? { ...m, ...formEdit } : m
            );
          });
          return { ...prev, materiasPorGrupo: materias };
        });
        toast('Materia actualizada correctamente');
        setEditando(null);
      } else {
        const err = await resp.json().catch(() => ({}));
        toast(err.message || 'Error al actualizar', 'error');
      }
    } catch {
      // Demo: actualización local
      setData(prev => {
        const materias = { ...prev.materiasPorGrupo };
        Object.keys(materias).forEach(gid => {
          materias[gid] = materias[gid].map(m =>
            m.id === formEdit.id ? { ...m, ...formEdit } : m
          );
        });
        return { ...prev, materiasPorGrupo: materias };
      });
      toast('Materia actualizada (demo)', 'success');
      setEditando(null);
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;
  const grupos = data?.grupos || [];
  const grupoActual = grupos.find(g => g.id === grupoSel);
  const materias = data?.materiasPorGrupo?.[grupoSel] || [];

  const colTipo = { comun: C.primary, especialidad: '#6b2d8b', practica: C.success };

  return (
    <div
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,15,31,0.62)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1100, padding: 16,
      }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        background: C.surface, borderRadius: 14, width: 860, maxWidth: '97vw',
        maxHeight: '92vh', display: 'flex', flexDirection: 'column',
        boxShadow: '0 28px 72px rgba(0,0,0,0.35)',
      }}>
        {/* Header */}
        <div style={{
          background: `linear-gradient(135deg, #6b2d8b, #4a1d6b)`,
          borderRadius: '14px 14px 0 0', padding: '16px 24px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#fff' }}>
              <AppIcon name="book" size={18}/> Plan de Estudios — {docenteNombre}
            </div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 2 }}>
              {userRol === 'admin' ? 'Vista y edición habilitada' : 'Solo lectura'}
            </div>
          </div>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff',
            width: 30, height: 30, borderRadius: '50%', cursor: 'pointer',
            fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>×</button>
        </div>

        {/* Selector de grupos */}
        {grupos.length > 1 && (
          <div style={{
            padding: '12px 22px', borderBottom: `1px solid ${C.border}`,
            background: C.surfaceAlt, display: 'flex', gap: 8, flexWrap: 'wrap',
          }}>
            <span style={{ fontSize: 12, color: C.textMuted, alignSelf: 'center', fontWeight: 600 }}>Grupo:</span>
            {grupos.map(g => (
              <button key={g.id} onClick={() => setGrupoSel(g.id)}
                style={{
                  padding: '6px 14px', borderRadius: 6, fontSize: 13, fontWeight: 700,
                  cursor: 'pointer', fontFamily: 'inherit', fontFamily: 'monospace',
                  background: grupoSel === g.id ? C.primary : 'transparent',
                  border: `1.5px solid ${grupoSel === g.id ? C.primary : C.border}`,
                  color: grupoSel === g.id ? '#fff' : C.textSub,
                }}>
                {g.clave} · {g.semestre}°
              </button>
            ))}
          </div>
        )}

        {/* Contenido */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {loading ? (
            <div style={{ padding: 40, textAlign: 'center', color: C.textMuted }}>
              <div style={{ width: 24, height: 24, border: `2px solid #6b2d8b`, borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 10px', animation: 'spin 0.7s linear infinite' }} />
              Cargando plan…
            </div>
          ) : (
            <>
              {/* Info del grupo */}
              {grupoActual && (
                <div style={{ padding: '12px 22px', background: '#f5eafd', borderBottom: `1px solid #e8d8f8` }}>
                  <span style={{ fontSize: 13, color: '#6b2d8b', fontWeight: 600 }}>
                    {CARRERAS.find(c => c.id === grupoActual.carrera_id)?.especialidad || 'Especialidad'}
                    &nbsp;·&nbsp; Semestre {grupoActual.semestre}
                    &nbsp;·&nbsp; Periodo {grupoActual.periodo}
                  </span>
                  <span style={{ fontSize: 13, color: '#6b2d8b', marginLeft: 16 }}>
                    {materias.length} materias &nbsp;|&nbsp; {materias.reduce((s, m) => s + m.creditos, 0).toFixed(1)} créditos
                  </span>
                </div>
              )}

              {/* Tabla de materias */}
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#6b2d8b' }}>
                    {['Materia', 'Tipo', 'Horas', 'Créditos', userRol === 'admin' ? 'Acciones' : ''].filter(Boolean).map(h => (
                      <th key={h} style={{ padding: '10px 18px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {materias.length === 0 ? (
                    <tr><td colSpan={5} style={{ padding: 32, textAlign: 'center', color: C.textMuted }}>Sin materias para este grupo.</td></tr>
                  ) : materias.map((m, i) => (
                    <tr key={m.id || i} style={{ background: i % 2 === 0 ? C.white : '#fdf9ff' }}>
                      <td style={{ padding: '12px 18px', fontSize: 13, color: C.textMain, borderBottom: `1px solid ${C.border}` }}>
                        {m.nombre}
                      </td>
                      <td style={{ padding: '12px 18px', borderBottom: `1px solid ${C.border}` }}>
                        <Badge tipo={m.tipo} />
                      </td>
                      <td style={{ padding: '12px 18px', fontSize: 13, color: C.textMain, borderBottom: `1px solid ${C.border}` }}>
                        {m.horas}h
                      </td>
                      <td style={{ padding: '12px 18px', fontSize: 13, color: C.textMain, borderBottom: `1px solid ${C.border}` }}>
                        {m.creditos}
                      </td>
                      {userRol === 'admin' && (
                        <td style={{ padding: '10px 18px', borderBottom: `1px solid ${C.border}` }}>
                          <button onClick={() => abrirEdicion(m)} style={{
                            background: 'transparent', border: `1.5px solid #6b2d8b`,
                            color: '#6b2d8b', borderRadius: 5, padding: '4px 12px',
                            fontSize: 12, cursor: 'pointer', fontWeight: 600,
                          }}>Editar</button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>

        <div style={{ padding: '12px 22px', borderTop: `1px solid ${C.border}`, textAlign: 'right', background: C.surfaceAlt }}>
          <Btn variant="ghost" onClick={onClose}>Cerrar</Btn>
        </div>
      </div>

      {/* Sub-modal de edición */}
      {editando && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200,
        }}
          onClick={e => e.target === e.currentTarget && setEditando(null)}
        >
          <div style={{ background: C.surface, borderRadius: 12, width: 480, padding: 28, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <h3 style={{ margin: '0 0 18px', fontSize: 15, fontWeight: 700, color: C.textMain, display:"flex", alignItems:"center", gap:8 }}><AppIcon name="pencil" size={16}/> Editar Materia</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Inp label="Nombre de la materia" value={formEdit.nombre || ''} onChange={e => setFormEdit({ ...formEdit, nombre: e.target.value })} required />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <Inp label="Horas" type="number" value={String(formEdit.horas || '')} onChange={e => setFormEdit({ ...formEdit, horas: Number(e.target.value) })} />
                <Inp label="Créditos" type="number" value={String(formEdit.creditos || '')} onChange={e => setFormEdit({ ...formEdit, creditos: Number(e.target.value) })} />
                <Sel label="Tipo" value={formEdit.tipo || 'comun'} onChange={e => setFormEdit({ ...formEdit, tipo: e.target.value })}
                  options={[{ value: 'comun', label: 'Común' }, { value: 'especialidad', label: 'Especialidad' }, { value: 'practica', label: 'Práctica' }]} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 20 }}>
              <Btn variant="ghost" onClick={() => setEditando(null)}>Cancelar</Btn>
              <Btn variant="primary" onClick={guardarEdicion} disabled={saving}>
                {saving ? 'Guardando…' : 'Guardar cambios'}
              </Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


// ============================================================
//  3. ModalFichaAlumno
//     Abre desde la tabla de alumnos en GrupoDetalleAdmin o AlumnosPage.
//     Muestra info personal, asistencias y calificaciones.
// ============================================================
function ModalFichaAlumno({ alumno, grupoId, open, onClose }) {
  const [detalle, setDetalle]   = useState(null);
  const [loading, setLoading]   = useState(false);
  const [tabDet, setTabDet]     = useState('info');

  useEffect(() => {
    if (!open || !alumno) return;
    let cancelled = false;
    setLoading(true);

    const cargar = async () => {
      try {
        const resp = await apiCall('GET', `/grupos/${grupoId}/alumno/${alumno.id || alumno.alumno_id}`);
        if (resp.ok) {
          const d = await resp.json();
          if (!cancelled) setDetalle(d);
        } else {
          throw new Error();
        }
      } catch {
        // Datos mock básicos
        if (!cancelled) setDetalle({ alumno, asistencias: [], calificaciones: [] });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    if (grupoId) cargar();
    else {
      // Sin grupoId, usar datos básicos
      setDetalle({ alumno, asistencias: [], calificaciones: [] });
      setLoading(false);
    }
    return () => { cancelled = true; };
  }, [open, alumno, grupoId]);

  if (!open) return null;
  const a = detalle?.alumno || alumno || {};

  const tabStyle = (t) => ({
    padding: '9px 18px', border: 'none', cursor: 'pointer', fontFamily: 'inherit',
    fontSize: 14, fontWeight: tabDet === t ? 700 : 500,
    color: tabDet === t ? C.primary : C.textMuted, background: 'transparent',
    borderBottom: tabDet === t ? `2px solid ${C.primary}` : '2px solid transparent',
    transition: 'all 0.12s',
  });

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,15,31,0.62)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, padding: 16 }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{ background: C.surface, borderRadius: 14, width: 720, maxWidth: '97vw', maxHeight: '92vh', display: 'flex', flexDirection: 'column', boxShadow: '0 28px 72px rgba(0,0,0,0.35)' }}>
        {/* Header con avatar */}
        <div style={{ background: `linear-gradient(135deg, ${C.primary}, #1B5495)`, borderRadius: '14px 14px 0 0', padding: '20px 26px', display: 'flex', gap: 16, alignItems: 'center' }}>
          <div style={{ width: 52, height: 52, borderRadius: '50%', background: C.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 900, color: C.textMain, flexShrink: 0 }}>
            {(a.nombre || '').split(' ').slice(0, 2).map(w => w[0]).join('')}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 17, fontWeight: 800, color: '#fff' }}>{a.nombre || '—'}</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 2 }}>
              {a.matricula} &nbsp;·&nbsp; {a.carrera || 'Matemáticas'} &nbsp;·&nbsp; {a.semestre}° Semestre
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff', width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: `1px solid ${C.border}`, paddingLeft: 4 }}>
          <button style={tabStyle('info')} onClick={() => setTabDet('info')}><AppIcon name="users" size={16}/> Información personal</button>
          {grupoId && <button style={tabStyle('asist')} onClick={() => setTabDet('asist')}><AppIcon name="calendar" size={16}/> Asistencias</button>}
          {grupoId && <button style={tabStyle('cals')} onClick={() => setTabDet('cals')}><AppIcon name="chart" size={16}/> Calificaciones</button>}
        </div>

        {/* Contenido tabs */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 26px' }}>
          {loading ? (
            <div style={{ padding: 40, textAlign: 'center', color: C.textMuted }}>
              <div style={{ width: 24, height: 24, border: `2px solid ${C.primary}`, borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 10px', animation: 'spin 0.7s linear infinite' }} />
              Cargando información…
            </div>
          ) : (
            <>
              {tabDet === 'info' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 24px' }}>
                  {[
                    ['Nombre completo',    a.nombre],
                    ['Matrícula',         a.matricula],
                    ['CURP',              a.curp || '—'],
                    ['Fecha de nacimiento', a.fecha_nacimiento ? new Date(a.fecha_nacimiento).toLocaleDateString('es-MX') : '—'],
                    ['Género',            { M: 'Masculino', F: 'Femenino', NB: 'No Binario' }[a.genero] || a.genero || '—'],
                    ['Correo electrónico', a.email],
                    ['Carrera',           a.carrera || 'Lic. Educación Secundaria'],
                    ['Semestre',          a.semestre ? `${a.semestre}°` : '—'],
                    ['Situación',         a.situacion || 'activo'],
                    ['Beca',              a.beca > 0 ? `$${Number(a.beca).toLocaleString('es-MX')} MXN` : 'Sin beca'],
                    ['Pagos al día',      a.pagos_al_dia ? 'Sí' : 'Pendiente'],
                  ].map(([k, v]) => (
                    <div key={k} style={{ padding: '10px 0', borderBottom: `1px solid ${C.border}` }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>{k}</div>
                      <div style={{ fontSize: 14, color: C.textMain, fontWeight: 500 }}>{v || '—'}</div>
                    </div>
                  ))}
                </div>
              )}

              {tabDet === 'asist' && (
                <div>
                  {(detalle?.asistencias || []).length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 32, color: C.textMuted }}>Sin registros de asistencia aún.</div>
                  ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ background: C.primary }}>
                          {['Fecha', 'Estado'].map(h => (
                            <th key={h} style={{ padding: '9px 14px', fontSize: 11, fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'left' }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(detalle.asistencias || []).map((r, i) => (
                          <tr key={i} style={{ background: i % 2 === 0 ? C.white : C.surfaceAlt }}>
                            <td style={{ padding: '10px 14px', fontSize: 13, color: C.textMain, borderBottom: `1px solid ${C.border}` }}>
                              {new Date(r.fecha).toLocaleDateString('es-MX', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                            </td>
                            <td style={{ padding: '10px 14px', borderBottom: `1px solid ${C.border}` }}>
                              <Badge tipo={r.estado} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {tabDet === 'cals' && (
                <div>
                  {(detalle?.calificaciones || []).length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 32, color: C.textMuted }}>Sin calificaciones capturadas aún.</div>
                  ) : (
                    <DataTable
                      columns={[
                        { key: 'materia', label: 'Materia' },
                        { key: 'parcial_1', label: 'P1', render: v => v ?? '—' },
                        { key: 'parcial_2', label: 'P2', render: v => v ?? '—' },
                        { key: 'parcial_3', label: 'P3', render: v => v ?? '—' },
                        { key: 'calificacion_final', label: 'Final', render: v => <strong style={{ color: v >= 6 ? C.success : C.danger }}>{v ?? '—'}</strong> },
                      ]}
                      rows={detalle.calificaciones}
                    />
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <div style={{ padding: '12px 22px', borderTop: `1px solid ${C.border}`, textAlign: 'right', background: C.surfaceAlt }}>
          <Btn variant="ghost" onClick={onClose}>Cerrar</Btn>
        </div>
      </div>
    </div>
  );
}


// ============================================================
//  4. GrupoDetalleAdmin
//     Reemplaza / extiende la vista de detalle de grupo.
//     Carga alumnos via GET /api/grupos/:id/alumnos (JOIN)
//     Muestra tabla con: nombre, matrícula, asistencia %, promedio, situación.
//     Abre modal de ficha individual (ModalFichaAlumno).
// ============================================================
function GrupoDetalleAdmin({ grupoId, onBack, state }) {
  const [data, setData]         = useState(null);
  const [loading, setLoading]   = useState(false);
  const [search, setSearch]     = useState('');
  const [alumnoSel, setAlumno]  = useState(null);
  const [modalFicha, setFicha]  = useState(false);

  useEffect(() => {
    if (!grupoId) return;
    let cancelled = false;
    setLoading(true);

    const cargar = async () => {
      try {
        const resp = await apiCall('GET', `/grupos/${grupoId}/alumnos`);
        if (resp.ok) {
          const d = await resp.json();
          if (!cancelled) setData(d);
        } else throw new Error();
      } catch {
        // Fallback mock
        const grupo = GRUPOS_MOCK.find(g => g.id === grupoId) || {};
        const alumnos = (ALUMNOS_POR_GRUPO[grupoId] || []).map(a => ({
          ...a,
          alumno_id: a.id,
          situacion: 'activo',
          pct_asistencia: null,
          promedio_general: null,
          carrera: CARRERAS.find(c => c.id === grupo.carrera_id)?.especialidad || '—',
          semestre: grupo.semestre,
        }));
        if (!cancelled) setData({ grupo, alumnos });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    cargar();
    return () => { cancelled = true; };
  }, [grupoId]);

  const grupo = data?.grupo || {};
  const carrera = CARRERAS.find(c => c.id === grupo.carrera_id);
  const docente = state.docentes.find(d => d.id === grupo.docente_id);

  const filtrados = (data?.alumnos || []).filter(a => {
    const t = search.toLowerCase();
    return !t || a.nombre?.toLowerCase().includes(t) || a.matricula?.toLowerCase().includes(t);
  });

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={onBack} style={{ background: 'transparent', border: `1px solid ${C.border}`, color: C.textSub, borderRadius: 7, padding: '7px 14px', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
          ← Volver a grupos
        </button>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: C.textMain }}>
            Grupo: <span style={{ fontFamily: 'monospace', color: C.primary }}>{grupo.clave || '…'}</span>
          </h1>
          <p style={{ margin: 0, fontSize: 13, color: C.textMuted }}>
            {carrera?.especialidad} · Semestre {grupo.semestre} · {grupo.periodo} · Docente: {docente?.nombre || '—'}
          </p>
        </div>
      </div>

      {/* Stats rápidas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 20 }}>
        <StatCard label="Alumnos inscritos" value={data?.alumnos?.length ?? '…'} icon="users" color={C.primary} />
        <StatCard label="Cupo máximo"       value={grupo.cupo ?? '—'}             icon="building" color="#1B5495" />
        <StatCard label="% Asistencia prom" value={
          data?.alumnos?.filter(a => a.pct_asistencia).length > 0
            ? (data.alumnos.reduce((s, a) => s + (a.pct_asistencia || 0), 0) / data.alumnos.filter(a => a.pct_asistencia).length).toFixed(1) + '%'
            : 'N/D'
        } icon="calendar" color={C.success} />
        <StatCard label="Promedio general"  value={
          data?.alumnos?.filter(a => a.promedio_general).length > 0
            ? (data.alumnos.reduce((s, a) => s + (a.promedio_general || 0), 0) / data.alumnos.filter(a => a.promedio_general).length).toFixed(2)
            : 'N/D'
        } icon="chart" color={C.accent} />
      </div>

      {/* Buscador */}
      <Card style={{ padding: '12px 18px', marginBottom: 14 }}>
        <Inp label="" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar alumno por nombre o matrícula…" />
      </Card>

      {/* Tabla con JOIN */}
      <Card style={{ overflow: 'hidden' }}>
        <div style={{ padding: '13px 18px', background: C.surfaceAlt, borderBottom: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: C.textMain }}>
            Alumnos inscritos · {filtrados.length} resultado{filtrados.length !== 1 ? 's' : ''}
          </span>
          <span style={{ fontSize: 12, color: C.textMuted }}>Datos con JOIN de asistencia y calificaciones</span>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: C.textMuted }}>
            <div style={{ width: 24, height: 24, border: `2px solid ${C.primary}`, borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 10px', animation: 'spin 0.7s linear infinite' }} />
            Cargando alumnos…
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: C.primary }}>
                {['Alumno', 'Matrícula', 'Situación', 'Asistencia', 'Promedio', 'Beca', 'Acciones'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', fontSize: 11, fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: h === 'Alumno' ? 'left' : 'center', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: C.textMuted }}>Sin alumnos que coincidan con la búsqueda.</td></tr>
              ) : filtrados.map((a, i) => {
                const pct = a.pct_asistencia;
                const pctColor = pct == null ? C.textMuted : pct >= 80 ? C.success : pct >= 60 ? C.warning : C.danger;
                const prom = a.promedio_general;
                const promColor = prom == null ? C.textMuted : prom >= 8 ? C.success : prom >= 6 ? C.warning : C.danger;
                return (
                  <tr key={a.id || a.alumno_id || i} style={{ background: i % 2 === 0 ? C.white : C.surfaceAlt }}>
                    <td style={{ padding: '12px 16px', borderBottom: `1px solid ${C.border}` }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <AvatarCircle nombre={a.nombre} />
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 600, color: C.textMain }}>{a.nombre}</div>
                          <div style={{ fontSize: 12, color: C.textMuted }}>{a.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: `1px solid ${C.border}`, textAlign: 'center' }}>
                      <MatriculaBadge val={a.matricula} />
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: `1px solid ${C.border}`, textAlign: 'center' }}>
                      <Badge tipo={a.situacion === 'activo' ? 'activo' : 'no_acreditada'} />
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: `1px solid ${C.border}`, textAlign: 'center' }}>
                      {pct != null ? (
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: pctColor }}>{pct}%</div>
                          <div style={{ fontSize: 11, color: C.textMuted }}>
                            {a.asist_presentes ?? 0}P · {a.asist_faltas ?? 0}F · {a.asist_justificadas ?? 0}J
                          </div>
                        </div>
                      ) : <span style={{ color: C.textMuted, fontSize: 12 }}>Sin datos</span>}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: `1px solid ${C.border}`, textAlign: 'center' }}>
                      {prom != null
                        ? <span style={{ fontSize: 15, fontWeight: 800, color: promColor }}>{prom}</span>
                        : <span style={{ color: C.textMuted, fontSize: 12 }}>Sin datos</span>}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: `1px solid ${C.border}`, textAlign: 'center' }}>
                      {(a.beca > 0)
                        ? <span style={{ fontSize: 12, fontWeight: 600, color: C.success, display:"inline-flex", alignItems:"center", gap:4 }}><AppIcon name="graduation" size={13}/>${Number(a.beca).toLocaleString('es-MX')}</span>
                        : <span style={{ color: C.textMuted, fontSize: 12 }}>—</span>}
                    </td>
                    <td style={{ padding: '10px 16px', borderBottom: `1px solid ${C.border}`, textAlign: 'center' }}>
                      <button
                        onClick={() => { setAlumno(a); setFicha(true); }}
                        style={{ background: 'transparent', border: `1.5px solid ${C.primary}`, color: C.primary, borderRadius: 5, padding: '4px 12px', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}
                      >
                        Ver ficha
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>

      {/* Modal ficha individual */}
      <ModalFichaAlumno
        alumno={alumnoSel}
        grupoId={grupoId}
        open={modalFicha}
        onClose={() => { setFicha(false); setAlumno(null); }}
      />
    </div>
  );
}


// ============================================================
//  5. GruposPageFase1  (reemplaza GruposPage en renderPage)
//     Añade: botón "Ver grupo" → GrupoDetalleAdmin
//     Mantiene: botón "Crear grupo"
// ============================================================
function GruposPageFase1() {
  const { state, dispatch } = useContext(AppCtx);
  const toast = useToast();
  const [modal, setModal]     = useState(false);
  const [detailId, setDetail] = useState(null);   // null = lista, número = detalle
  const [form, setForm]       = useState({ clave: '', carrera_id: '1', semestre: '1', docente_id: '1', periodo: '2025-1', cupo: '35' });

  const save = () => {
    if (!form.clave.trim()) { toast('Ingresa la clave del grupo', 'error'); return; }
    dispatch({ type: 'ADD_GRUPO', p: { id: Date.now(), ...form, carrera_id: Number(form.carrera_id), semestre: Number(form.semestre), docente_id: Number(form.docente_id), cupo: Number(form.cupo) } });
    toast(`Grupo ${form.clave} creado`);
    setModal(false);
  };

  // Si hay detalle seleccionado, mostrar GrupoDetalleAdmin
  if (detailId) {
    return (
      <GrupoDetalleAdmin
        grupoId={detailId}
        state={state}
        onBack={() => setDetail(null)}
      />
    );
  }

  return (
    <div>
      <SectionHeader
        title="Grupos"
        subtitle={`${state.grupos.length} grupos registrados`}
        action={<Btn variant="accent" icon="+" onClick={() => setModal(true)}>Crear grupo</Btn>}
      />

      {/* Cards de grupos con botón "Ver grupo" */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 20 }}>
        {state.grupos.map(g => {
          const car = CARRERAS.find(c => c.id === g.carrera_id);
          const doc = state.docentes.find(d => d.id === g.docente_id);
          const numAlumnos = (ALUMNOS_POR_GRUPO[g.id] || []).length;
          return (
            <Card key={g.id} style={{ padding: '20px 22px', borderTop: `3px solid ${C.primary}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontFamily: 'monospace', fontSize: 18, fontWeight: 900, color: C.primary }}>{g.clave}</span>
                <Badge tipo="activo" />
              </div>
              <div style={{ fontSize: 13, color: C.textSub, marginBottom: 2 }}>{car?.especialidad}</div>
              <div style={{ fontSize: 13, color: C.textMuted, marginBottom: 2 }}>Semestre {g.semestre} · {g.periodo}</div>
              <div style={{ fontSize: 13, color: C.textMuted, marginBottom: 12 }}>{doc?.nombre || '—'}</div>
              {/* Mini barra de ocupación */}
              <div style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: C.textMuted, marginBottom: 4 }}>
                  <span>{pluralize(numAlumnos,"alumno","alumnos")}</span>
                  <span>Cupo: {g.cupo}</span>
                </div>
                <div style={{ height: 5, background: C.border, borderRadius: 3 }}>
                  <div style={{ height: 5, width: `${Math.min(numAlumnos / g.cupo * 100, 100)}%`, background: C.primary, borderRadius: 3, transition: 'width 0.4s' }} />
                </div>
              </div>
              <Btn variant="primary" size="sm" fullWidth onClick={() => setDetail(g.id)}>
                <AppIcon name="users" size={16}/> Ver grupo y alumnos →
              </Btn>
            </Card>
          );
        })}
      </div>

      {/* Tabla resumen */}
      <Card>
        <DataTable
          columns={[
            { key: 'clave',      label: 'Clave',       render: v => <span style={{ fontFamily: 'monospace', fontWeight: 800, color: C.primary, fontSize: 14 }}>{v}</span> },
            { key: 'carrera_id', label: 'Especialidad', render: v => CARRERAS.find(c => c.id === v)?.especialidad || '—' },
            { key: 'semestre',   label: 'Semestre',     render: v => `${v}°` },
            { key: 'docente_id', label: 'Docente',      render: v => state.docentes.find(d => d.id === v)?.nombre || '—' },
            { key: 'periodo',    label: 'Periodo' },
            { key: 'cupo',       label: 'Cupo',         render: v => pluralize(v, 'alumno', 'alumnos') },
            { key: 'id',         label: 'Detalle',      render: (v) => <button onClick={() => setDetail(v)} style={{ background: 'transparent', border: `1.5px solid ${C.primary}`, color: C.primary, borderRadius: 5, padding: '4px 12px', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>Ver →</button> },
          ]}
          rows={state.grupos}
        />
      </Card>

      {/* Modal crear grupo */}
      <Modal title="Crear grupo" open={modal} onClose={() => setModal(false)}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Inp label="Clave del grupo" value={form.clave} onChange={e => setForm({ ...form, clave: e.target.value })} placeholder="MAT-3A" required />
            <Sel label="Periodo" value={form.periodo} onChange={e => setForm({ ...form, periodo: e.target.value })} options={['2025-1', '2025-2', '2026-1'].map(p => ({ value: p, label: p }))} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Sel label="Especialidad" value={form.carrera_id} onChange={e => setForm({ ...form, carrera_id: e.target.value })} options={CARRERAS.map(c => ({ value: String(c.id), label: c.especialidad }))} required />
            <Sel label="Semestre" value={form.semestre} onChange={e => setForm({ ...form, semestre: e.target.value })} options={[1, 2, 3, 4, 5, 6, 7, 8].map(s => ({ value: String(s), label: `${s}°` }))} />
          </div>
          <Sel label="Docente" value={form.docente_id} onChange={e => setForm({ ...form, docente_id: e.target.value })} options={state.docentes.map(d => ({ value: String(d.id), label: d.nombre }))} required />
          <Inp label="Cupo máximo" type="number" value={form.cupo} onChange={e => setForm({ ...form, cupo: e.target.value })} />
        </div>
        <ModalFooter onCancel={() => setModal(false)} onConfirm={save} confirmLabel="Crear grupo" />
      </Modal>
    </div>
  );
}


// ============================================================
//  6. DocentesPageFase1  (reemplaza DocentesPage en renderPage)
//     Añade botones: "Pasar Asistencia" y "Ver Plan"
// ============================================================
function DocentesPageFase1() {
  const { state, dispatch } = useContext(AppCtx);
  const toast  = useToast();
  const user   = state.user;

  // Modal estados
  const [asistModal, setAsist]     = useState({ open: false, grupoId: null, clave: '' });
  const [planModal, setPlan]       = useState({ open: false, docenteId: null, nombre: '' });
  const [modal, setModal]          = useState(false);
  const [editing, setEditing]      = useState(null);
  const [saving, setSaving]        = useState(false);
  const emptyForm = { nombre: '', email: '', clave: '', especialidad: 'Matemáticas', horas_asignadas: 12, sueldo: 16000 };
  const [form, setForm]            = useState(emptyForm);

  const openNew  = () => { setEditing(null); setForm(emptyForm); setModal(true); };
  const openEdit = (d) => { setEditing(d); setForm({...d}); setModal(true); };

  const save = async () => {
    if (!form.nombre.trim() || !form.email.trim() || !form.clave.trim()) {
      toast('Completa los campos requeridos', 'error'); return;
    }
    setSaving(true);
    const payload = { nombre: form.nombre.trim(), email: form.email.trim(), clave: form.clave.trim(), especialidad: form.especialidad, horas_semanales: Number(form.horas_asignadas), sueldo_mensual: Number(form.sueldo) };
    const token = localStorage.getItem('auth') || localStorage.getItem('token') || '';
    const url   = editing ? `http://localhost:3001/api/docentes/${editing.id}` : 'http://localhost:3001/api/docentes';
    try {
      const resp = await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
      const data = resp.ok ? await resp.json() : {};
      const d = { id: editing ? editing.id : (data.id || Date.now()), nombre: payload.nombre, email: payload.email, clave: payload.clave, especialidad: payload.especialidad, horas_asignadas: payload.horas_semanales, sueldo: payload.sueldo_mensual };
      dispatch({ type: editing ? 'UPD_DOCENTE' : 'ADD_DOCENTE', p: d });
      toast(editing ? 'Docente actualizado' : 'Docente registrado');
    } catch {
      toast('Error al conectar con el servidor', 'error');
    } finally {
      setSaving(false); setModal(false);
    }
  };

  const sueldoTotal = state.docentes.reduce((s, d) => s + Number(d.sueldo || 0), 0);

  // Para "Pasar Asistencia" desde la card de docente buscamos el primer grupo
  const primerGrupo = (docenteId) => GRUPOS_MOCK.find(g => g.docente_id === docenteId);

  return (
    <div>
      <SectionHeader title="Docentes y Nómina" subtitle={`${state.docentes.length} docentes registrados`}
        action={user?.rol === 'admin' ? <Btn variant="accent" icon="+" onClick={openNew}>Registrar docente</Btn> : null} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard label="Total docentes"  value={state.docentes.length}                                     icon="teacher" color={C.primary} />
        <StatCard label="Horas totales"   value={state.docentes.reduce((s, d) => s + (d.horas_asignadas || 0), 0)} icon="clock" color="#1B5495" sub="por semana" />
        <StatCard label="Nómina mensual"  value={new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(sueldoTotal)}                 icon="banknote" color={C.success} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
        {state.docentes.map(d => {
          const grupo = primerGrupo(d.id);
          return (
            <Card key={d.id} style={{ padding: '20px 22px', borderTop: '3px solid #1B5495', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <AvatarCircle nombre={d.nombre} color="#1B5495" bg="#ebf3ff" />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: C.textMain }}>{d.nombre}</div>
                  <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 5, background: '#ebf3ff', color: '#1B5495', fontSize: 11, fontWeight: 700, fontFamily: 'monospace' }}>{d.clave}</span>
                </div>
              </div>
              <div style={{ fontSize: 13, color: C.textSub, marginBottom: 3 }}><b>Especialidad:</b> {d.especialidad}</div>
              <div style={{ fontSize: 13, color: C.textSub, marginBottom: 3 }}><b>Horas:</b> {d.horas_asignadas}h/sem</div>
              <div style={{ fontSize: 13, color: C.textSub, marginBottom: 14 }}><b>Sueldo:</b> {new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(d.sueldo || 0)}/mes</div>

              {/* Botones de acción NUEVOS */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 'auto' }}>
                {/* Pasar Asistencia */}
                {grupo && (
                  <button
                    onClick={() => setAsist({ open: true, grupoId: grupo.id, clave: grupo.clave })}
                    style={{
                      padding: '8px 14px', borderRadius: 7, cursor: 'pointer', fontFamily: 'inherit',
                      fontSize: 13, fontWeight: 700, textAlign: 'left',
                      background: C.successBg, border: `1.5px solid ${C.successBd}`, color: C.success,
                      display: 'flex', alignItems: 'center', gap: 8,
                    }}>
                    <AppIcon name="calendar" size={18}/> Pasar Asistencia — <span style={{ fontFamily: 'monospace' }}>{grupo.clave}</span>
                  </button>
                )}
                {/* Ver Plan de Estudios */}
                <button
                  onClick={() => setPlan({ open: true, docenteId: d.id, nombre: d.nombre })}
                  style={{
                    padding: '8px 14px', borderRadius: 7, cursor: 'pointer', fontFamily: 'inherit',
                    fontSize: 13, fontWeight: 700, textAlign: 'left',
                    background: '#f5eafd', border: '1.5px solid #d8b4fe', color: '#6b2d8b',
                    display: 'flex', alignItems: 'center', gap: 8,
                  }}>
                  <AppIcon name="book" size={16}/> Ver Plan de Estudios
                </button>
                {/* Editar (solo admin) */}
                {user?.rol === 'admin' && (
                  <button onClick={() => openEdit(d)} style={{ background: 'transparent', border: `1.5px solid ${C.primary}`, color: C.primary, borderRadius: 7, padding: '7px 14px', fontSize: 12, cursor: 'pointer', fontWeight: 600, fontFamily: 'inherit' }}>
                    <AppIcon name="pencil" size={15}/> Editar docente
                  </button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Modal registrar / editar docente */}
      <Modal title={editing ? 'Editar docente' : 'Registrar docente'} open={modal} onClose={() => setModal(false)}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Inp label="Nombre completo"       value={form.nombre}           onChange={e=>setForm({...form,nombre:e.target.value})}           required placeholder="Mtra./Dr. Nombre Apellido"/>
          <Inp label="Correo institucional" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}            required placeholder="docente@ensem.edu.mx"/>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Inp label="Clave docente" value={form.clave}    onChange={e=>setForm({...form,clave:e.target.value})}    required placeholder="DOC-006"/>
            <Sel label="Especialidad"  value={form.especialidad} onChange={e=>setForm({...form,especialidad:e.target.value})}
              options={CARRERAS.map(c=>({value:c.especialidad,label:c.especialidad}))}/>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Inp label="Horas semanales" type="number" value={String(form.horas_asignadas)} onChange={e=>setForm({...form,horas_asignadas:e.target.value})}/>
            <Inp label="Sueldo mensual (MXN)" type="number" value={String(form.sueldo)}    onChange={e=>setForm({...form,sueldo:e.target.value})}/>
          </div>
        </div>
        <ModalFooter onCancel={()=>setModal(false)} onConfirm={save} loading={saving} confirmLabel={editing?"Guardar cambios":"Registrar"}/>
      </Modal>

      {/* Modal Asistencia */}
      <ModalAsistencia
        grupoId={asistModal.grupoId}
        grupoClave={asistModal.clave}
        open={asistModal.open}
        onClose={() => setAsist({ open: false, grupoId: null, clave: '' })}
      />

      {/* Modal Plan de Estudios */}
      <ModalPlanEstudios
        docenteId={planModal.docenteId}
        docenteNombre={planModal.nombre}
        open={planModal.open}
        onClose={() => setPlan({ open: false, docenteId: null, nombre: '' })}
        userRol={user?.rol}
      />
    </div>
  );
}

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================
function Sistema() {
  const navigate = useNavigate();
  const [state,dispatch] = useReducer(reducer, null, getInitState);
  const [page,setPage]   = useState("dashboard");
  const [mobileNavOpen,setMobileNavOpen] = useState(false);
  const [welcome,setWelcome]   = useState(false);
  const [pendingUser,setPendingUser] = useState(null);
  const [asistModal, setAsistModal] = useState({ open: false, grupoId: null, clave: '' });
  const [planModal, setPlanModal]   = useState({ open: false, docenteId: null, nombre: '' });
  const [alumnoSel, setAlumnoSel]   = useState(null);
  const [modalFicha, setModalFicha] = useState(false);

  // ── Protección de ruta + validación de token ─────────────────────
  useEffect(()=>{
    const token   = localStorage.getItem("token") || localStorage.getItem("auth") || "";
    const userRaw = localStorage.getItem("user");

    // Rechazar tokens inválidos: booleano stringificado, "1" o vacío
    const tokenInvalido = !token || token === "1" || token === "true" || token === "false";

    if (tokenInvalido || !userRaw) {
      localStorage.removeItem("token");
      localStorage.removeItem("auth");
      localStorage.removeItem("user");
      navigate("/");
      return;
    }
    try {
      const u = JSON.parse(userRaw);
      if (!u?.rol || !["admin","docente","alumno"].includes(u.rol)) {
        localStorage.clear();
        navigate("/");
      }
    } catch(_) {
      localStorage.clear();
      navigate("/");
    }
  },[navigate]);

  // ── Helper: cabeceras autenticadas para fetch ─────────────────────
  // Usar siempre este helper para que nunca se envíe "Bearer true"
  const authHeaders = useCallback(() => {
    const token = localStorage.getItem("token") || localStorage.getItem("auth") || "";
    if (!token || token === "1" || token === "true") {
      console.error("[SIENSEM] authHeaders: token inválido detectado. Limpiando sesión.");
      localStorage.clear();
      navigate("/");
      return {};
    }
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  }, [navigate]);

  // ── Carga inicial de datos reales desde backend ───────────────────
  useEffect(()=>{
    if (!state.user) return;

    const cargarDocentes = async () => {
      try {
        const headers = authHeaders();
        if (!headers["Authorization"]) return;  // sesión inválida, ya redirigido

        const resp = await fetch("http://localhost:3001/api/docentes", { headers });

        if (resp.status === 401) {
          console.warn("[SIENSEM] Token rechazado por el servidor (401). Cerrando sesión.");
          localStorage.clear();
          navigate("/");
          return;
        }
        if (!resp.ok) return;  // servidor caído, se usan los mock data

        const data = await resp.json();
        if (Array.isArray(data) && data.length > 0) {
          dispatch({ type: "SET_DOCENTES", p: data });
        }
      } catch(e) {
        // Backend no disponible en este momento — se mantienen los datos locales
      }
    };

    cargarDocentes();
  },[state.user, authHeaders, navigate]);

  const handleDispatch = useCallback((action)=>{
    dispatch(action);
    if (action.type==="NOTIFY") setTimeout(()=>dispatch({type:"CLEAR_NOTIFY"}),3500);
  },[]);

  const handleLogin = useCallback((user)=>{
    setPendingUser(user); setWelcome(true);
  },[]);

  const handleWelcomeDone = useCallback(()=>{
    setWelcome(false);
    dispatch({type:"LOGIN",p:pendingUser});
    setPage("dashboard");
  },[pendingUser]);

  const handleLogout = useCallback(()=>{
    // Limpiar todas las claves de sesión para no conservar valores de autenticación inválidos.
    localStorage.removeItem("token");
    localStorage.removeItem("auth");
    localStorage.removeItem("user");
    dispatch({ type:"LOGOUT" });
    navigate("/");
  },[navigate]);

  if (welcome && pendingUser) return <WelcomeOverlay user={pendingUser} onDone={handleWelcomeDone}/>;

  // Guardar usuario en estado si venía de localStorage y no está en state
  const user = state.user;
  if (!user) return null;

  return (
    <AppCtx.Provider value={{ state, dispatch:handleDispatch }}>
      <style>{GLOBAL_CSS}</style>
      <div className="system-app" style={{fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",background:C.bg,minHeight:"100vh"}}>
        <Sidebar page={page} onNav={setPage} user={user} onLogout={handleLogout} open={mobileNavOpen} onClose={()=>setMobileNavOpen(false)}/>
        {mobileNavOpen && <button className="system-sidebar-backdrop" type="button" aria-label="Cerrar menú" onClick={()=>setMobileNavOpen(false)}/>}
        <div className="system-content" style={{marginLeft:228,minHeight:"100vh",display:"flex",flexDirection:"column"}}>
          <Navbar label={PAGE_LABELS[page]||"Sistema"} user={user} onMenuClick={()=>setMobileNavOpen(!mobileNavOpen)} mobileMenuOpen={mobileNavOpen}/>
          <main className="system-main" style={{flex:1,padding:"26px 30px",maxWidth:1300}}>
            {renderPage(page, state)}
          </main>
          <footer className="system-footer" style={{padding:"11px 30px",borderTop:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:12,color:C.textMuted}}>© {new Date().getFullYear()} E.N.S.E.M. — Sistema de Control Escolar · Plan 2022</span>
            <span style={{fontSize:12,color:C.textMuted}}>Formemos hombres que forjen pueblos</span>
          </footer>
        </div>
        <Toast msg={state.notification} onClose={()=>dispatch({type:"CLEAR_NOTIFY"})}/>
      </div>
    </AppCtx.Provider>
  );
}

export default Sistema;