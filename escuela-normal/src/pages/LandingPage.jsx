import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle, Award, Banknote, BookOpen, Building2, CalendarDays,
  ChartColumn, CheckCircle2, ClipboardList, Clock3, CreditCard, Dna,
  FileText, FlaskConical, Globe2, GraduationCap, Languages, LockKeyhole,
  LogIn, Mail, MapPin, Megaphone, MessageCircle, Phone, Search, Users,
  BriefcaseBusiness, Menu, X,
} from "lucide-react";
import logoEnsem from './logo_ensem.png';

// ============================================================
// PALETA Y TOKENS DE DISEÑO
// ============================================================
const T = {
  navy:      "#001F3F",
  navyMd:    "#002a55",
  navyLt:    "#003875",
  navyFade:  "rgba(0,31,63,0.92)",
  gold:      "#E6D690",
  goldLt:    "#f5edbc",
  goldDk:    "#c8ba70",
  mustard:   "#FFCC00",
  mustardDk: "#e6b800",
  mustardLt: "#ffe033",
  black:     "#000000",
  white:     "#FFFFFF",
  gray50:    "#F8F9FA",
  gray100:   "#EFF1F5",
  gray200:   "#D8DCE5",
  gray400:   "#8B96A8",
  gray600:   "#4A5568",
  text:      "#0D1B2A",
  textSub:   "#3D5166",
  textMuted: "#7A8FA6",
};

const ICONS = {
  alert: AlertTriangle,
  award: Award,
  banknote: Banknote,
  book: BookOpen,
  building: Building2,
  calendar: CalendarDays,
  chart: ChartColumn,
  check: CheckCircle2,
  clipboard: ClipboardList,
  clock: Clock3,
  creditCard: CreditCard,
  dna: Dna,
  file: FileText,
  flask: FlaskConical,
  globe: Globe2,
  graduation: GraduationCap,
  languages: Languages,
  lock: LockKeyhole,
  login: LogIn,
  mail: Mail,
  megaphone: Megaphone,
  message: MessageCircle,
  phone: Phone,
  pin: MapPin,
  search: Search,
  users: Users,
  briefcase: BriefcaseBusiness,
};

function AppIcon({ name, size = 18, ...props }) {
  const IconComponent = ICONS[name] || FileText;
  return <IconComponent size={size} aria-hidden="true" {...props} />;
}

// ============================================================
// DATOS INSTITUCIONALES
// ============================================================
const ESPECIALIDADES = [
  {
    id: 1, icon: "flask", color: "#1a4a8a", bg: "#e8f0fb",
    nombre: "Matemáticas",
    desc: "Forma docentes especializados en el pensamiento lógico-matemático para educación secundaria, con enfoque en didáctica activa y resolución de problemas.",
    perfil: "Analítico, lógico, apasionado por la enseñanza.",
    campo: "Educación secundaria pública y privada.",
    semestres: {
      1: ["Bases filosóficas del sistema educativo mexicano","Estrategias para el estudio y la comunicación I","Introducción a la enseñanza de las matemáticas","Desarrollo de los adolescentes I","Escuela y contexto social"],
      2: ["La educación en el desarrollo histórico de México I","Los números y sus relaciones","Desarrollo de los adolescentes II","Observación del proceso escolar"],
      3: ["La educación en el desarrollo histórico de México II","Pensamiento algebraico","Desarrollo de los adolescentes III","Observación y práctica docente I"],
      4: ["Seminario de historia de la pedagogía I","Figuras y cuerpos geométricos","Desarrollo de los adolescentes IV","Observación y práctica docente II"],
      5: ["Seminario de historia de la pedagogía II","Medición y cálculo geométrico","Atención a adolescentes en situaciones de riesgo","Observación y práctica docente III"],
      6: ["Tecnología y didáctica de las matemáticas","Procesos cognitivos y cambio conceptual","Observación y práctica docente IV"],
      7: ["Taller de diseño de propuestas didácticas I","Trabajo docente I"],
      8: ["Taller de diseño de propuestas didácticas II","Trabajo docente II"],
    }
  },
  {
    id: 2, icon: "book", color: "#6b2d8b", bg: "#f3eaf9",
    nombre: "Español",
    desc: "Prepara maestros en lenguaje, literatura y comunicación con capacidad para desarrollar competencias lectoras y escritas en adolescentes.",
    perfil: "Comunicativo, creativo, amante de la lectura.",
    campo: "Asignaturas de Español en educación secundaria.",
    semestres: {
      1: ["Bases filosóficas del sistema educativo mexicano","Estrategias para el estudio y la comunicación I","Introducción a la enseñanza de Español","Desarrollo de los adolescentes I","Escuela y contexto social"],
      2: ["La educación en el desarrollo histórico de México I","Análisis de textos","Desarrollo de los adolescentes II","Observación del proceso escolar"],
      3: ["La educación en el desarrollo histórico de México II","Estrategias didácticas para comprensión y producción de textos","Desarrollo de los adolescentes III","Observación y práctica docente I"],
      4: ["Seminario de historia de la pedagogía I","Análisis de textos expositivos","Desarrollo de los adolescentes IV","Observación y práctica docente II"],
      5: ["Seminario de historia de la pedagogía II","Análisis de textos narrativos y poéticos","Atención a adolescentes en situaciones de riesgo","Observación y práctica docente III"],
      6: ["Variación lingüística","Análisis de textos argumentativos","Observación y práctica docente IV"],
      7: ["Taller de diseño de propuestas didácticas I","Trabajo docente I"],
      8: ["Taller de diseño de propuestas didácticas II","Trabajo docente II"],
    }
  },
  {
    id: 3, icon: "globe", color: "#8a1a1a", bg: "#faeaea",
    nombre: "Historia",
    desc: "Forma docentes con sólida formación historiográfica, pensamiento crítico y herramientas para enseñar el pasado de forma significativa.",
    perfil: "Crítico, investigador, apasionado por el conocimiento histórico.",
    campo: "Historia universal y de México en secundaria.",
    semestres: {
      1: ["Bases filosóficas del sistema educativo mexicano","Estrategias para el estudio y la comunicación I","Introducción a la enseñanza de la Historia","Desarrollo de los adolescentes I","Escuela y contexto social"],
      2: ["La educación en el desarrollo histórico de México I","Historia universal I (Prehistoria al siglo XVII)","Desarrollo de los adolescentes II","Observación del proceso escolar"],
      3: ["La educación en el desarrollo histórico de México II","Historia universal II (siglos XVIII–XX)","Desarrollo de los adolescentes III","Observación y práctica docente I"],
      4: ["Seminario de historia de la pedagogía I","Historia de México I (prehispánica y colonial)","Desarrollo de los adolescentes IV","Observación y práctica docente II"],
      5: ["Seminario de historia de la pedagogía II","Historia de México II (siglo XIX)","Atención a adolescentes en situaciones de riesgo","Observación y práctica docente III"],
      6: ["Seminario de temas selectos de historia universal","Historia de México III (siglo XX)","Observación y práctica docente IV"],
      7: ["Taller de diseño de propuestas didácticas I","Trabajo docente I"],
      8: ["Taller de diseño de propuestas didácticas II","Trabajo docente II"],
    }
  },
  {
    id: 4, icon: "dna", color: "#1a6b3a", bg: "#e8f7ee",
    nombre: "Biología",
    desc: "Prepara docentes con conocimiento profundo de las ciencias de la vida, educación ambiental y metodología científica aplicada al aula.",
    perfil: "Curioso, científico, comprometido con el medio ambiente.",
    campo: "Ciencias naturales y biología en secundaria.",
    semestres: {
      1: ["Bases filosóficas del sistema educativo mexicano","Estrategias para el estudio y la comunicación I","Introducción a la enseñanza de la Biología","Desarrollo de los adolescentes I","Escuela y contexto social"],
      2: ["La educación en el desarrollo histórico de México I","La ciencia de la vida","Desarrollo de los adolescentes II","Observación del proceso escolar"],
      3: ["La educación en el desarrollo histórico de México II","Procesos vitales: estructura y funciones","Desarrollo de los adolescentes III","Observación y práctica docente I"],
      4: ["Seminario de historia de la pedagogía I","Biología I: microorganismos y hongos","Organización molecular y celular de la vida","Observación y práctica docente II"],
      5: ["Seminario de historia de la pedagogía II","Biología II: diversidad de las plantas","Procesos cognitivos en ciencias","Los seres vivos y su ambiente: ecología","Observación y práctica docente III"],
      6: ["Seminario de historia de las ciencias","Biología III: diversidad de los animales","Educación ambiental y para la salud","Continuidad de la vida: variación y herencia","Observación y práctica docente IV"],
      7: ["Taller de diseño de propuestas didácticas I","Trabajo docente I"],
      8: ["Taller de diseño de propuestas didácticas II","Trabajo docente II"],
    }
  },
  {
    id: 5, icon: "languages", color: "#7a5c1a", bg: "#fdf6e3",
    nombre: "Inglés",
    desc: "Forma docentes bilingües capaces de enseñar inglés con metodologías comunicativas actuales y comprensión intercultural.",
    perfil: "Bilingüe, comunicativo, con vocación intercultural.",
    campo: "Lengua extranjera inglés en educación secundaria.",
    semestres: {
      1: ["Bases filosóficas del sistema educativo mexicano","Estrategias para el estudio y la comunicación I","Introducción a la enseñanza de Lengua Extranjera","Desarrollo de los adolescentes I","Escuela y contexto social"],
      2: ["La educación en el desarrollo histórico de México I","Inglés I","Desarrollo de los adolescentes II","Observación del proceso escolar"],
      3: ["La educación en el desarrollo histórico de México II","Inglés II","Desarrollo de los adolescentes III","Observación y práctica docente I"],
      4: ["Seminario de historia de la pedagogía I","Inglés III","Desarrollo de los adolescentes IV","Observación y práctica docente II"],
      5: ["Seminario de historia de la pedagogía II","Inglés IV","Atención a adolescentes en situaciones de riesgo","Observación y práctica docente III"],
      6: ["Evolución histórica de la lengua inglesa","Gramática comparada inglés-español","Observación y práctica docente IV"],
      7: ["Taller de diseño de propuestas didácticas I","Trabajo docente I"],
      8: ["Taller de diseño de propuestas didácticas II","Trabajo docente II"],
    }
  },
];

