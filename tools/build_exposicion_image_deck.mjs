import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ARTIFACT_TOOL_PATH = String.raw`C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt\dependencies\node\node_modules\@oai\artifact-tool\dist\artifact_tool.mjs`;
const { Presentation, PresentationFile } = await import(pathToFileURL(ARTIFACT_TOOL_PATH).href);

const ROOT = String.raw`E:\ATELIER_Proyectos`;
const SKILL_DIR = String.raw`C:\Users\dexte\.codex\plugins\cache\openai-primary-runtime\presentations\26.1123.11515\skills\presentations`;
const RUNTIME_PYTHON = String.raw`C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt\dependencies\python\python.exe`;
const BUILD = path.join(ROOT, "tmp", "atelier-exposicion-build");
const RENDER = path.join(BUILD, "rendered");
const FINAL = path.join(ROOT, "output", "presentations", "ATELIER302_Exposicion_Imagenes_16x9.pptx");

const W = 1600;
const H = 900;
const C = {
  ink: "#10263B",
  cream: "#F7F3E8",
  brown: "#9A5438",
  green: "#19765F",
  teal: "#1A6E80",
  gold: "#D59025",
  red: "#B94343",
  blue: "#225A86",
  muted: "#5F6B73",
  line: "#D9D1C3",
  white: "#FFFFFF",
  pale: "#E9F1F1",
  sand: "#EFE4D4",
};
const FONT = "Arial";

const A = (...p) => path.join(ROOT, ...p);
const assets = {
  planos: A("docs", "assets", "portfolio-sources", "planos-arquitectonicos.png"),
  casa: A("docs", "assets", "portfolio-sources", "casa-ladera-progresiva.png"),
  rural: A("docs", "assets", "portfolio-sources", "vivienda-rural-solar.jpg"),
  gantt: A("tmp", "deck-assets", "docx", "word", "media", "image6.png"),
  bpmn: A("tmp", "deck-assets", "docx", "word", "media", "image8.png"),
  dashboardOld: A("tmp", "deck-assets", "docx", "word", "media", "image11.png"),
  commercial: A("tmp", "deck-assets", "docx", "word", "media", "image13.png"),
  expediente: A("tmp", "deck-assets", "docx", "word", "media", "image19.png"),
  odoo: A("tmp", "deck-assets", "docx", "word", "media", "image23.png"),
  useCases: A("tmp", "deck-assets", "docx", "word", "media", "image26.png"),
  sequence: A("tmp", "deck-assets", "docx", "word", "media", "image27.png"),
  classes: A("tmp", "deck-assets", "docx", "word", "media", "image28.png"),
  logical: A("tmp", "deck-assets", "docx", "word", "media", "image30.png"),
  dashboardML: String.raw`C:\Users\dexte\AppData\Local\Temp\codex-clipboard-36b6a339-2ae1-4c42-9d42-4940d441b767.png`,
};

async function blobFromFile(filePath) {
  const bytes = await fs.readFile(filePath);
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}

function addText(slide, text, x, y, w, h, size = 22, color = C.ink, bold = false, opts = {}) {
  const box = slide.shapes.add({
    geometry: "textbox",
    position: { left: x, top: y, width: w, height: h },
    fill: "none",
    line: { style: "solid", fill: "none", width: 0 },
  });
  box.text = text;
  box.text.style = {
    fontFamily: FONT,
    fontSize: `${size}pt`,
    color,
    bold,
    italic: opts.italic ?? false,
  };
  return box;
}

function addBox(slide, x, y, w, h, fill = C.white, line = C.line, radius = "rounded-xl") {
  return slide.shapes.add({
    geometry: "roundRect",
    position: { left: x, top: y, width: w, height: h },
    fill,
    line: { style: "solid", fill: line, width: 1.2 },
    borderRadius: radius,
  });
}

function addRule(slide, x, y, w, color = C.brown, h = 5) {
  return slide.shapes.add({
    geometry: "rect",
    position: { left: x, top: y, width: w, height: h },
    fill: color,
    line: { style: "solid", fill: color, width: 0 },
  });
}

function addTitle(slide, number, kicker, title) {
  addText(slide, `${String(number).padStart(2, "0")}  ${kicker.toUpperCase()}`, 70, 40, 520, 28, 12, C.brown, true);
  addText(slide, title, 70, 83, 1370, 74, 32, C.ink, true);
  addRule(slide, 70, 164, 1460, C.line, 2);
}

