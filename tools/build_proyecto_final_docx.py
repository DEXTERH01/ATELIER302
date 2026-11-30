from __future__ import annotations

import copy
from pathlib import Path

from docx import Document
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(r"E:\ATELIER_Proyectos")
SOURCE = ROOT / "docs" / "ATELIER302_Avance3_Actualizado.docx"
OUTPUT = ROOT / "docs" / "ATELIER302_Proyecto_Final.docx"

FONT = "Times New Roman"
HEADER_FILL = "1F4E78"
ALT_FILL = "EAF2F8"
BORDER = "D9D9D9"


def element_text(element) -> str:
    return "".join(element.xpath(".//w:t/text()")).strip()


def set_run_font(run, size: float = 12, bold: bool | None = None, italic: bool | None = None, color="000000"):
    run.font.name = FONT
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), FONT)
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), FONT)
    run.font.size = Pt(size)
    run.font.color.rgb = RGBColor.from_string(color)
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


def overwrite_paragraph(paragraph, text: str, *, size=12, bold=False, italic=False, align=WD_ALIGN_PARAGRAPH.JUSTIFY):
    for run in paragraph.runs:
        run._element.getparent().remove(run._element)
    paragraph.alignment = align
    paragraph.paragraph_format.space_after = Pt(6)
    paragraph.paragraph_format.line_spacing = 1.5
    run = paragraph.add_run(text)
    set_run_font(run, size=size, bold=bold, italic=italic)
    return paragraph


def replace_runs(paragraph, replacements: dict[str, str]):
    for run in paragraph.runs:
        for old, new in replacements.items():
            if old in run.text:
                run.text = run.text.replace(old, new)
                set_run_font(run, run.font.size.pt if run.font.size else 12, run.bold, run.italic)


def add_paragraph_before(doc, marker, text="", *, size=12, bold=False, italic=False,
                         align=WD_ALIGN_PARAGRAPH.JUSTIFY, before=0, after=6,
                         line_spacing=1.5, keep_with_next=False, page_break_before=False,
                         left_indent=0, first_line_indent=0):
    p = doc.add_paragraph()
    marker.addprevious(p._p)
    p.alignment = align
    fmt = p.paragraph_format
    fmt.space_before = Pt(before)
    fmt.space_after = Pt(after)
    fmt.line_spacing = line_spacing
    fmt.keep_with_next = keep_with_next
    fmt.page_break_before = page_break_before
    if left_indent:
        fmt.left_indent = Inches(left_indent)
    if first_line_indent:
        fmt.first_line_indent = Inches(first_line_indent)
    if text:
        r = p.add_run(text)
        set_run_font(r, size=size, bold=bold, italic=italic)
    return p


def add_heading(doc, marker, text, level=1, page_break=False):
    sizes = {1: 14, 2: 12, 3: 11.5}
    return add_paragraph_before(
        doc, marker, text, size=sizes.get(level, 12), bold=True,
        align=WD_ALIGN_PARAGRAPH.LEFT, before=8 if level > 1 else 0,
        after=6, line_spacing=1.15, keep_with_next=True,
        page_break_before=page_break,
    )


def add_body(doc, marker, text):
    return add_paragraph_before(
        doc, marker, text, size=12, align=WD_ALIGN_PARAGRAPH.JUSTIFY,
        after=6, line_spacing=1.5, first_line_indent=0.45,
    )


def add_bullet(doc, marker, text):
    p = add_paragraph_before(
        doc, marker, align=WD_ALIGN_PARAGRAPH.JUSTIFY, after=3,
        line_spacing=1.25, left_indent=0.35, first_line_indent=-0.2,
    )
    r = p.add_run("• " + text)
    set_run_font(r, 11.5)
    return p