const FAQ_ITEMS = [
  { q: "¿Cómo puedo recuperar mi contraseña del sistema SIENSEM?", a: "Ingresa a SIENSEM y selecciona '¿Olvidaste tu contraseña?'. Recibirás un enlace de recuperación en tu correo institucional (@ensem.edu.mx). Si no tienes acceso al correo, acude a Control Escolar con identificación oficial." },
  { q: "¿Cómo puedo solicitar una constancia de estudios?", a: "Descarga el formato en la sección de Trámites, llénalo y entregarlo en ventanilla de Control Escolar. El tiempo de entrega es de 3 a 5 días hábiles. También puedes solicitarlo por correo a controlescolar@ensem.edu.mx." },
  { q: "¿Cuándo son las fechas de reinscripción?", a: "Las fechas de reinscripción se publican cada semestre en el Calendario Escolar y en el portal. Generalmente se realizan 2 semanas antes del inicio del semestre. Consulta el calendario actualizado en esta página." },
  { q: "¿Cómo puedo ver mis calificaciones?", a: "Accede a SIENSEM con tu correo institucional y contraseña asignada. En el menú lateral, selecciona 'Mis Materias' o 'Kardex' para consultar tu historial académico completo." },
  { q: "¿Cuáles son los requisitos de titulación?", a: "Para titularte necesitas: haber acreditado el 100% de créditos, presentar Trabajo Recepcional, aprobar el examen profesional, cumplir con Servicio Social (480 horas), y no tener adeudos en biblioteca ni administrativos." },
  { q: "¿Cómo realizo mi Servicio Social?", a: "El Servicio Social se realiza a partir del 5° semestre. Descarga el formato de solicitud, elige una institución receptora, y entrega los documentos en Control Escolar. Se emite carta de presentación en 5 días hábiles." },
];

const TRAMITES = [
  { id: 1, icono: "clipboard", titulo: "Titulación", items: ["Acreditar el 100% de créditos del plan","Elaborar y defender Trabajo Recepcional","Aprobar examen profesional ante jurado","Cumplir 480 horas de Servicio Social","No tener adeudos en biblioteca ni administrativos","Tramitar certificado de estudios completos"] },
  { id: 2, icono: "users", titulo: "Servicio Social", items: ["Haber cursado el 70% de los créditos","Descargar y llenar formato SS-01","Seleccionar institución receptora registrada","Entregar documentos en Control Escolar","Carta de presentación lista en 5 días hábiles","Entregar informe final al término de 6 meses"] },
];

const CONTACTO = [
  { nombre: "Dirección General", cargo: "Lic. Roberto Gutiérrez Vega", tel: "(722) 215-4060", email: "direccion@ensem.edu.mx" },
  { nombre: "Control Escolar", cargo: "Dpto. de Servicios Escolares", tel: "(722) 215-4061", email: "controlescolar@ensem.edu.mx" },
  { nombre: "Subdirección Académica", cargo: "Mtra. Laura Jiménez Soto", tel: "(722) 215-4062", email: "academica@ensem.edu.mx" },
  { nombre: "Admisiones y Convocatorias", cargo: "Dpto. de Planeación", tel: "(722) 215-4063", email: "admisiones@ensem.edu.mx" },
];

const SEARCH_SUGGESTIONS = [
  "Calificaciones","Calendario escolar","Calendario de exámenes","Constancia de estudios",
  "Convocatoria de ingreso","Control escolar","Créditos académicos","Kardex","Plan de estudios",
  "Reinscripción","Servicio social","Titulación","Beca Benito Juárez","Inglés","Matemáticas",
  "Historia","Biología","Español","SIENSEM","Contraseña","Asistencias","Docentes",
];