function addFooter(slide, number) {
  addText(slide, "ATELIER 302", 70, 848, 200, 20, 10, C.muted, true);
  addText(slide, `${number} / 19`, 1450, 848, 80, 20, 10, C.muted, true);
}

function addPill(slide, text, x, y, w, color = C.green) {
  addBox(slide, x, y, w, 38, color, color, "rounded-full");
  addText(slide, text, x + 14, y + 8, w - 28, 23, 12, C.white, true);
}

function addStat(slide, value, label, x, y, w, accent = C.brown) {
  addRule(slide, x, y, w, accent, 5);
  addText(slide, value, x, y + 20, w, 60, 34, C.ink, true);
  addText(slide, label, x, y + 84, w, 50, 15, C.muted, false);
}

async function addImage(slide, filePath, x, y, w, h, fit = "contain", alt = "") {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : "image/png";
  slide.images.add({
    blob: await blobFromFile(filePath),
    contentType,
    alt,
    fit,
    position: { left: x, top: y, width: w, height: h },
  });
}

function card(slide, title, body, x, y, w, h, accent = C.green) {
  addBox(slide, x, y, w, h, C.white, C.line);
  addRule(slide, x, y, 8, accent, h);
  addText(slide, title, x + 28, y + 24, w - 48, 34, 17, C.ink, true);
  addText(slide, body, x + 28, y + 68, w - 48, h - 88, 14, C.muted, false);
}

function flowBox(slide, label, sub, x, y, w, accent) {
  addBox(slide, x, y, w, 120, accent, accent);
  addText(slide, label, x + 18, y + 20, w - 36, 32, 17, C.white, true);
  addText(slide, sub, x + 18, y + 58, w - 36, 42, 11, C.white, false);
}

function notes(slide, text) {
  slide.speakerNotes.text = text;
}