def set_cell_shading(cell, fill: str):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=80, start=90, bottom=80, end=90):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for tag, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{tag}"))
        if node is None:
            node = OxmlElement(f"w:{tag}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_table_borders(table):
    tbl_pr = table._tbl.tblPr
    borders = tbl_pr.find(qn("w:tblBorders"))
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tbl_pr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        node = OxmlElement(f"w:{edge}")
        node.set(qn("w:val"), "single")
        node.set(qn("w:sz"), "6")
        node.set(qn("w:space"), "0")
        node.set(qn("w:color"), BORDER)
        borders.append(node)


def repeat_header(row):
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def format_table(table, widths: list[float], font_size=8.8):
    table.autofit = False
    set_table_borders(table)
    repeat_header(table.rows[0])
    for row_i, row in enumerate(table.rows):
        for col_i, cell in enumerate(row.cells):
            cell.width = Inches(widths[col_i])
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            set_cell_margins(cell)
            if row_i == 0:
                set_cell_shading(cell, HEADER_FILL)
            elif row_i % 2 == 0:
                set_cell_shading(cell, ALT_FILL)
            for p in cell.paragraphs:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER if col_i > 0 and len(cell.text) < 35 else WD_ALIGN_PARAGRAPH.LEFT
                p.paragraph_format.space_before = Pt(0)
                p.paragraph_format.space_after = Pt(0)
                p.paragraph_format.line_spacing = 1.05
                for run in p.runs:
                    set_run_font(run, font_size, bold=(row_i == 0), color="FFFFFF" if row_i == 0 else "000000")


def add_table(doc, marker, number: int, title: str, headers: list[str], rows: list[list[str]],
              widths: list[float], note: str, font_size=8.8):
    add_paragraph_before(doc, marker, f"Tabla {number}", size=10.5, bold=True,
                         align=WD_ALIGN_PARAGRAPH.LEFT, before=6, after=0,
                         line_spacing=1.0, keep_with_next=True)
    add_paragraph_before(doc, marker, title, size=10.5, italic=True,
                         align=WD_ALIGN_PARAGRAPH.LEFT, after=3,
                         line_spacing=1.0, keep_with_next=True)
    table = doc.add_table(rows=1, cols=len(headers))
    marker.addprevious(table._tbl)
    for i, value in enumerate(headers):
        table.rows[0].cells[i].text = value
    for values in rows:
        cells = table.add_row().cells
        for i, value in enumerate(values):
            cells[i].text = str(value)
    format_table(table, widths, font_size=font_size)
    add_paragraph_before(doc, marker, note, size=9.5, italic=True,
                         align=WD_ALIGN_PARAGRAPH.JUSTIFY, before=2, after=6,
                         line_spacing=1.0)
    return table


def style_existing_table_new_row(table, row_index: int):
    row = table.rows[row_index]
    for col_i, cell in enumerate(row.cells):
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        set_cell_margins(cell)
        if row_index % 2 == 0:
            set_cell_shading(cell, ALT_FILL)
        for p in cell.paragraphs:
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.0
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            for run in p.runs:
                set_run_font(run, 8.5)


def replace_chapter_four(doc):
    body = doc.element.body
    children = list(body.iterchildren())
    start = next(i for i, e in enumerate(children) if element_text(e) == "CAPITULO 4")
    end = next(i for i, e in enumerate(children[start + 1:], start + 1) if element_text(e) == "BIBLIOGRAFÍAS")
    marker = children[end]
    for element in children[start:end]:
        body.remove(element)

    add_heading(doc, marker, "CAPITULO 4", 1, page_break=True)
    add_heading(doc, marker, "RESULTADOS", 1)
    add_heading(doc, marker, "4.1. Resultados", 2)
    add_body(doc, marker,
             "La versión final de ATELIER Gestión Digital cubre el ciclo de un proyecto arquitectónico desde la solicitud del cliente hasta el cierre. El sistema integra la gestión comercial, la ejecución técnica, el expediente digital, las propuestas, los trámites, las notificaciones y la auditoría en una sola aplicación. Los resultados de esta sección separan la evidencia obtenida del repositorio de la evaluación operativa simulada, de modo que las cifras de productividad no se presenten como mediciones de producción.")

    add_heading(doc, marker, "4.1.1. Estado técnico de la versión final", 3)
    add_body(doc, marker,
             "El repositorio se encuentra compilable y con el flujo principal implementado. La arquitectura actual utiliza React y TypeScript en Cloudflare Pages, una API REST con Java 21 y Spring Boot en Render, PostgreSQL administrado en Supabase, Cloudinary para archivos y Groq como servicio opcional del asistente Lía. Las migraciones Flyway V1 a V11 conforman el esquema ejecutable de 25 tablas.")
    add_table(doc, marker, 4, "Verificación técnica de la versión final al 30 de noviembre de 2026",
              ["Elemento", "Resultado comprobado", "Estado"], [
                  ["Backend", "91 pruebas enumeradas: 89 aprobadas, 2 omitidas por falta de Docker y 0 fallos", "Conforme"],
                  ["Frontend", "41 pruebas aprobadas en 16 archivos y análisis estático sin errores", "Conforme"],
                  ["Compilación", "Build de producción Vite exitoso; 2 185 módulos transformados", "Conforme"],
                  ["Base de datos", "11 migraciones Flyway y 25 tablas en el esquema ejecutable", "Implementado"],
                  ["Datos demostrativos", "13 usuarios, 5 clientes, 8 empleados y 17 proyectos distribuidos en los 17 estados", "Disponible"],
                  ["Infraestructura", "Cloudflare Pages, Render, Supabase, Cloudinary y Groq en modalidad gratuita", "Operativa según configuración"],
              ], [1.2, 4.2, 1.1],
              "Nota. La verificación local fue ejecutada el 30 de noviembre de 2026. Las dos pruebas de migración requieren Docker y Testcontainers. Fuente: elaboración propia a partir del repositorio del proyecto.", 8.5)

    add_heading(doc, marker, "4.1.2. Cobertura funcional alcanzada", 3)
    add_body(doc, marker,
             "La solución implementa los módulos necesarios para que los cuatro roles trabajen sobre una fuente común de información. La autorización combina controles por rol, propiedad, asignación y estado del proyecto; por ello, una operación visible en la interfaz puede ser rechazada si no cumple las reglas de negocio.")
    add_table(doc, marker, 5, "Cobertura funcional de la solución",
              ["Proceso", "Resultado implementado", "Evidencia disponible"], [
                  ["Acceso y seguridad", "Registro, inicio y cierre de sesión, refresh rotativo HttpOnly, perfiles y verificación de correo", "Pruebas de autenticación, autorización y correo"],
                  ["Gestión comercial", "Clientes, proyectos, requerimientos, cotizaciones versionadas, comprobantes y validación de pagos", "Flujo demo y pruebas de servicios"],
                  ["Ejecución técnica", "Especialidades, asignaciones, tareas, estudios y control del avance", "Panel técnico y reglas transaccionales"],
                  ["Diseño y revisión", "Propuestas, conformidad, observaciones y cobro adicional desde la tercera ronda", "Versionado y pruebas de propuestas"],
                  ["Expediente y trámite", "Documentos, expediente final, observaciones de entidad, resolución, aprobación o no viabilidad", "Datos demo y pruebas del trámite"],
                  ["Control de gestión", "Notificaciones, historial, auditoría y cuatro reportes Excel", "Pantallas, exportaciones y pruebas"],
                  ["Asistencia", "Respuestas rápidas y consultas contextuales mediante Lía y Groq", "Pruebas del endpoint y modo degradado"],
              ], [1.4, 3.5, 1.6],
              "Nota. Se considera implementada una función cuando existe código ejecutable, regla de autorización y evidencia automatizada o demostrativa. Fuente: elaboración propia.", 8.2)

    add_heading(doc, marker, "4.1.3. Validación operativa simulada", 3)
    add_body(doc, marker,
             "Para estimar el efecto operativo en una empresa pequeña se simuló un mes de trabajo con 17 proyectos, cuatro perfiles de usuario y diez repeticiones por actividad. Los tiempos del escenario manual representan el uso de hojas de cálculo, mensajes y carpetas separadas; los tiempos con ATELIER corresponden al recorrido guiado sobre los datos demostrativos. Esta simulación sirve para evaluar viabilidad y no reemplaza una medición en producción.")
    add_table(doc, marker, 6, "Comparación simulada de tiempos operativos",
              ["Actividad", "Antes (min)", "Con ATELIER (min)", "Reducción"], [
                  ["Registrar un proyecto y sus requerimientos", "18,0", "6,0", "66,7 %"],
                  ["Localizar estado y último documento", "12,0", "2,0", "83,3 %"],
                  ["Preparar y enviar una cotización", "35,0", "10,0", "71,4 %"],
                  ["Consolidar el estado de pagos", "25,0", "5,0", "80,0 %"],
                  ["Preparar un reporte de avance", "50,0", "8,0", "84,0 %"],
                  ["Rastrear una decisión o cambio", "15,0", "3,0", "80,0 %"],
                  ["Promedio", "25,8", "5,7", "77,9 %"],
              ], [3.3, 1.05, 1.2, 0.95],
              "Nota. Datos simulados con diez repeticiones por actividad. La reducción se calculó como (tiempo anterior - tiempo con ATELIER) / tiempo anterior. Fuente: elaboración propia.", 8.6)
    add_body(doc, marker,
             "El resultado simulado muestra que la mayor mejora se concentra en la preparación de reportes y en la búsqueda de información. La centralización también permite que el cliente consulte avances autorizados sin solicitar cada archivo por mensajería. Como resultado cualitativo, el historial, la auditoría y las versiones reducen la dependencia de la memoria del equipo para explicar quién realizó una acción y en qué estado quedó el proyecto.")

    add_heading(doc, marker, "4.1.4. Cumplimiento de los objetivos", 3)
    add_table(doc, marker, 7, "Evaluación del cumplimiento de objetivos",
              ["Objetivo", "Indicador de cierre", "Resultado"], [
                  ["Centralizar la información", "Un expediente digital y una ficha de proyecto por caso", "Cumplido en el alcance"],
                  ["Controlar tareas y especialidades", "Asignaciones, responsables, fechas y estados trazables", "Cumplido en el alcance"],
                  ["Mejorar la transparencia para el cliente", "Consulta de proyectos propios, propuestas, documentos y trámites autorizados", "Cumplido en el alcance"],
                  ["Controlar cotizaciones y pagos", "Versiones, vigencia, aceptación y activación solo con adelanto validado", "Cumplido en el alcance"],
                  ["Conservar trazabilidad", "Historial, auditoría, notificaciones y correlación de errores", "Cumplido en el alcance"],
                  ["Demostrar viabilidad económica", "Operación actual sin desembolso por infraestructura", "Cumplido con condición de cuotas"],
              ], [2.0, 3.6, 0.9],
              "Nota. El cumplimiento se refiere al alcance funcional definido para la versión académica final. Fuente: elaboración propia.", 8.4)

    add_heading(doc, marker, "4.1.5. Limitaciones de cierre", 3)
    add_body(doc, marker,
             "La versión final es demostrable y cuenta con verificación automatizada, pero todavía requiere conservar la evidencia de una ejecución integral sobre el despliegue definitivo. Las dos pruebas Testcontainers deben ejecutarse en un entorno con Docker; la verificación de correo necesita un remitente SMTP real; y el retiro de Netlify debe confirmarse después del periodo de observación de Cloudflare Pages. La pasarela bancaria, la integración directa con municipalidades, la firma digital y una aplicación móvil permanecen fuera del alcance.")

    add_heading(doc, marker, "4.2. Presupuesto y sostenibilidad", 2)
    add_heading(doc, marker, "4.2.1. Supuestos económicos", 3)
    add_body(doc, marker,
             "ATELIER 302 es una empresa pequeña y la carga demostrativa se mantiene dentro de las modalidades gratuitas de los servicios utilizados. Por esa razón, el presupuesto diferencia el desembolso monetario actual de la valorización económica del trabajo y los recursos aportados. Un costo de S/ 0 significa que no se realizó un pago adicional en el escenario actual; no significa que el servicio sea ilimitado ni que mantendrá esa condición de manera permanente.")

    add_table(doc, marker, 8, "Presupuesto operativo actual",
              ["Componente", "Servicio o recurso", "Modalidad", "Costo mensual"], [
                  ["Frontend", "Cloudflare Pages y Pages Functions", "Plan gratuito", "S/ 0,00"],
                  ["Backend", "Render", "Plan gratuito", "S/ 0,00"],
                  ["Base de datos", "Supabase PostgreSQL", "Plan gratuito", "S/ 0,00"],
                  ["Archivos", "Cloudinary", "Plan gratuito", "S/ 0,00"],
                  ["Asistente", "Groq", "Cuota gratuita habilitada", "S/ 0,00"],
                  ["Repositorio y CI", "GitHub", "Plan gratuito", "S/ 0,00"],
                  ["Dominio", "Subdominio técnico de Cloudflare", "Incluido", "S/ 0,00"],
                  ["Equipos e internet", "Recursos existentes de la empresa", "Costo absorbido", "S/ 0,00 adicional"],
                  ["Total de desembolso actual", "", "", "S/ 0,00"],
              ], [1.25, 2.55, 1.5, 1.2],
              "Nota. El costo actual depende de mantener el consumo dentro de las cuotas gratuitas y de no adquirir un dominio propio. Fuente: elaboración propia.", 8.2)

    add_heading(doc, marker, "4.2.2. Valorización del aporte no desembolsado", 3)
    add_body(doc, marker,
             "Aunque el desembolso de infraestructura es cero, el desarrollo tiene un valor económico. Para evitar que la gratuidad de los proveedores oculte este esfuerzo, se valorizaron 280 horas de trabajo a una tarifa académica simulada de S/ 20,00 por hora.")
    add_table(doc, marker, 9, "Valorización económica del trabajo aportado",
              ["Actividad", "Horas", "Tarifa referencial", "Subtotal"], [
                  ["Análisis del proceso y diseño funcional", "32", "S/ 20,00", "S/ 640,00"],
                  ["Frontend y experiencia de usuario", "70", "S/ 20,00", "S/ 1 400,00"],
                  ["Backend, reglas y seguridad", "92", "S/ 20,00", "S/ 1 840,00"],
                  ["Base de datos y migraciones", "36", "S/ 20,00", "S/ 720,00"],
                  ["Pruebas, documentación y despliegue", "50", "S/ 20,00", "S/ 1 000,00"],
                  ["Total valorizado", "280", "", "S/ 5 600,00"],
              ], [2.8, 0.75, 1.4, 1.25],
              "Nota. La tarifa es un supuesto académico para estimar el aporte en especie; no representa un pago realizado ni una obligación de la empresa. Fuente: elaboración propia.", 8.5)

    add_heading(doc, marker, "4.2.3. Beneficio y escenario de crecimiento", 3)
    add_body(doc, marker,
             "Con una reducción media simulada de 20,1 minutos por operación y 120 operaciones recurrentes al mes, la plataforma liberaría aproximadamente 40,2 horas mensuales. Valorizadas a S/ 20,00 por hora, equivalen a S/ 804,00 mensuales de capacidad operativa. Bajo este supuesto, el valor aportado de S/ 5 600,00 se recuperaría económicamente en cerca de siete meses, mientras que el retorno sobre el desembolso monetario actual es inmediato porque la infraestructura no genera pago adicional.")
    add_table(doc, marker, 10, "Escenarios simulados de sostenibilidad",
              ["Escenario", "Condición operativa", "Reserva mensual sugerida", "Decisión"], [
                  ["Actual", "17 proyectos demo y uso de baja concurrencia", "S/ 0", "Monitorear cuotas y respaldos"],
                  ["Crecimiento inicial", "30 a 60 proyectos activos y cargas diarias", "S/ 150 a S/ 250", "Evaluar el primer servicio de pago"],
                  ["Operación consolidada", "Más de 60 proyectos, mayor almacenamiento y disponibilidad", "S/ 400 a S/ 700", "Contratar capacidad, dominio y respaldo"],
              ], [1.25, 2.7, 1.35, 1.2],
              "Nota. Los montos son reservas internas simuladas y no cotizaciones de los proveedores. Deben revisarse con las tarifas vigentes antes de contratar. Fuente: elaboración propia.", 8.2)

    add_heading(doc, marker, "4.2.4. Medidas de sostenibilidad", 3)
    for item in [
        "Revisar mensualmente el consumo de cómputo, almacenamiento, transferencia y solicitudes de cada proveedor.",
        "Definir alertas internas al alcanzar el 80 % de una cuota y aprobar un tope mensual antes de cambiar de plan.",
        "Realizar copias de seguridad de PostgreSQL y conservar un inventario de los archivos almacenados en Cloudinary.",
        "Archivar o comprimir evidencia histórica que ya no requiera consulta frecuente, sin eliminar la trazabilidad legal o contractual.",
        "Mantener separadas las cuentas personales, académicas y productivas, y rotar las credenciales de integración.",
        "Reevaluar el presupuesto cuando aumenten los proyectos activos, el tamaño de archivos o la necesidad de disponibilidad continua.",
    ]:
        add_bullet(doc, marker, item)

    add_heading(doc, marker, "CONCLUSIONES", 1, page_break=True)
    for item in [
        "ATELIER Gestión Digital integra en una sola plataforma los procesos comerciales, técnicos, documentales y administrativos previstos para la empresa.",
        "La versión final implementa el recorrido desde la solicitud hasta el cierre mediante 17 estados de proyecto, reglas transaccionales y autorización para cuatro roles.",
        "La verificación del 30 de noviembre de 2026 confirmó 89 pruebas backend y 41 pruebas frontend aprobadas, sin fallos; dos pruebas de migración quedaron omitidas por falta de Docker.",
        "La simulación operativa estimó una reducción promedio de 77,9 % en seis actividades recurrentes, principalmente por la centralización de documentos, estados y reportes.",
        "El desembolso actual de infraestructura es S/ 0 porque la empresa utiliza planes gratuitos y recursos existentes; el aporte de desarrollo se valorizó en S/ 5 600,00 como costo no desembolsado.",
        "La continuidad del sistema depende de controlar cuotas, respaldos, credenciales y crecimiento; la gratuidad actual no debe interpretarse como garantía permanente.",
    ]:
        add_bullet(doc, marker, item)

    add_heading(doc, marker, "RECOMENDACIONES", 1)
    for item in [
        "Ejecutar y documentar el recorrido integral con los cuatro roles sobre Cloudflare Pages, Render, Supabase y Cloudinary antes de la presentación final.",
        "Ejecutar las pruebas Testcontainers en CI o en un equipo con Docker y conservar el resultado de las migraciones Flyway V1 a V11.",
        "Configurar un remitente SMTP real, comprobar la verificación de correo y retirar las cuentas demostrativas antes de trabajar con clientes reales.",
        "Confirmar el retiro de Netlify después del periodo de observación y actualizar todas las referencias públicas al dominio definitivo de Cloudflare Pages.",
        "Aplicar un control mensual de cuotas y activar una reserva operativa cuando el consumo supere el 80 % de cualquier plan gratuito.",
        "Repetir la medición de tiempos con usuarios reales durante al menos un mes para reemplazar los datos simulados por indicadores observados.",
    ]:
        add_bullet(doc, marker, item)


def update_existing_content(doc):
    # Portada: conserva todas las imágenes y el formato existente.
    cover = doc.paragraphs[0]
    for run in cover.runs:
        if "Gestión de Proyectos Arquitectónicos ATELIER 302" in run.text:
            run.text = run.text.replace(
                "“Gestión de Proyectos Arquitectónicos ATELIER 302”",
                "“Gestión de Proyectos Arquitectónicos ATELIER 302”\nProyecto Final",
            )

    global_replacements = {
        "Netlify": "Cloudflare Pages",
        "V1 a V9": "V1 a V11",
    }
    for p in doc.paragraphs:
        replace_runs(p, global_replacements)
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    replace_runs(p, global_replacements)

    # Introducción actualizada a proyecto final y stack real.
    intro = next(p for p in doc.paragraphs if p.text.startswith("El presente informe describe el análisis"))
    overwrite_paragraph(
        intro,
        "El presente informe describe el análisis, diseño, implementación y evaluación final de ATELIER Gestión Digital, una plataforma web orientada a centralizar el ciclo de vida de los proyectos arquitectónicos del estudio ATELIER 302. La solución integra clientes y requerimientos, cotizaciones versionadas, pagos, especialistas, tareas, estudios, propuestas, expediente digital, trámites, notificaciones, auditoría, reportes y el asistente Lía. La versión final utiliza React y TypeScript en Cloudflare Pages, una API REST con Java 21 y Spring Boot en Render, PostgreSQL en Supabase, Cloudinary para los archivos y Groq como servicio opcional de asistencia. El documento presenta la solución construida, su verificación técnica y los resultados y costos simulados para una empresa pequeña.",
    )

    # Consistencia del modelo físico final.
    for p in doc.paragraphs:
        if p.text.startswith("• Capa de Persistencia Relacional:"):
            overwrite_paragraph(p, "• Capa de Persistencia Relacional: PostgreSQL en Supabase, administrado mediante migraciones Flyway V1 a V11. El esquema ejecutable contiene 25 tablas: 22 tablas funcionales del snapshot académico y tres tablas técnicas para refresh tokens, correlativos y verificación de correo.")
        elif p.text.startswith("El modelo lógico define claves primarias"):
            overwrite_paragraph(p, "El modelo lógico define claves primarias, claves foráneas, cardinalidades y tipos de datos independientes del despliegue. El snapshot académico reúne 22 tablas funcionales; las migraciones Flyway agregan refresh_tokens, correlativos_proyecto y verificaciones_correo, con lo cual el esquema ejecutable alcanza 25 tablas.")
        elif p.text.startswith("El modelo físico oficial de este avance"):
            overwrite_paragraph(p, "El modelo físico consolidado se conserva en database/01_supabase_postgresql.sql y utiliza tipos y funciones propias de PostgreSQL, como UUID, SMALLSERIAL, BOOLEAN, TIMESTAMPTZ, NUMERIC, JSONB y gen_random_uuid(). La versión para SQL Server no forma parte de este documento. En el despliegue, las migraciones Flyway V1 a V11 son la fuente ejecutable del esquema; el script siguiente corresponde al snapshot académico de 22 tablas funcionales.")
        elif p.text == "3.7. Implementación Tecnológica":
            p.paragraph_format.keep_with_next = True
        elif p.text.startswith("La solución se implementó como un monolito modular"):
            overwrite_paragraph(p, "La solución se implementó como un monolito modular con una SPA React 19 y TypeScript, publicada en Cloudflare Pages mediante una Pages Function para el proxy /api. La API REST usa Java 21 y Spring Boot 3.5 en Render. PostgreSQL en Supabase conserva la información, Cloudinary almacena archivos y Groq atiende las consultas libres del asistente Lía sin exponer su clave al navegador.")
        elif p.text.startswith("El 21 de octubre de 2026 se ejecutó la verificación"):
            overwrite_paragraph(p, "El 30 de noviembre de 2026 se ejecutó la verificación local de la versión final. Maven enumeró 91 pruebas backend: 89 fueron aprobadas, 2 pruebas Flyway se omitieron porque el equipo no disponía de Docker y no se registraron fallos ni errores. El frontend superó el análisis estático, aprobó 41 pruebas en 16 archivos y generó la compilación de producción con Vite, transformando 2 185 módulos. La validación desplegada integral continúa como evidencia de cierre y no se sustituye con estas pruebas automatizadas.")

    # Tabla 3: 25 tablas del esquema ejecutable.
    caption = next(p for p in doc.paragraphs if p.text == "Agrupación funcional de las 22 tablas del modelo académico PostgreSQL")
    overwrite_paragraph(caption, "Agrupación funcional de las 25 tablas del esquema ejecutable PostgreSQL", size=10.5, italic=True, align=WD_ALIGN_PARAGRAPH.LEFT)
    table = doc.tables[2]
    cells = table.add_row().cells
    cells[0].text = "Soporte técnico"
    cells[1].text = "refresh_tokens, correlativos_proyecto, verificaciones_correo"
    cells[2].text = "Rotación de sesión, códigos atómicos y confirmación de correo"
    style_existing_table_new_row(table, len(table.rows) - 1)

    # Bibliografía tecnológica final.
    for p in doc.paragraphs:
        if p.text.startswith("Cloudflare Pages. (2026). Modern Web Hosting"):
            overwrite_paragraph(p, "Cloudflare. (2026). Cloudflare Pages documentation. https://developers.cloudflare.com/pages/", size=11, align=WD_ALIGN_PARAGRAPH.LEFT)
            break

    bibliography = next(p for p in doc.paragraphs if p.text == "BIBLIOGRAFÍAS")
    bibliography.paragraph_format.page_break_before = True
    bibliography.paragraph_format.keep_with_next = True

    # Renumeración de las dos tablas de anexos tras las siete tablas del capítulo 4.
    annex_started = False
    for p in doc.paragraphs:
        if p.text == "ANEXOS":
            annex_started = True
        elif annex_started and p.text == "Tabla 5":
            overwrite_paragraph(p, "Tabla 11", size=10.5, bold=True, align=WD_ALIGN_PARAGRAPH.LEFT)
        elif annex_started and p.text == "Tabla 6":
            overwrite_paragraph(p, "Tabla 12", size=10.5, bold=True, align=WD_ALIGN_PARAGRAPH.LEFT)


def build():
    doc = Document(SOURCE)
    update_existing_content(doc)
    replace_chapter_four(doc)
    doc.core_properties.title = "ATELIER 302 Proyecto Final"
    doc.core_properties.subject = "Gestión digital de proyectos arquitectónicos"
    doc.core_properties.keywords = "ATELIER, proyecto final, arquitectura, PostgreSQL, Spring Boot, React"
    doc.save(OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    build()