// ============================================================
// ESTILOS GLOBALES
// ============================================================
const GLOBALS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body { font-family: 'DM Sans', sans-serif; background: #fff; color: ${T.text}; overflow-x: hidden; }
  :root {
    --navy: #001F3F;
    --mustard: #FFCC00;
    --gold: #E6D690;
    --text: #0D1B2A;
  }
  @keyframes fadeUp { from { opacity:0; transform:translateY(28px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  @keyframes slideRight { from { opacity:0; transform:translateX(-24px); } to { opacity:1; transform:translateX(0); } }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.6} }
  @keyframes marquee { from{transform:translateX(0)} to{transform:translateX(-50%)} }
  @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
  @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
  @keyframes scalePop { from{transform:scale(0.95);opacity:0} to{transform:scale(1);opacity:1} }
  .anim-fadeup { animation: fadeUp 0.6s ease both; }
  .anim-fadein { animation: fadeIn 0.5s ease both; }
  .hero-title { font-family:'Playfair Display',serif; }
  section { scroll-margin-top: 72px; }
`;

// ============================================================
// HELPER: usar IntersectionObserver para animaciones on-scroll
// ============================================================
function useReveal(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

// ============================================================
// LOGO ENSEM
// ============================================================
function EnsemLogo({ size = 40, light = false }) {
  return (
    <img 
      src={logoEnsem} 
      alt="Logo ENSEM" 
      style={{ width: size, height: size, objectFit: 'contain' }}
    />
  );
}


// ============================================================
// NAVBAR
// ============================================================
const NAV_MENUS = {
  aspirantes: {
    label: "Aspirantes",
    items: [
      { icon: "megaphone", label: "Convocatorias", href: "#convocatoria" },
      { icon: "graduation", label: "Oferta académica", href: "#especialidades" },
      { icon: "clipboard", label: "Requisitos de ingreso", href: "#tramites" },
      { icon: "banknote", label: "Costos y becas", href: "#contacto" },
    ]
  },
  alumnos: {
    label: "Alumnos",
    items: [
      { icon: "calendar", label: "Calendario escolar", href: "#hero" },
      { icon: "lock", label: "Acceso a SIENSEM", href: "#siensem" },
      { icon: "award", label: "Becas", href: "#contacto" },
      { icon: "users", label: "Servicio social", href: "#tramites" },
    ]
  },
  docentes: {
    label: "Docentes",
    items: [
      { icon: "book", label: "Carga académica", href: "#siensem" },
      { icon: "check", label: "Listas de asistencia", href: "#siensem" },
      { icon: "book", label: "Recursos pedagógicos", href: "#siensem" },
    ]
  },
  egresados: {
    label: "Egresados",
    items: [
      { icon: "briefcase", label: "Bolsa de trabajo", href: "#contacto" },
      { icon: "graduation", label: "Titulación", href: "#tramites" },
      { icon: "chart", label: "Seguimiento egresados", href: "#contacto" },
    ]
  },
};

function Navbar({ onLoginClick }) {
  const [scrolled, setScrolled] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setActiveMenu(null); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <header className="landing-navbar" style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 500,
      background: scrolled ? T.navyFade : "transparent",
      backdropFilter: scrolled ? "blur(12px)" : "none",
      borderBottom: scrolled ? `1px solid rgba(255,255,255,0.08)` : "none",
      transition: "all 0.3s ease",
    }}>
      <div className="landing-navbar-inner" style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 72 }}>
        {/* Logo */}
        <a href="#" style={{ display: "flex", alignItems: "center", gap: 12, textDecoration: "none" }}>
          <EnsemLogo size={40}/>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: T.white, lineHeight: 1.1, fontFamily: "'DM Sans', sans-serif" }}>E.N.S.E.M.</div>
            <div style={{ fontSize: 10, color: T.mustard, fontWeight: 500, letterSpacing: "0.05em" }}>Sistema Integral ENSEM</div>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="landing-desktop-nav" ref={menuRef} style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {Object.entries(NAV_MENUS).map(([key, menu]) => (
            <div key={key} style={{ position: "relative" }}>
              <button
                onMouseEnter={() => setActiveMenu(key)}
                onClick={() => setActiveMenu(activeMenu === key ? null : key)}
                style={{
                  background: activeMenu === key ? "rgba(255,204,0,0.12)" : "transparent",
                  border: "none", color: T.white, padding: "8px 14px", borderRadius: 7,
                  fontSize: 14, cursor: "pointer", fontFamily: "inherit", fontWeight: 500,
                  display: "flex", alignItems: "center", gap: 4,
                  transition: "background 0.15s",
                }}>
                {menu.label}
                <span style={{ fontSize: 10, opacity: 0.6, transform: activeMenu === key ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>▼</span>
              </button>
              {activeMenu === key && (
                <div onMouseLeave={() => setActiveMenu(null)}
                  style={{
                    position: "absolute", top: "calc(100% + 8px)", left: 0, zIndex: 600,
                    background: T.navy, border: `1px solid rgba(255,255,255,0.1)`,
                    borderRadius: 10, padding: "8px", minWidth: 220,
                    boxShadow: "0 16px 48px rgba(0,0,0,0.4)",
                    animation: "scalePop 0.15s ease",
                  }}>
                  {menu.items.map((item, i) => (
                    <a key={i} href={item.href}
                      onClick={() => setActiveMenu(null)}
                      style={{
                        display: "flex", alignItems: "center", gap: 10,
                        padding: "10px 14px", borderRadius: 7,
                        color: T.white, textDecoration: "none", fontSize: 13, fontWeight: 500,
                        transition: "background 0.12s",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = "rgba(255,204,0,0.12)"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <AppIcon name={item.icon} size={16} color={T.mustard}/>
                      {item.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* Right side */}
        <div className="landing-navbar-actions" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="landing-navbar-login" onClick={onLoginClick}
            style={{
              background: T.mustard, color: T.navy, border: "none",
              padding: "9px 20px", borderRadius: 8, fontSize: 14, fontWeight: 700,
              cursor: "pointer", fontFamily: "inherit",
              transition: "all 0.15s",
              boxShadow: "0 2px 12px rgba(255,204,0,0.3)",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = T.mustardLt; e.currentTarget.style.transform = "translateY(-1px)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = T.mustard; e.currentTarget.style.transform = "none"; }}>
            Ingresar a SIENSEM
          </button>
          <button
            className="landing-menu-toggle"
            type="button"
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <nav className="landing-mobile-nav" aria-label="Navegación móvil">
          {Object.values(NAV_MENUS).map(menu => (
            <div key={menu.label} className="landing-mobile-nav-group">
              <strong>{menu.label}</strong>
              {menu.items.map(item => (
                <a key={item.label} href={item.href} onClick={() => setMobileOpen(false)}>
                  <AppIcon name={item.icon} size={17} color={T.mustard} />
                  {item.label}
                </a>
              ))}
            </div>
          ))}
          <button type="button" onClick={() => { setMobileOpen(false); onLoginClick(); }}>
            Ingresar a SIENSEM
          </button>
        </nav>
      )}
    </header>
  );
}

// ============================================================
// HERO SECTION
// ============================================================
function Hero({ onLoginClick }) {
  const [ref, visible] = useReveal(0.1);

  return (
    <section id="hero" style={{
      minHeight: "100vh",
      background: `linear-gradient(145deg, ${T.navy} 0%, #002a55 50%, #001a38 100%)`,
      display: "flex", flexDirection: "column", justifyContent: "center",
      position: "relative", overflow: "hidden",
    }}>
      {/* Decorative elements */}
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        <div style={{
          position: "absolute", top: "10%", right: "5%",
          width: 500, height: 500, borderRadius: "50%",
          background: `radial-gradient(circle, rgba(255,204,0,0.07) 0%, transparent 70%)`,
        }}/>
        <div style={{
          position: "absolute", bottom: "-10%", left: "-5%",
          width: 600, height: 600, borderRadius: "50%",
          background: `radial-gradient(circle, rgba(230,214,144,0.05) 0%, transparent 70%)`,
        }}/>
        {/* Grid pattern */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.04 }}>
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)"/>
        </svg>
        {/* Diagonal accent line */}
        <div style={{
          position: "absolute", top: 0, right: "25%", width: 2, height: "100%",
          background: "linear-gradient(to bottom, transparent, rgba(255,204,0,0.2), transparent)",
          transform: "skewX(-8deg)",
        }}/>
      </div>

      {/* Ticker tape — convocatoria */}
      <div style={{
        position: "absolute", top: 72, left: 0, right: 0,
        background: T.mustard, overflow: "hidden", height: 36, zIndex: 10,
      }}>
        <div style={{
          display: "flex", alignItems: "center", height: "100%",
          animation: "marquee 28s linear infinite",
          whiteSpace: "nowrap", gap: 60,
          width: "max-content",
        }}>
          {[...Array(4)].map((_, i) => (
            <span key={i} style={{ fontSize: 13, fontWeight: 700, color: T.navy, letterSpacing: "0.03em" }}>
              CONVOCATORIA 2024-2025 · INFORMACIÓN DE REFERENCIA &nbsp;|&nbsp; Inscripción: 15 de enero al 28 de febrero &nbsp;|&nbsp; Proceso de selección: marzo 2025 &nbsp;|&nbsp; Resultados: abril 2025 &nbsp;|&nbsp; Modalidad Mixta · Plan 2022 &nbsp;&nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* Hero content */}
      <div ref={ref} style={{ maxWidth: 1280, margin: "0 auto", padding: "120px 24px 60px", width: "100%" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>
          {/* Left */}
          <div style={{ animation: visible ? "fadeUp 0.7s ease both" : "none" }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "rgba(255,204,0,0.12)", border: `1px solid rgba(255,204,0,0.3)`,
              borderRadius: 20, padding: "5px 14px", marginBottom: 20,
            }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: T.mustard, animation: "pulse 2s infinite" }}/>
              <span style={{ fontSize: 12, fontWeight: 600, color: T.mustard, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                Licenciatura en Educación Secundaria
              </span>
            </div>
            <h1 className="hero-title" style={{
              fontSize: 54, fontWeight: 900, color: T.white, lineHeight: 1.1,
              marginBottom: 16, letterSpacing: "-0.02em",
            }}>
              Forjamos<br/>
              <span style={{ color: T.mustard }}>maestros</span><br/>
              del mañana.
            </h1>
            <p style={{ fontSize: 17, color: "rgba(255,255,255,0.65)", lineHeight: 1.7, marginBottom: 32, maxWidth: 460 }}>
              Plan 2022 · Modalidad Mixta. Cinco especialidades con enfoque práctico y formación integral para transformar la educación secundaria en México.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <button onClick={onLoginClick}
                style={{
                  background: T.mustard, color: T.navy, border: "none",
                  padding: "14px 28px", borderRadius: 10, fontSize: 15, fontWeight: 800,
                  cursor: "pointer", fontFamily: "inherit",
                  boxShadow: "0 4px 20px rgba(255,204,0,0.4)",
                  display: "flex", alignItems: "center", gap: 8,
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 28px rgba(255,204,0,0.5)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(255,204,0,0.4)"; }}>
                <AppIcon name="lock" size={18}/> Ingresar a SIENSEM
              </button>
              <a href="#especialidades"
                style={{
                  background: "rgba(255,255,255,0.08)", color: T.white,
                  border: "1.5px solid rgba(255,255,255,0.2)",
                  padding: "14px 28px", borderRadius: 10, fontSize: 15, fontWeight: 600,
                  textDecoration: "none", display: "flex", alignItems: "center", gap: 8,
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.14)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}>
                Ver especialidades →
              </a>
            </div>
          </div>

          {/* Right: Golden Triangle cards */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, animation: visible ? "fadeUp 0.8s 0.15s ease both" : "none", opacity: visible ? 1 : 0 }}>
            {/* Calendario */}
            <div style={{
              background: "rgba(230,214,144,0.08)", border: "1.5px solid rgba(230,214,144,0.2)",
              borderRadius: 14, padding: "22px", gridColumn: "1/-1",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <AppIcon name="calendar" size={24} color={T.mustard}/>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: T.white, marginTop: 8, marginBottom: 4 }}>Calendario Escolar 2024-2025 · Referencia</h3>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", lineHeight: 1.5 }}>Inicio de semestre · Exámenes · Periodos vacacionales · Días festivos</p>
                </div>
                <a href="#" onClick={e => e.preventDefault()}
                  style={{
                    background: T.mustard, color: T.navy, border: "none", padding: "8px 16px",
                    borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: "pointer",
                    textDecoration: "none", whiteSpace: "nowrap",
                    display: "flex", alignItems: "center", gap: 6,
                  }}>
                  <AppIcon name="file" size={16}/> Descargar PDF
                </a>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginTop: 14 }}>
                {[
                  { label: "Inicio semestre", date: "3 Feb 2025" },
                  { label: "1er parcial", date: "24–28 Mar" },
                  { label: "2do parcial", date: "12–16 May" },
                  { label: "Finales", date: "23–27 Jun" },
                ].map((e, i) => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.06)", borderRadius: 8, padding: "10px 12px" }}>
                    <div style={{ fontSize: 11, color: T.mustard, fontWeight: 600, marginBottom: 2 }}>{e.label}</div>
                    <div style={{ fontSize: 13, color: T.white, fontWeight: 700 }}>{e.date}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Acceso SIENSEM */}
            <div onClick={onLoginClick}
              style={{
                background: `linear-gradient(135deg, ${T.mustard}18, ${T.mustard}08)`,
                border: `1.5px solid ${T.mustard}40`, borderRadius: 14, padding: "22px",
                cursor: "pointer", transition: "all 0.2s",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = `linear-gradient(135deg, ${T.mustard}28, ${T.mustard}14)`; e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = `linear-gradient(135deg, ${T.mustard}18, ${T.mustard}08)`; e.currentTarget.style.transform = "none"; }}>
              <AppIcon name="lock" size={28} color={T.mustard}/>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: T.white, margin: "10px 0 6px" }}>Acceso a Plataforma</h3>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 14 }}>Calificaciones, inscripciones, kardex</p>
              <div style={{ display: "flex", alignItems: "center", gap: 6, color: T.mustard, fontSize: 13, fontWeight: 700 }}>
                Ingresar a SIENSEM <span style={{ fontSize: 16 }}>→</span>
              </div>
            </div>

            {/* Convocatoria */}
            <div style={{
              background: "rgba(255,80,80,0.08)", border: "1.5px solid rgba(255,80,80,0.2)",
              borderRadius: 14, padding: "22px",
              animation: "float 3s ease infinite",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#ff4444", animation: "pulse 1.5s infinite", flexShrink: 0 }}/>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#ff7777", textTransform: "uppercase", letterSpacing: "0.06em" }}>En curso</span>
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: T.white, marginBottom: 6 }}>Convocatoria Vigente</h3>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", lineHeight: 1.5 }}>Fechas referenciales del ciclo 2024-2025. Consulta con Control Escolar la convocatoria vigente.</p>
              <a href="#" onClick={e => e.preventDefault()} style={{ color: "#ff9999", fontSize: 12, fontWeight: 700, display: "block", marginTop: 10, textDecoration: "none" }}>Ver convocatoria completa →</a>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll hint */}
      <div style={{ position: "absolute", bottom: 24, left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Explorar</span>
        <div style={{ width: 1, height: 40, background: "linear-gradient(to bottom, rgba(255,255,255,0.3), transparent)" }}/>
      </div>
    </section>
  );
}