async function buildSourceDeck() {
  const p = Presentation.create({ slideSize: { width: W, height: H } });

  // 1
  {
    const s = p.slides.add(); s.background.fill = C.cream; addTitle(s, 1, "Contexto", "Problemática de ATELIER 302");
    await addImage(s, assets.planos, 900, 200, 620, 560, "cover", "Planos arquitectónicos");
    addText(s, "La información del proyecto se repartía entre mensajes, hojas de cálculo y carpetas.", 80, 220, 720, 92, 28, C.ink, true);
    card(s, "Seguimiento manual", "El equipo debía confirmar avances y responsables por distintos canales.", 80, 360, 330, 150, C.brown);
    card(s, "Documentos dispersos", "Planos, comprobantes y observaciones no compartían una trazabilidad única.", 445, 360, 330, 150, C.gold);
    card(s, "Decisiones tardías", "La gerencia carecía de indicadores para priorizar riesgos y cargas de trabajo.", 80, 540, 695, 150, C.red);
    addFooter(s, 1); notes(s, "Explica el problema antes de hablar de tecnología. ATELIER necesitaba una fuente única para conocer el estado de cada proyecto, ubicar documentos y asignar responsables. El sistema se plantea como respuesta a esa pérdida de tiempo y trazabilidad.");
  }

  // 2
  {
    const s = p.slides.add(); s.background.fill = C.cream; addTitle(s, 2, "Dirección", "Objetivos y alcance del proyecto");
    await addImage(s, assets.casa, 960, 205, 560, 520, "cover", "Proyecto arquitectónico de vivienda");
    addText(s, "Objetivo general", 80, 220, 700, 36, 18, C.brown, true);
    addText(s, "Centralizar el ciclo de vida de los proyectos arquitectónicos en una plataforma web con seguridad, control documental y seguimiento operativo.", 80, 268, 730, 120, 25, C.ink, true);
    card(s, "Alcance comercial", "Clientes, requerimientos, cotizaciones, pagos y comprobantes.", 80, 440, 350, 150, C.green);
    card(s, "Alcance técnico", "Especialidades, asignaciones, tareas, estudios y propuestas.", 460, 440, 350, 150, C.teal);
    card(s, "Cierre", "Expediente, trámites, observaciones, resolución, reportes y auditoría.", 80, 620, 730, 130, C.brown);
    addFooter(s, 2); notes(s, "El objetivo no consiste solo en digitalizar formularios. La plataforma conecta el proceso comercial, la ejecución técnica y el cierre administrativo. El alcance termina en la trazabilidad del expediente y del trámite, sin integrar directamente bancos o municipalidades.");
  }

  // 3
  {
    const s = p.slides.add(); s.background.fill = C.cream; addTitle(s, 3, "Metodología", "Desarrollo incremental con Scrum");
    await addImage(s, assets.gantt, 720, 210, 810, 430, "contain", "Cronograma del proyecto");
    const phases = [["1", "Análisis", C.brown], ["2", "Diseño", C.gold], ["3", "Construcción", C.teal], ["4", "Pruebas", C.green], ["5", "Despliegue", C.blue]];
    phases.forEach(([n, label, color], i) => {
      addBox(s, 80, 220 + i * 105, 500, 78, C.white, C.line);
      addBox(s, 96, 235 + i * 105, 48, 48, color, color, "rounded-full");
      addText(s, n, 112, 245 + i * 105, 25, 26, 16, C.white, true);
      addText(s, label, 170, 240 + i * 105, 350, 32, 20, C.ink, true);
    });
    addText(s, "Cada incremento dejó una funcionalidad demostrable y verificable.", 720, 680, 810, 54, 22, C.ink, true);
    addFooter(s, 3); notes(s, "Resume Scrum como una forma de reducir riesgos. Cada sprint agregó una parte verificable: primero el acceso y los proyectos, luego la gestión comercial, después la ejecución técnica, el expediente, los reportes y finalmente la analítica.");
  }

  // 4
  {
    const s = p.slides.add(); s.background.fill = C.cream; addTitle(s, 4, "Solución", "ATELIER Gestión Digital");
    await addImage(s, assets.dashboardOld, 700, 200, 830, 540, "contain", "Dashboard operativo de ATELIER");
    addText(s, "Una aplicación web para organizar el proyecto completo", 80, 220, 520, 98, 30, C.ink, true);
    ["Información centralizada", "Flujo controlado por estados", "Acceso según rol", "Trazabilidad de documentos", "Reportes y alertas"].forEach((t, i) => {
      addPill(s, t, 80, 370 + i * 65, 440, [C.green, C.teal, C.brown, C.gold, C.blue][i]);
    });
    addFooter(s, 4); notes(s, "Presenta la solución como una plataforma de trabajo, no como una página informativa. Cada rol accede a las operaciones que le corresponden y todos trabajan sobre los mismos proyectos, estados y documentos.");
  }

  // 5
  {
    const s = p.slides.add(); s.background.fill = C.cream; addTitle(s, 5, "Proceso", "Flujo del proyecto arquitectónico");
    const steps = [
      ["Solicitud", "Cliente y requerimientos", C.brown], ["Cotización", "Versión y aceptación", C.gold],
      ["Pago", "Validación del adelanto", C.green], ["Diseño", "Estudios y propuestas", C.teal],
      ["Expediente", "Documentos finales", C.blue], ["Trámite", "Observaciones y resolución", C.red],
    ];
    steps.forEach(([a,b,c], i) => { const x=70+i*250; flowBox(s,a,b,x,230,205,c); if(i<5) addText(s,"›",x+214,264,34,40,30,C.muted,true); });
    await addImage(s, assets.bpmn, 95, 430, 1410, 280, "contain", "Flujo BPMN del proyecto");
    addText(s, "El sistema conserva el historial en cada transición.", 100, 748, 1000, 40, 20, C.ink, true);
    addFooter(s, 5); notes(s, "Recorre el flujo de izquierda a derecha. La cotización y el adelanto habilitan la ejecución. Los estudios y propuestas producen el expediente. Luego se registran el trámite, las observaciones y la resolución hasta cerrar el proyecto.");
  }

  // 6
  {
    const s = p.slides.add(); s.background.fill = C.ink; addText(s, "06  ARQUITECTURA", 70, 45, 420, 26, 12, "#E6B07A", true); addText(s, "Arquitectura general", 70, 90, 1100, 70, 34, C.white, true);
    const boxes = [
      ["SPA React", "Cloudflare Pages", 70, C.brown], ["Pages Function", "Proxy /api", 360, C.gold],
      ["API REST", "Spring Boot en Render", 650, C.teal], ["PostgreSQL", "Supabase", 940, C.blue],
      ["Archivos", "Cloudinary", 1230, C.green],
    ];
    boxes.forEach(([a,b,x,c],i)=>{flowBox(s,a,b,x,290,240,c); if(i<4)addText(s,"›",x+248,326,32,36,28,C.white,true);});
    addText(s, "Groq", 670, 520, 180, 40, 22, "#E6B07A", true);
    addText(s, "Asistente Lía", 670, 565, 220, 30, 15, C.white, false);
    addRule(s, 775, 445, 4, "#E6B07A", 65);
    addText(s, "El navegador utiliza un único origen; los secretos permanecen en el backend.", 290, 690, 1020, 60, 25, C.white, true);
    addText(s, "ATELIER 302", 70, 848, 200, 20, 10, "#AFC0CE", true); addText(s, "6 / 19", 1450, 848, 80, 20, 10, "#AFC0CE", true);
    notes(s, "Explica la ruta de una solicitud. El navegador carga React desde Cloudflare. La Pages Function reenvía /api a Render. El backend aplica las reglas y se conecta a Supabase, Cloudinary y Groq. Las claves nunca llegan al navegador.");
  }

  // 7
  {
    const s = p.slides.add(); s.background.fill = C.cream; addTitle(s, 7, "Frontend", "Estructura del frontend React");
    addBox(s, 80, 210, 520, 520, C.ink, C.ink);
    addText(s, "src/", 115, 245, 100, 28, 19, C.white, true);
    const tree = ["app/          router y protección", "components/   layout y UI", "features/     módulos funcionales", "lib/api/      cliente Axios", "types/        contratos del dominio", "styles/       Tailwind CSS", "test/         configuración Vitest"];
    tree.forEach((t,i)=>addText(s, t, 125, 295+i*55, 430, 34, 16, i===2?"#E6B07A":"#D5E0E8", i===2));
    card(s, "React Router", "Rutas públicas y privadas según sesión y rol.", 690, 220, 370, 150, C.brown);
    card(s, "TanStack Query", "Carga, caché, reintentos e invalidación de datos.", 1090, 220, 370, 150, C.green);
    card(s, "React Hook Form y Zod", "Formularios tipados y validación antes de llamar a la API.", 690, 405, 370, 150, C.gold);
    card(s, "Axios y TypeScript", "Cliente HTTP central y contratos reutilizables.", 1090, 405, 370, 150, C.teal);
    addText(s, "La organización por funcionalidades mantiene juntas las páginas, componentes y llamadas de cada módulo.", 690, 620, 770, 95, 22, C.ink, true);
    addFooter(s, 7); notes(s, "El frontend se organiza por funcionalidades. Cada módulo contiene su pantalla, componentes y API. React Query controla los datos del servidor, React Hook Form y Zod validan los formularios, y las rutas protegidas deciden qué puede ver cada rol.");
  }

  // 8
  {
    const s = p.slides.add(); s.background.fill = C.cream; addTitle(s, 8, "Backend", "Monolito modular con Spring Boot");
    const layers = [
      ["Controller", "HTTP, validación y códigos de respuesta", C.brown],
      ["Service", "Reglas, transacciones y autorización", C.gold],
      ["Repository", "Consultas JPA y SQL PostgreSQL", C.teal],
      ["Entity", "Modelo persistente y relaciones", C.blue],
    ];
    layers.forEach(([a,b,c],i)=>{addBox(s,90,220+i*125,660,92,c,c);addText(s,a,120,242+i*125,190,32,19,C.white,true);addText(s,b,330,244+i*125,390,40,14,C.white,false);});
    addText(s, "Módulos del dominio", 840, 220, 620, 38, 20, C.brown, true);
    const mods=["auth","proyecto","cotización","pago","expediente","documento","asignación","estudio","propuesta","trámite","reporte","auditoría","notificación","analítica","asistente"];
    mods.forEach((m,i)=>addPill(s,m,840+(i%3)*205,280+Math.floor(i/3)*70,175,[C.green,C.teal,C.blue][i%3]));
    addText(s, "Java 21 · Spring Boot · Spring Security · JPA · Flyway · Maven", 840, 670, 650, 46, 19, C.ink, true);
    addFooter(s, 8); notes(s, "El backend es un monolito modular. Cada dominio mantiene controlador, servicio, repositorio y entidades. La lógica crítica vive en los servicios, donde Spring administra transacciones y valida estados, propiedad y rol antes de modificar datos.");
  }

  // 9
  {
    const s = p.slides.add(); s.background.fill = C.cream; addTitle(s, 9, "API REST", "Servicios internos de la plataforma");
    const groups = [
      ["Acceso", "/auth · /perfil · /usuarios", C.brown], ["Operación", "/proyectos · /requerimientos", C.green],
      ["Comercial", "/cotizaciones · /pagos", C.gold], ["Técnico", "/asignaciones · /tareas · /estudios", C.teal],
      ["Diseño", "/propuestas · /observaciones", C.blue], ["Cierre", "/expedientes · /documentos · /tramites", C.red],
      ["Gestión", "/dashboard · /reportes · /auditoria", C.green], ["Inteligencia", "/analitica · /asistente", C.brown],
    ];
    groups.forEach(([a,b,c],i)=>{const x=80+(i%2)*750,y=215+Math.floor(i/2)*135;addBox(s,x,y,700,105,C.white,C.line);addRule(s,x,y,10,c,105);addText(s,a,x+35,y+18,180,30,17,C.ink,true);addText(s,b,x+220,y+20,440,52,15,C.muted,false);});
    addText(s, "Prefijo común  /api/v1", 80, 770, 500, 44, 22, C.ink, true);
    addText(s, "JSON · multipart · errores con correlationId", 860, 770, 650, 44, 18, C.muted, true);
    addFooter(s, 9); notes(s, "La API se divide por dominios. Todas las rutas usan el prefijo /api/v1. Los datos normales viajan como JSON; los documentos usan multipart. Los errores devuelven un identificador de correlación para encontrarlos en los logs.");
  }

  // 10
  {
    const s = p.slides.add(); s.background.fill = C.cream; addTitle(s, 10, "Integraciones", "Servicios externos utilizados");
    flowBox(s,"Cloudinary","Documentos, propuestas y comprobantes",95,235,310,C.green);
    flowBox(s,"Groq","Preguntas libres del asistente Lía",465,235,310,C.brown);
    flowBox(s,"SMTP","Verificación de correo",835,235,310,C.gold);
    flowBox(s,"Supabase","PostgreSQL administrado",1205,235,310,C.blue);
    addBox(s, 380, 480, 840, 170, C.ink, C.ink);
    addText(s, "API Spring Boot", 610, 515, 380, 42, 25, C.white, true);
    addText(s, "Centraliza las credenciales y valida cada operación antes de invocar un servicio externo.", 485, 575, 630, 55, 17, "#D5E0E8", false);
    [250,620,990,1360].forEach(x=>addText(s,"⌄",x,390,50,50,28,C.muted,true));
    addText(s, "Los archivos guardan URL, public_id, MIME, tamaño y categoría para mantener trazabilidad.", 260, 720, 1080, 58, 22, C.ink, true);
    addFooter(s, 10); notes(s, "Cloudinary conserva archivos; Groq responde preguntas libres; SMTP verifica correos; Supabase aloja PostgreSQL. El backend mantiene todas las credenciales y almacena metadatos que permiten relacionar cada archivo con su proyecto.");
  }

  // 11
  {
    const s = p.slides.add(); s.background.fill = C.cream; addTitle(s, 11, "Datos", "Base de datos PostgreSQL");
    await addImage(s, assets.logical, 620, 205, 900, 525, "contain", "Modelo lógico relacional de ATELIER");
    addStat(s,"27","tablas del esquema ejecutable",80,225,420,C.blue);
    addStat(s,"V1–V12","migraciones Flyway",80,390,420,C.green);
    addText(s, "Dominios principales", 80, 565, 420, 32, 18, C.brown, true);
    addText(s, "Identidad y seguridad\nProyectos y gestión comercial\nEjecución técnica y documentos\nTrámites, auditoría y analítica", 80, 610, 470, 145, 17, C.ink, false);
    addFooter(s, 11); notes(s, "PostgreSQL es la fuente única de datos. Flyway aplica las migraciones V1 a V12 y crea 27 tablas. El modelo se agrupa en seguridad, actores, proyectos, comercial, ejecución técnica, documentos, trámites, control y analítica.");
  }

  // 12
  {
    const s = p.slides.add(); s.background.fill = C.ink; addText(s,"12  SEGURIDAD",70,45,360,26,12,"#E6B07A",true);addText(s,"Seguridad aplicada en varias capas",70,90,1250,70,34,C.white,true);
    const sec=[
      ["1","Sesión","JWT breve y refresh HttpOnly",C.brown], ["2","Autorización","Rol, propiedad y asignación",C.gold],
      ["3","Reglas","Estados y transacciones",C.teal], ["4","Archivos","MIME, tamaño y compensación",C.green],
      ["5","Auditoría","Acciones y correlationId",C.blue],
    ];
    sec.forEach(([n,a,b,c],i)=>{const y=205+i*115;addBox(s,120,y,1360,88,"#17344C","#2B4B64");addBox(s,145,y+18,52,52,c,c,"rounded-full");addText(s,n,163,y+29,24,25,15,C.white,true);addText(s,a,230,y+21,260,30,18,C.white,true);addText(s,b,520,y+23,840,40,16,"#D5E0E8",false);});
    addText(s,"El frontend orienta la navegación; el backend toma la decisión final.",310,790,980,46,22,C.white,true);
    addText(s,"ATELIER 302",70,848,200,20,10,"#AFC0CE",true);addText(s,"12 / 19",1450,848,80,20,10,"#AFC0CE",true);
    notes(s, "La seguridad no depende de ocultar botones. El backend valida sesión, rol, propiedad, estado y relaciones del proyecto. Las transacciones impiden estados parciales y la auditoría permite reconstruir las operaciones relevantes.");
  }

  // 13
  {
    const s = p.slides.add(); s.background.fill = C.cream; addTitle(s, 13, "Acceso", "Roles y responsabilidades");
    const roles=[
      ["Administrador","Usuarios, pagos, auditoría y configuración",C.brown],
      ["Encargado","Proyectos, cotizaciones, equipo, propuestas y trámites",C.gold],
      ["Especialista","Tareas, estudios y documentos de proyectos asignados",C.teal],
      ["Cliente","Proyectos propios, cotizaciones, pagos y revisiones",C.green],
    ];
    roles.forEach(([a,b,c],i)=>{const x=80+(i%2)*750,y=220+Math.floor(i/2)*255;addBox(s,x,y,700,210,C.white,C.line);addBox(s,x+28,y+28,92,92,c,c,"rounded-full");addText(s,a[0],x+58,y+52,40,32,22,C.white,true);addText(s,a,x+150,y+30,500,34,21,C.ink,true);addText(s,b,x+150,y+82,480,86,17,C.muted,false);});
    addText(s,"La visibilidad siempre se filtra por rol, propiedad o asignación activa.",250,760,1100,46,22,C.ink,true);
    addFooter(s, 13); notes(s, "Explica la responsabilidad de cada rol. El administrador controla accesos y pagos; el encargado conduce el proyecto; el especialista trabaja únicamente en sus asignaciones; el cliente consulta y responde sobre sus propios proyectos.");
  }

  // 14
  {
    const s = p.slides.add(); s.background.fill = C.cream; addTitle(s, 14, "Aplicación", "Módulos principales de la web");
    await addImage(s, assets.commercial, 70, 210, 475, 310, "cover", "Módulo comercial");
    await addImage(s, assets.expediente, 565, 210, 475, 310, "cover", "Expediente y entregas");
    await addImage(s, assets.odoo, 1060, 210, 475, 310, "cover", "Gestión de proyectos");
    addText(s,"Comercial",70,540,475,30,18,C.brown,true);addText(s,"Cotizaciones, partidas y pagos",70,580,475,45,15,C.muted,false);
    addText(s,"Ejecución",565,540,475,30,18,C.green,true);addText(s,"Equipo, estudios, documentos y entregas",565,580,475,45,15,C.muted,false);
    addText(s,"Seguimiento",1060,540,475,30,18,C.teal,true);addText(s,"Estados, tareas, reportes y auditoría",1060,580,475,45,15,C.muted,false);
    addText(s,"Una misma ficha reúne el historial completo del proyecto.",350,700,900,56,26,C.ink,true);
    addFooter(s, 14); notes(s, "Muestra cómo los módulos se conectan. La gestión comercial inicia el proyecto; la ejecución técnica produce estudios y entregables; el seguimiento mantiene estados, tareas, reportes y auditoría en una sola ficha.");
  }

  // 15
  {
    const s = p.slides.add(); s.background.fill = C.cream; addTitle(s, 15, "Asistente", "Lía como ayuda contextual");
    addBox(s, 90, 220, 390, 390, C.ink, C.ink, "rounded-full");
    addText(s,"LÍA",185,340,210,70,44,C.white,true);addText(s,"Asistente de ATELIER",155,420,260,38,17,"#D5E0E8",false);
    flowBox(s,"Usuario","Pregunta desde la ruta actual",620,230,280,C.brown);addText(s,"›",915,270,40,40,28,C.muted,true);
    flowBox(s,"Backend","Agrega rol y reglas de seguridad",970,230,280,C.teal);addText(s,"›",1265,270,40,40,28,C.muted,true);
    flowBox(s,"Groq","Genera una orientación breve",1320,230,210,C.green);
    card(s,"Respuestas rápidas","Funcionan aun cuando Groq no está disponible.",620,440,420,155,C.gold);
    card(s,"Privacidad","No envía nombre, correo, contraseñas ni datos del proyecto.",1080,440,450,155,C.blue);
    addText(s,"Lía orienta al usuario; no cambia estados ni toma decisiones del proyecto.",615,665,915,70,24,C.ink,true);
    addFooter(s, 15); notes(s, "Lía ofrece respuestas rápidas y consultas libres. El backend añade el contexto de rol, limita el historial y llama a Groq. El asistente orienta sobre el uso del sistema, pero no consulta ni modifica proyectos de forma autónoma.");
  }

  // 16
  {
    const s = p.slides.add(); s.background.fill = C.cream; addTitle(s, 16, "Analítica", "Dashboard ejecutivo y machine learning");
    await addImage(s, assets.dashboardML, 650, 195, 875, 520, "contain", "Dashboard analítico desplegado");
    card(s,"Regresión logística","Calcula una probabilidad orientativa de retraso y prioriza proyectos.",80,220,470,145,C.red);
    card(s,"Regresión lineal","Proyecta solicitudes e ingresos para los siguientes tres meses.",80,395,470,145,C.gold);
    card(s,"Interpretación","R² muestra el ajuste de la tendencia; el encargado conserva la decisión final.",80,570,470,145,C.teal);
    addText(s,"Indicadores visibles: cartera, pendientes, riesgo, ingresos y distribución por estado.",650,745,875,48,20,C.ink,true);
    addFooter(s, 16); notes(s, "El dashboard combina información operativa con dos modelos ligeros. La regresión logística prioriza riesgo de retraso. La regresión lineal estima solicitudes e ingresos a tres meses. R² ayuda a interpretar el ajuste de la tendencia.");
  }

  // 17
  {
    const s = p.slides.add(); s.background.fill = C.cream; addTitle(s, 17, "Despliegue", "Infraestructura y recorrido de producción");
    const deploy=[
      ["GitHub","Código y CI",C.ink], ["Cloudflare","Frontend y proxy",C.brown], ["Render","API Spring Boot",C.teal],
      ["Supabase","PostgreSQL",C.blue], ["Cloudinary","Archivos",C.green],
    ];
    deploy.forEach(([a,b,c],i)=>{const x=60+i*310;flowBox(s,a,b,x,260,245,c);if(i<4)addText(s,"›",x+253,300,38,40,28,C.muted,true);});
    addBox(s,250,500,1100,160,C.white,C.line);addText(s,"Configuración segura",290,530,300,35,20,C.brown,true);
    addText(s,"Variables privadas en Render · CORS controlado · cookie Secure · migraciones Flyway al iniciar",290,585,960,44,18,C.ink,false);
    addText(s,"El navegador consume /api; Cloudflare reenvía la solicitud al backend.",300,710,1000,56,24,C.ink,true);
    addFooter(s, 17); notes(s, "El repositorio activa la construcción. Cloudflare publica la SPA y su función de proxy. Render ejecuta el backend y aplica Flyway. La API se conecta a Supabase y Cloudinary. La configuración sensible vive como variables privadas.");
  }

  // 18
  {
    const s = p.slides.add(); s.background.fill = C.cream; addTitle(s, 18, "Resultados", "Resultados técnicos y funcionales");
    addStat(s,"17","estados del proyecto",80,230,300,C.brown);
    addStat(s,"4","roles con permisos",440,230,300,C.gold);
    addStat(s,"27","tablas PostgreSQL",800,230,300,C.blue);
    addStat(s,"V12","migración analítica",1160,230,300,C.green);
    card(s,"Cobertura funcional","Solicitud, cotización, pago, ejecución, expediente, trámite y cierre.",80,450,440,190,C.green);
    card(s,"Calidad","Pruebas automatizadas de backend y frontend, lint, build y validación de reglas.",580,450,440,190,C.teal);
    card(s,"Trazabilidad","Historial, auditoría, notificaciones, reportes y documentos versionados.",1080,450,440,190,C.brown);
    addText(s,"El sistema ya permite demostrar el recorrido integral con los cuatro roles.",250,715,1100,62,26,C.ink,true);
    addFooter(s, 18); notes(s, "Resume los resultados verificables. El sistema cubre 17 estados, cuatro roles, 27 tablas y migraciones hasta V12. La calidad se respalda con pruebas automatizadas, compilación y reglas de autorización y transición.");
  }

  // 19
  {
    const s = p.slides.add(); s.background.fill = C.ink; addText(s,"19  CIERRE",70,45,300,26,12,"#E6B07A",true);addText(s,"Costos y conclusiones",70,90,1100,70,34,C.white,true);
    await addImage(s, assets.rural, 1010, 185, 520, 550, "cover", "Proyecto arquitectónico terminado");
    addText(s,"S/ 0",80,220,320,70,42,"#E6B07A",true);addText(s,"desembolso mensual actual en infraestructura",80,295,500,60,18,C.white,false);
    addText(s,"S/ 5 600",80,390,360,70,38,C.white,true);addText(s,"valor referencial del trabajo aportado",80,458,470,50,17,"#D5E0E8",false);
    addText(s,"S/ 150–250",80,555,380,60,32,"#E6B07A",true);addText(s,"reserva mensual sugerida para crecimiento inicial",80,620,520,52,17,C.white,false);
    addRule(s,650,210,5,"#47647B",500);
    addText(s,"Conclusiones",700,215,260,34,20,"#E6B07A",true);
    addText(s,"1  ATELIER centraliza el ciclo completo del proyecto.\n\n2  La arquitectura protege datos y mantiene trazabilidad.\n\n3  Lía y la analítica apoyan la atención y la toma de decisiones.\n\n4  La solución puede crecer según el uso de la empresa.",700,275,260,390,17,C.white,false);
    addText(s,"Demostración: iniciar sesión, abrir el dashboard, revisar un proyecto y mostrar la analítica.",160,765,1280,55,22,C.white,true);
    addText(s,"ATELIER 302",70,848,200,20,10,"#AFC0CE",true);addText(s,"19 / 19",1450,848,80,20,10,"#AFC0CE",true);
    notes(s, "Cierra con los costos y el aporte del proyecto. La infraestructura actual no genera desembolso mensual mientras se mantenga en los planes disponibles. El trabajo tiene un valor referencial y se propone una reserva cuando aumente el uso. Finaliza recordando centralización, seguridad y apoyo a decisiones.");
  }

  return p;
}

async function writeBlob(filePath, blob) {
  await fs.writeFile(filePath, new Uint8Array(await blob.arrayBuffer()));
}

async function main() {
  await fs.rm(BUILD, { recursive: true, force: true });
  await fs.mkdir(RENDER, { recursive: true });
  await fs.mkdir(path.dirname(FINAL), { recursive: true });

  const source = await buildSourceDeck();
  const slidePaths = [];
  for (let i = 0; i < source.slides.items.length; i++) {
    const slide = source.slides.getItem(i);
    const filePath = path.join(RENDER, `slide-${String(i + 1).padStart(2, "0")}.png`);
    await writeBlob(filePath, await source.export({ slide, format: "png", scale: 1 }));
    slidePaths.push(filePath);
  }
  await writeBlob(path.join(RENDER, "montage.webp"), await source.export({ format: "webp", montage: true }));

  const finalDeck = Presentation.create({ slideSize: { width: W, height: H } });
  for (let i = 0; i < slidePaths.length; i++) {
    const slide = finalDeck.slides.add();
    slide.background.fill = C.ink;
    await addImage(slide, slidePaths[i], 0, 0, W, H, "cover", `Diapositiva ${i + 1} de ATELIER 302`);
    slide.speakerNotes.text = source.slides.getItem(i).speakerNotes.text;
  }

  const candidate = path.join(BUILD, "candidate-image-deck.pptx");
  await (await PresentationFile.exportPptx(finalDeck)).save(candidate);

  const { finalizePresentation } = await import(pathToFileURL(path.join(SKILL_DIR, "container_tools", "artifact_tool_utils.mjs")).href);
  const result = await finalizePresentation({
    explicitTotalSlideCount: 19,
    requiredNativeTableOwnerSlides: [],
    requiredNativeChartOwnerSlides: [],
    workspaceDir: ROOT,
    candidatePath: candidate,
    finalPath: FINAL,
    pythonExecutable: RUNTIME_PYTHON,
    integrityValidatorPath: path.join(SKILL_DIR, "container_tools", "inspect_presentation_package_integrity.py"),
    layoutValidatorPath: path.join(SKILL_DIR, "container_tools", "inspect_presentation_layout_geometry.py"),
    layoutArgs: ["--expected-slide-size-emu", "15240000,8572500", "--validate-heading-fit"],
    verifyArtifactToolImport: true,
    receiptPath: path.join(BUILD, "validation.json"),
  });
  console.log(JSON.stringify({ final: FINAL, slides: slidePaths.length, validation: result }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