// ============================================================
// TICKER (stats rápidos)
// ============================================================
function StatsBar() {
  const stats = [
    { n: "5", label: "Especialidades" },
    { n: "+70", label: "Años de historia" },
    { n: "Plan 2022", label: "Vigente" },
    { n: "8", label: "Semestres" },
    { n: "Mixta", label: "Modalidad" },
    { n: "100%", label: "Calidad docente" },
  ];
  return (
    <div style={{ background: T.gold, padding: "18px 0", overflow: "hidden" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px", display: "flex", gap: 0, justifyContent: "space-around", flexWrap: "wrap" }}>
        {stats.map((s, i) => (
          <div key={i} style={{ textAlign: "center", padding: "6px 24px", borderRight: i < stats.length - 1 ? `1px solid ${T.goldDk}` : "none" }}>
            <div style={{ fontSize: 22, fontWeight: 900, color: T.navy, fontFamily: "'Playfair Display', serif" }}>{s.n}</div>
            <div style={{ fontSize: 11, fontWeight: 600, color: "#5a4a00", textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// ESPECIALIDADES
// ============================================================
function EspecialidadesSection({ onLoginClick }) {
  const [active, setActive] = useState(null);
  const [ref, visible] = useReveal();

  return (
    <section id="oferta-educativa" style={{ background: T.white, padding: "80px 24px" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div ref={ref} style={{ textAlign: "center", marginBottom: 56, opacity: visible ? 1 : 0, transition: "all 0.6s" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: T.navy, textTransform: "uppercase", letterSpacing: "0.12em", background: `${T.gold}80`, padding: "4px 14px", borderRadius: 20 }}>
            Oferta Académica
          </span>
          <h2 style={{ fontSize: 40, fontWeight: 800, color: T.navy, margin: "12px 0 14px", fontFamily: "'Playfair Display', serif" }}>
            Especialidades disponibles
          </h2>
          <p style={{ fontSize: 16, color: T.textMuted, maxWidth: 540, margin: "0 auto" }}>
            Licenciatura en Educación Secundaria · Modalidad Mixta · Plan 2022 · 8 semestres
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
          {ESPECIALIDADES.map((esp, i) => (
            <div key={esp.id}
              style={{
                borderRadius: 14, overflow: "hidden", border: `1.5px solid ${active === esp.id ? esp.color : T.gray200}`,
                transition: "all 0.25s", cursor: "pointer",
                transform: active === esp.id ? "translateY(-4px)" : "none",
                boxShadow: active === esp.id ? `0 12px 36px ${esp.color}22` : "0 2px 8px rgba(0,0,0,0.05)",
                opacity: visible ? 1 : 0, animation: visible ? `fadeUp 0.5s ${i * 0.08}s ease both` : "none",
              }}>
              <div style={{ background: esp.bg, padding: "24px 24px 18px", borderBottom: `1px solid ${T.gray100}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <AppIcon name={esp.icon} size={32} color={esp.color}/>
                  <span style={{
                    fontSize: 11, fontWeight: 700, color: esp.color,
                    background: "white", padding: "3px 10px", borderRadius: 20, border: `1px solid ${esp.color}30`,
                    textTransform: "uppercase", letterSpacing: "0.05em",
                  }}>Plan 2022</span>
                </div>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: T.navy, margin: "12px 0 8px" }}>{esp.nombre}</h3>
                <p style={{ fontSize: 13, color: T.textSub, lineHeight: 1.6 }}>{esp.desc}</p>
              </div>
              <div style={{ padding: "16px 24px", background: T.white }}>
                <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 3 }}>Perfil</div>
                    <div style={{ fontSize: 12, color: T.textSub }}>{esp.perfil}</div>
                  </div>
                </div>
                <div style={{ fontSize: 12, color: T.textMuted, marginBottom: 14, display: "flex", gap: 6, alignItems: "center" }}>
                  <AppIcon name="building" size={16}/> {esp.campo}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => setActive(active === esp.id ? null : esp.id)}
                    style={{
                      flex: 1, padding: "9px", borderRadius: 7, border: `1.5px solid ${esp.color}`,
                      background: active === esp.id ? esp.color : "transparent",
                      color: active === esp.id ? "white" : esp.color,
                      fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
                      transition: "all 0.2s",
                    }}>
                    {active === esp.id ? "Cerrar plan" : <><AppIcon name="book" size={16}/> Ver plan de estudios</>}
                  </button>
                  <button onClick={onLoginClick}
                    style={{
                      padding: "9px 14px", borderRadius: 7, border: "none",
                      background: T.mustard, color: T.navy,
                      fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
                    }}>
                    Acceder
                  </button>
                </div>
              </div>

              {/* Plan de estudios expandible */}
              {active === esp.id && (
                <div style={{ padding: "0 24px 24px", background: T.white, animation: "fadeUp 0.3s ease" }}>
                  <div style={{ borderTop: `1px solid ${T.gray100}`, paddingTop: 16 }}>
                    <h4 style={{ fontSize: 13, fontWeight: 700, color: T.navy, marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                      Plan de estudios · 8 semestres
                    </h4>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {Object.entries(esp.semestres).map(([sem, materias]) => (
                        <div key={sem}>
                          <div style={{
                            display: "flex", alignItems: "center", gap: 8, marginBottom: 6,
                            fontSize: 12, fontWeight: 700, color: esp.color,
                          }}>
                            <div style={{ width: 22, height: 22, borderRadius: "50%", background: esp.bg, border: `1.5px solid ${esp.color}40`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10 }}>{sem}</div>
                            Semestre {sem}
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", gap: 3, paddingLeft: 30 }}>
                            {materias.map((m, mi) => (
                              <div key={mi} style={{ fontSize: 12, color: T.textSub, display: "flex", gap: 6, alignItems: "flex-start" }}>
                                <span style={{ color: esp.color, flexShrink: 0, marginTop: 1 }}>·</span>
                                {m}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================
// SIENSEM CTA
// ============================================================
function SiensemSection({ onLoginClick }) {
  const [ref, visible] = useReveal();

  return (
    <section id="siensem" style={{
      background: `linear-gradient(135deg, ${T.navy} 0%, #002a55 100%)`,
      padding: "80px 24px",
      position: "relative", overflow: "hidden",
    }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(circle at 80% 50%, rgba(255,204,0,0.08) 0%, transparent 60%)`, pointerEvents: "none" }}/>
      <div ref={ref} style={{ maxWidth: 1000, margin: "0 auto", textAlign: "center", opacity: visible ? 1 : 0, transition: "all 0.7s" }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 28,
          background: "rgba(255,204,0,0.08)", border: `1px solid rgba(255,204,0,0.25)`,
          borderRadius: 16, padding: "16px 28px",
        }}>
          <EnsemLogo size={48}/>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: T.white, fontFamily: "'Playfair Display', serif" }}>SIENSEM</div>
            <div style={{ fontSize: 13, color: T.mustard }}>Sistema Integral ENSEM</div>
          </div>
        </div>

        <h2 style={{ fontSize: 38, fontWeight: 800, color: T.white, marginBottom: 16, fontFamily: "'Playfair Display', serif" }}>
          Tu plataforma académica<br/>en un solo lugar
        </h2>
        <p style={{ fontSize: 16, color: "rgba(255,255,255,0.6)", maxWidth: 560, margin: "0 auto 36px", lineHeight: 1.7 }}>
          Consulta calificaciones, kardex, inscripciones, asistencias y gestión docente desde cualquier dispositivo.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 40 }}>
          {[
            { icon: "chart", label: "Calificaciones", desc: "Consulta y captura" },
            { icon: "file", label: "Kardex", desc: "Historial académico" },
            { icon: "clipboard", label: "Inscripciones", desc: "Por semestre" },
            { icon: "calendar", label: "Asistencias", desc: "Control en tiempo real" },
          ].map((f, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 12, padding: "18px 14px", textAlign: "center",
            }}>
              <div style={{ marginBottom: 8 }}><AppIcon name={f.icon} size={28} color={T.mustard}/></div>
              <div style={{ fontSize: 14, fontWeight: 700, color: T.white, marginBottom: 4 }}>{f.label}</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)" }}>{f.desc}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
          <button onClick={onLoginClick}
            style={{
              background: T.mustard, color: T.navy, border: "none",
              padding: "15px 36px", borderRadius: 10, fontSize: 16, fontWeight: 800,
              cursor: "pointer", fontFamily: "inherit",
              boxShadow: "0 4px 24px rgba(255,204,0,0.4)",
              display: "flex", alignItems: "center", gap: 10,
              transition: "all 0.2s",
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 32px rgba(255,204,0,0.5)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 4px 24px rgba(255,204,0,0.4)"; }}>
            <AppIcon name="lock" size={18}/> Iniciar sesión en SIENSEM
          </button>
        </div>
        <p style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", marginTop: 14 }}>
          Accede con tu correo institucional @ensem.edu.mx
        </p>
      </div>
    </section>
  );
}

// ============================================================
// FAQ (ACORDEÓN)
// ============================================================
function FaqSection() {
  const [open, setOpen] = useState(null);
  const [ref, visible] = useReveal();

  return (
    <section id="faq" style={{ background: T.gray50, padding: "80px 24px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <div ref={ref} style={{ textAlign: "center", marginBottom: 48, opacity: visible ? 1 : 0, transition: "all 0.6s" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: T.navy, textTransform: "uppercase", letterSpacing: "0.12em", background: `${T.gold}80`, padding: "4px 14px", borderRadius: 20 }}>
            Trámites y servicios
          </span>
          <h2 style={{ fontSize: 36, fontWeight: 800, color: T.navy, margin: "12px 0 10px", fontFamily: "'Playfair Display', serif" }}>
            ¿Cómo puedo...?
          </h2>
          <p style={{ fontSize: 15, color: T.textMuted }}>Respuestas rápidas a las dudas más frecuentes</p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {FAQ_ITEMS.map((item, i) => (
            <div key={i}
              style={{
                background: T.white, border: `1.5px solid ${open === i ? T.navy : T.gray200}`,
                borderRadius: 12, overflow: "hidden", transition: "border-color 0.2s",
              }}>
              <button onClick={() => setOpen(open === i ? null : i)}
                style={{
                  width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "18px 22px", background: "transparent", border: "none",
                  cursor: "pointer", fontFamily: "inherit", textAlign: "left",
                }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: T.text }}>{item.q}</span>
                <span style={{
                  fontSize: 18, color: T.navy, flexShrink: 0, marginLeft: 16,
                  transform: open === i ? "rotate(45deg)" : "none",
                  transition: "transform 0.25s",
                }}>+</span>
              </button>
              {open === i && (
                <div style={{ padding: "0 22px 20px", animation: "fadeIn 0.25s ease" }}>
                  <p style={{ fontSize: 14, color: T.textSub, lineHeight: 1.7, margin: 0 }}>{item.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================
// CONTROL ESCOLAR (Checklist)
// ============================================================
function TramitesSection() {
  const [checked, setChecked] = useState({});
  const [ref, visible] = useReveal();

  const toggle = (id, idx) => setChecked(prev => ({
    ...prev, [`${id}-${idx}`]: !prev[`${id}-${idx}`]
  }));

  return (
    <section id="tramites" style={{ background: T.white, padding: "80px 24px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div ref={ref} style={{ textAlign: "center", marginBottom: 48, opacity: visible ? 1 : 0, transition: "all 0.6s" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: T.navy, textTransform: "uppercase", letterSpacing: "0.12em", background: `${T.gold}80`, padding: "4px 14px", borderRadius: 20 }}>
            Control Escolar
          </span>
          <h2 style={{ fontSize: 36, fontWeight: 800, color: T.navy, margin: "12px 0 10px", fontFamily: "'Playfair Display', serif" }}>
            Requisitos y trámites
          </h2>
          <p style={{ fontSize: 15, color: T.textMuted }}>Marca los puntos que ya completaste para llevar control de tu avance</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          {TRAMITES.map(t => {
            const completados = t.items.filter((_, idx) => checked[`${t.id}-${idx}`]).length;
            const pct = Math.round(completados / t.items.length * 100);
            return (
              <div key={t.id} style={{
                background: T.gray50, border: `1.5px solid ${T.gray200}`,
                borderRadius: 14, padding: "24px", opacity: visible ? 1 : 0, transition: "all 0.6s",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <AppIcon name={t.icono} size={26} color={T.navy}/>
                    <h3 style={{ fontSize: 18, fontWeight: 800, color: T.navy }}>{t.titulo}</h3>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: pct === 100 ? "#1a7c4f" : T.navy }}>{pct}%</div>
                    <div style={{ fontSize: 11, color: T.textMuted }}>{completados}/{t.items.length}</div>
                  </div>
                </div>
                {/* Progress bar */}
                <div style={{ height: 5, background: T.gray200, borderRadius: 3, marginBottom: 16 }}>
                  <div style={{ height: 5, width: `${pct}%`, background: pct === 100 ? "#1a7c4f" : T.navy, borderRadius: 3, transition: "width 0.4s ease" }}/>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {t.items.map((item, idx) => {
                    const isChecked = !!checked[`${t.id}-${idx}`];
                    return (
                      <label key={idx}
                        style={{
                          display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer",
                          padding: "8px 10px", borderRadius: 8,
                          background: isChecked ? "#e8f7f0" : "transparent",
                          transition: "background 0.2s",
                        }}>
                        <div onClick={() => toggle(t.id, idx)}
                          style={{
                            width: 20, height: 20, borderRadius: 5, flexShrink: 0, marginTop: 1,
                            border: `2px solid ${isChecked ? "#1a7c4f" : T.gray400}`,
                            background: isChecked ? "#1a7c4f" : "transparent",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            transition: "all 0.2s", cursor: "pointer",
                          }}>
                          {isChecked && <span style={{ color: "white", fontSize: 12, fontWeight: 700 }}>✓</span>}
                        </div>
                        <span style={{
                          fontSize: 13, color: isChecked ? "#1a7c4f" : T.textSub, lineHeight: 1.5,
                          textDecoration: isChecked ? "line-through" : "none", transition: "all 0.2s",
                        }}>{item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ============================================================
// CONTACTO
// ============================================================
function ContactoSection() {
  const [query, setQuery] = useState("");
  const [ref, visible] = useReveal();

  const filtered = CONTACTO.filter(c =>
    !query || c.nombre.toLowerCase().includes(query.toLowerCase()) || c.cargo.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <section id="contacto" style={{ background: T.navy, padding: "80px 24px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div ref={ref} style={{ textAlign: "center", marginBottom: 48, opacity: visible ? 1 : 0, transition: "all 0.6s" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: T.mustard, textTransform: "uppercase", letterSpacing: "0.12em", background: "rgba(255,204,0,0.12)", padding: "4px 14px", borderRadius: 20 }}>
            Contáctanos
          </span>
          <h2 style={{ fontSize: 36, fontWeight: 800, color: T.white, margin: "12px 0 10px", fontFamily: "'Playfair Display', serif" }}>
            Estamos para ayudarte
          </h2>
          <p style={{ fontSize: 15, color: "rgba(255,255,255,0.5)" }}>Directorio institucional · Búsqueda por nombre o área</p>
        </div>

        {/* Buscador directorio */}
        <div style={{ maxWidth: 460, margin: "0 auto 32px" }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.14)",
            borderRadius: 10, padding: "10px 16px",
          }}>
            <AppIcon name="search" size={18} color={T.mustard}/>
            <input value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Buscar en directorio..."
              style={{ background: "transparent", border: "none", outline: "none", color: T.white, fontSize: 14, fontFamily: "inherit", flex: 1 }}/>
          </div>
        </div>

        {/* Directorio */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16, marginBottom: 48 }}>
          {filtered.map((c, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 12, padding: "20px 22px", display: "flex", gap: 16, alignItems: "center",
              opacity: visible ? 1 : 0, transition: `all 0.5s ${i * 0.1}s`,
            }}>
              <div style={{
                width: 46, height: 46, borderRadius: "50%", flexShrink: 0,
                background: `rgba(255,204,0,0.15)`, border: `1.5px solid rgba(255,204,0,0.3)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18,
              }}>
                <AppIcon
                  name={c.nombre === "Dirección General" ? "building" : c.nombre === "Control Escolar" ? "clipboard" : c.nombre === "Subdirección Académica" ? "book" : "megaphone"}
                  size={20}
                  color={T.mustard}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: T.white, marginBottom: 2 }}>{c.nombre}</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", marginBottom: 8 }}>{c.cargo}</div>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <a href={`tel:${c.tel}`} style={{ fontSize: 12, color: T.mustard, textDecoration: "none", display: "flex", gap: 4 }}>
                    <AppIcon name="phone" size={14}/> {c.tel}
                  </a>
                  <a href={`mailto:${c.email}`} style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", textDecoration: "none" }}>
                    <AppIcon name="mail" size={14}/> {c.email}
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Botones y mapa */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: T.white, marginBottom: 16 }}>Información de contacto</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { icon: "pin", label: "Dirección", val: "Av. Adolfo López Mateos Ote. 1058, Toluca, Estado de México, C.P. 50010" },
                { icon: "clock", label: "Horarios", val: "Lunes a Viernes: 8:00 - 20:00 hrs · Sábado: 8:00 - 14:00 hrs" },
                { icon: "phone", label: "Central", val: "(722) 215-4060 / (722) 215-4061" },
                { icon: "mail", label: "General", val: "contacto@ensem.edu.mx" },
              ].map((info, i) => (
                <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <AppIcon name={info.icon} size={16} color={T.mustard}/>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: T.mustard, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 2 }}>{info.label}</div>
                    <div style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", lineHeight: 1.5 }}>{info.val}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
              <a href="https://wa.me/527221234567" target="_blank" rel="noreferrer"
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  background: "#25d366", color: "white", padding: "11px 20px",
                  borderRadius: 8, fontSize: 14, fontWeight: 700, textDecoration: "none",
                }}>
                <AppIcon name="message" size={16}/> WhatsApp
              </a>
              <a href="mailto:contacto@ensem.edu.mx"
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  background: T.mustard, color: T.navy, padding: "11px 20px",
                  borderRadius: 8, fontSize: 14, fontWeight: 700, textDecoration: "none",
                }}>
                <AppIcon name="mail" size={16}/> Enviar correo
              </a>
            </div>
          </div>
          {/* Mapa embed */}
          <div style={{ borderRadius: 12, overflow: "hidden", minHeight: 220, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", position: "relative" }}>
            <iframe
              title="Mapa ENSEM"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3761.198!2d-99.65234!3d19.28950!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTnCsDE3JzIyLjIiTiA5OcKwMzknMDguNCJX!5e0!3m2!1ses!2smx!4v1700000000000!5m2!1ses!2smx"
              width="100%" height="100%" style={{ border: 0, minHeight: 220 }}
              allowFullScreen loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// FOOTER
// ============================================================
function Footer({ onLoginClick }) {
  return (
    <footer style={{ background: "#000b1a", padding: "40px 24px 20px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 40, marginBottom: 36 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <EnsemLogo size={36}/>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: T.white }}>E.N.S.E.M.</div>
                <div style={{ fontSize: 11, color: T.mustard }}>SIENSEM</div>
              </div>
            </div>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", lineHeight: 1.7, maxWidth: 280 }}>
              Escuela Normal Superior del Estado de México. Formamos docentes de excelencia para transformar la educación secundaria.
            </p>
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              {["Facebook", "Twitter", "Instagram", "YouTube"].map((s, i) => (
                <a key={i} href="#" onClick={e => e.preventDefault()}
                  style={{
                    fontSize: 11, color: "rgba(255,255,255,0.35)", textDecoration: "none",
                    padding: "5px 10px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.1)",
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.color = T.mustard; e.currentTarget.style.borderColor = T.mustard + "40"; }}
                  onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,0.35)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; }}>
                  {s}
                </a>
              ))}
            </div>
          </div>
          {[
            { title: "Académico", links: ["Especialidades","Plan de estudios","Calendario escolar","Docentes","Investigación"] },
            { title: "Estudiantes", links: ["Convocatoria","Becas","Servicio social","Titulación","Reinscripción"] },
            { title: "Sistema", links: ["Ingresar a SIENSEM","Control escolar","Calificaciones","Asistencias","Soporte técnico"] },
          ].map((col, i) => (
            <div key={i}>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: T.mustard, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>{col.title}</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {col.links.map((l, li) => (
                  <a key={li} href={l === "Ingresar a SIENSEM" ? "#" : "#"}
                    onClick={l === "Ingresar a SIENSEM" ? (e) => { e.preventDefault(); onLoginClick(); } : e => e.preventDefault()}
                    style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", textDecoration: "none", transition: "color 0.15s" }}
                    onMouseEnter={e => e.currentTarget.style.color = T.white}
                    onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.4)"}>
                    {l}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.07)", paddingTop: 20, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.25)" }}>
            © {new Date().getFullYear()} E.N.S.E.M. – Todos los derechos reservados. Secretaría de Educación del Estado de México.
          </span>
          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.25)" }}>
            Formemos hombres que forjen pueblos
          </span>
        </div>
      </div>
    </footer>
  );
}

// ============================================================
// MODAL LOGIN (SIENSEM)
// ============================================================
function LoginModal({ open, onClose }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const handle = async () => {
    if (!email || !pass) { setErr("Completa todos los campos."); return; }
    setLoading(true); setErr("");
    
    try {
      // Llamar al endpoint real de login
      const response = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass })
      });
      
      const data = await response.json();
      
      if (!response.ok || !data.ok) {
        setErr(data.message || "Usuario o contraseña incorrectos. Intenta con admin / 12345");
        setLoading(false);
        return;
      }
      
      // Guardar JWT y datos del usuario
      localStorage.setItem('auth', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      console.log('Login exitoso:', data.user);
      setLoading(false);
      onClose();
      navigate("/sistema");
    } catch (error) {
      console.error('Error en login:', error);
      setErr("Error conectando al servidor. Intenta más tarde.");
      setLoading(false);
    }
  };

  if (!open) return null;
  return (
    <div className="landing-login-card" style={{
      position: "fixed", inset: 0, zIndex: 2000,
      background: "rgba(0,15,31,0.85)", backdropFilter: "blur(8px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 16, animation: "fadeIn 0.2s ease",
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: T.white, borderRadius: 18, width: 420, maxWidth: "100%",
        overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.4)",
        animation: "scalePop 0.25s ease",
      }}>
        {/* Header */}
        <div style={{
          background: `linear-gradient(135deg, ${T.navy}, #002a55)`,
          padding: "28px 32px",
          position: "relative",
        }}>
          <div style={{ height: 3, background: `linear-gradient(90deg, ${T.mustard}, ${T.gold})`, position: "absolute", top: 0, left: 0, right: 0 }}/>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
            <EnsemLogo size={42}/>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: T.white, fontFamily: "'Playfair Display', serif" }}>SIENSEM</div>
              <div style={{ fontSize: 12, color: T.mustard }}>Sistema Integral ENSEM</div>
            </div>
          </div>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", margin: 0 }}>Accede con tu correo institucional @ensem.edu.mx</p>
          <button onClick={onClose} style={{
            position: "absolute", top: 16, right: 16,
            background: "rgba(255,255,255,0.1)", border: "none", color: T.white,
            width: 30, height: 30, borderRadius: "50%", cursor: "pointer", fontSize: 16,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>×</button>
        </div>
        {/* Form */}
        <div style={{ padding: "28px 32px" }}>
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: T.textSub, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 5 }}>Correo institucional</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="usuario@ensem.edu.mx"
              style={{
                width: "100%", boxSizing: "border-box", padding: "10px 14px",
                border: `1.5px solid ${T.gray200}`, borderRadius: 8, fontSize: 14,
                fontFamily: "inherit", outline: "none", color: T.text,
              }}
              onFocus={e => e.target.style.borderColor = T.navy}
              onBlur={e => e.target.style.borderColor = T.gray200}/>
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: T.textSub, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 5 }}>Contraseña</label>
            <input type="password" value={pass} onChange={e => setPass(e.target.value)}
              placeholder="••••••••"
              style={{
                width: "100%", boxSizing: "border-box", padding: "10px 14px",
                border: `1.5px solid ${T.gray200}`, borderRadius: 8, fontSize: 14,
                fontFamily: "inherit", outline: "none", color: T.text,
              }}
              onFocus={e => e.target.style.borderColor = T.navy}
              onBlur={e => e.target.style.borderColor = T.gray200}/>
          </div>
          {err && (
            <div style={{ padding: "10px 14px", borderRadius: 8, background: "#FFF8E0", border: `1px solid ${T.mustard}66`, color: "#7a5c00", fontSize: 13, marginBottom: 14 }}>
              {err}
            </div>
          )}
          <button onClick={handle} disabled={loading}
            style={{
              width: "100%", padding: "12px", background: T.mustard, color: T.navy,
              border: "none", borderRadius: 9, fontSize: 15, fontWeight: 800,
              cursor: loading ? "wait" : "pointer", fontFamily: "inherit",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}>
            {loading ? "Verificando..." : <><AppIcon name="lock" size={16}/> Iniciar sesión</>}
          </button>
          <div style={{ textAlign: "center", marginTop: 14 }}>
            <a href="#" onClick={e => e.preventDefault()} style={{ fontSize: 13, color: T.navy, textDecoration: "none", fontWeight: 500 }}>
              ¿Olvidaste tu contraseña?
            </a>
          </div>
          <p style={{ fontSize: 11, color: T.textMuted, textAlign: "center", marginTop: 16 }}>
            Formemos hombres que forjen pueblos · Plan 2022
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// APP PRINCIPAL
// ============================================================
function LandingPage() { 
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <div className="landing-page">
      <style>{GLOBALS}</style>
      <Navbar onLoginClick={() => setLoginOpen(true)} />
      <main>
        <Hero onLoginClick={() => setLoginOpen(true)} />
        <StatsBar />
        <EspecialidadesSection onLoginClick={() => setLoginOpen(true)} />
        <SiensemSection onLoginClick={() => setLoginOpen(true)} />
        <FaqSection />
        <TramitesSection />
        <ContactoSection />
      </main>
      <Footer onLoginClick={() => setLoginOpen(true)} />
      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </div>
  );
}

// SOLO UN EXPORT DEFAULT POR ARCHIVO
export default LandingPage;
