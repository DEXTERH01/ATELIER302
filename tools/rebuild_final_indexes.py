from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn


DOCX = Path(r"E:\ATELIER_Proyectos\docs\ATELIER302_Proyecto_Final.docx")
TEMP = DOCX.with_name(DOCX.stem + "_tmp.docx")
FONT = "Times New Roman"


CONTENTS = [
    [
        ("ÍNDICE DE TABLAS", "v", 0), ("ÍNDICE DE FIGURAS", "vi", 0),
        ("INTRODUCCIÓN", "1", 0), ("CAPÍTULO 1. ASPECTOS GENERALES", "2", 0),
        ("1.1. Definición del problema", "2", 1), ("1.1.1. Descripción del problema", "2", 2),
        ("Antecedentes", "3", 2), ("Formulación del problema", "4", 2),
        ("1.2. Definición de objetivos", "5", 1), ("1.2.1. Objetivo general", "5", 2),
        ("1.2.2. Objetivos específicos", "5", 2), ("1.3. Alcances y limitaciones", "5", 1),
        ("1.4. Justificación", "6", 1), ("1.5. Requerimientos funcionales y no funcionales", "7", 1),
        ("CAPÍTULO 2. MARCO TEÓRICO", "8", 0), ("2.1. Antecedentes", "8", 1),
        ("2.1.1. Antecedentes internacionales", "8", 2), ("2.1.2. Antecedentes nacionales", "9", 2),
        ("2.1.3. Estado del arte", "10", 2), ("2.1.4. Descripción de las alternativas TIC", "10", 2),
    ],
    [
        ("Alternativa 1. Plataforma web a medida", "10", 3),
        ("Alternativa 2. Google Workspace con AppSheet", "12", 3),
        ("Alternativa 3. Odoo Community", "14", 3),
        ("Evaluación multicriterio", "15", 2),
        ("2.2. Marco de referencia del sistema", "16", 1),
        ("2.2.1. Fundamentos teóricos", "16", 2), ("2.2.2. Tendencias actuales", "17", 2),
        ("2.2.3. Conclusión del marco teórico", "17", 2), ("2.2.4. Alcance del sistema", "18", 2),
        ("2.2.5. Especificación y entorno", "18", 2), ("2.2.6. Seguridad informática", "19", 2),
        ("2.2.7. Normas, estándares y ciclo de vida", "19", 2), ("2.2.8. Arquitectura de software", "19", 2),
        ("CAPÍTULO 3. DESARROLLO DE LA SOLUCIÓN", "21", 0),
        ("3.1. Metodología propuesta", "21", 1), ("3.2. Prototipos y evolución", "21", 1),
        ("3.3. Diagrama de casos de uso", "22", 1), ("3.4. Diagrama de secuencia", "22", 1),
        ("3.5. Diagrama de clases", "23", 1), ("3.6. Modelos de datos", "24", 1),
        ("3.6.1. Modelo conceptual", "24", 2), ("3.6.2. Modelo lógico relacional", "25", 2),
        ("3.6.3. Modelo físico PostgreSQL", "27", 2), ("3.7. Implementación tecnológica", "32", 1),
        ("3.8. Verificación técnica", "33", 1),
    ],
    [
        ("CAPÍTULO 4. RESULTADOS", "34", 0), ("4.1. Resultados", "34", 1),
        ("4.1.1. Estado técnico de la versión final", "34", 2),
        ("4.1.2. Cobertura funcional alcanzada", "34", 2),
        ("4.1.3. Validación operativa simulada", "35", 2),
        ("4.1.4. Cumplimiento de los objetivos", "36", 2),
        ("4.1.5. Limitaciones de cierre", "36", 2),
        ("4.2. Presupuesto y sostenibilidad", "36", 1),
        ("4.2.1. Supuestos económicos", "36", 2),
        ("4.2.2. Valorización del aporte no desembolsado", "37", 2),
        ("4.2.3. Beneficio y escenario de crecimiento", "37", 2),
        ("4.2.4. Medidas de sostenibilidad", "38", 2),
        ("CONCLUSIONES", "39", 0), ("RECOMENDACIONES", "39", 0),
        ("BIBLIOGRAFÍAS", "40", 0), ("ANEXOS", "42", 0),
        ("Anexo 1. Lean Canvas", "42", 1), ("Anexo 2. Project Charter", "42", 1),
        ("Anexo 3. Diagrama de Ishikawa", "43", 1), ("Anexo 4. Cronograma del proyecto", "45", 1),
        ("Anexo 5. Estructura de Desglose del Trabajo", "45", 1),
        ("Anexo 6. Proceso Bizagi", "46", 1), ("Anexo 7. Prototipos del sistema", "47", 1),
        ("Anexo 8. Prototipo en AppSheet", "50", 1), ("Anexo 9. Prototipo en Odoo", "52", 1),
    ],
]

TABLES = [
    ("Tabla 1. Cuadro comparativo del estado del arte y ATELIER 302", "10"),
    ("Tabla 2. Evaluación multicriterio de las alternativas TIC", "15"),
    ("Tabla 3. Agrupación de las 25 tablas PostgreSQL", "26"),
    ("Tabla 4. Verificación técnica de la versión final", "34"),
    ("Tabla 5. Cobertura funcional de la solución", "35"),
    ("Tabla 6. Comparación simulada de tiempos operativos", "35"),
    ("Tabla 7. Evaluación del cumplimiento de objetivos", "36"),
    ("Tabla 8. Presupuesto operativo actual", "37"),
    ("Tabla 9. Valorización económica del trabajo aportado", "37"),
    ("Tabla 10. Escenarios simulados de sostenibilidad", "38"),
    ("Tabla 11. Lienzo Lean Canvas para ATELIER 302", "42"),
    ("Tabla 12. Project Charter del proyecto", "43"),
]

FIGURES = [
    ("Figura 1. Diagrama de casos de uso del sistema ATELIER", "22"),
    ("Figura 2. Diagrama de secuencia del flujo integral", "23"),
    ("Figura 3. Diagrama de clases simplificado", "24"),
    ("Figura 4. Modelo conceptual del sistema ATELIER", "25"),
    ("Figura 5. Modelo lógico relacional del sistema ATELIER", "26"),
    ("Figura 6. Diagrama de causa y efecto", "42"),
    ("Figura 7. Diagrama de Gantt", "45"),
    ("Figura 8. Estructura de Desglose del Trabajo", "45"),
    ("Figura 9. Proceso Bizagi de gestión de proyectos", "46"),
    ("Figura 10. Reunión Teams de ATELIER", "47"),
    ("Figura 11. Segunda evidencia de reunión Teams", "47"),
    ("Figura 12. Propuesta 1 pantalla 1 Dashboard", "47"),
    ("Figura 13. Propuesta 1 pantalla 2 Registro de clientes", "48"),
    ("Figura 14. Propuesta 1 pantalla 3 Cotizador", "48"),
    ("Figura 15. Propuesta 1 pantalla 4 Taller de anteproyecto", "49"),
    ("Figura 16. Propuesta 1 pantalla 5 Coordinación técnica", "49"),
    ("Figura 17. Propuesta 2 pantalla 1 Tablero AppSheet", "50"),
    ("Figura 18. Propuesta 2 pantalla 2 Formulario", "51"),
    ("Figura 19. Propuesta 2 pantalla 3 Cotizaciones", "51"),
    ("Figura 20. Propuesta 2 pantalla 4 Entregas", "51"),
    ("Figura 21. Propuesta 2 pantalla 5 Repositorio", "52"),
    ("Figura 22. Propuesta 3 pantalla 1 Kanban Odoo", "53"),
    ("Figura 23. Propuesta 3 pantalla 2 CRM Odoo", "53"),
    ("Figura 24. Propuesta 3 pantalla 3 Presupuestos", "53"),
    ("Figura 25. Propuesta 3 pantalla 4 Tareas", "54"),
    ("Figura 26. Propuesta 3 pantalla 5 Portal del cliente", "54"),
]


def text_of(element):
    return "".join(element.xpath(".//w:t/text()")).strip()


def run(text, size=9.2, bold=False):
    r = OxmlElement("w:r")
    rpr = OxmlElement("w:rPr")
    fonts = OxmlElement("w:rFonts")
    fonts.set(qn("w:ascii"), FONT)
    fonts.set(qn("w:hAnsi"), FONT)
    rpr.append(fonts)
    sz = OxmlElement("w:sz")
    sz.set(qn("w:val"), str(round(size * 2)))
    rpr.append(sz)
    if bold:
        rpr.append(OxmlElement("w:b"))
    r.append(rpr)
    t = OxmlElement("w:t")
    t.text = text
    r.append(t)
    return r


def title(text, page_break=False):
    p = OxmlElement("w:p")
    ppr = OxmlElement("w:pPr")
    p.append(ppr)
    if page_break:
        ppr.append(OxmlElement("w:pageBreakBefore"))
    jc = OxmlElement("w:jc")
    jc.set(qn("w:val"), "center")
    ppr.append(jc)
    spacing = OxmlElement("w:spacing")
    spacing.set(qn("w:after"), "160")
    ppr.append(spacing)
    p.append(run(text, 13, True))
    return p


def line(label, page, level=0, size=9.2):
    p = OxmlElement("w:p")
    ppr = OxmlElement("w:pPr")
    p.append(ppr)
    ind = OxmlElement("w:ind")
    ind.set(qn("w:left"), str(level * 250))
    ppr.append(ind)
    spacing = OxmlElement("w:spacing")
    spacing.set(qn("w:before"), "0")
    spacing.set(qn("w:after"), "0")
    spacing.set(qn("w:line"), "205")
    spacing.set(qn("w:lineRule"), "auto")
    ppr.append(spacing)
    tabs = OxmlElement("w:tabs")
    tab = OxmlElement("w:tab")
    tab.set(qn("w:val"), "right")
    tab.set(qn("w:leader"), "dot")
    tab.set(qn("w:pos"), "8856")
    tabs.append(tab)
    ppr.append(tabs)
    p.append(run(label, size, level == 0))
    tab_run = OxmlElement("w:r")
    tab_run.append(OxmlElement("w:tab"))
    p.append(tab_run)
    p.append(run(page, size))
    return p


def rebuild():
    doc = Document(DOCX)
    body = doc.element.body
    children = list(body.iterchildren())
    start = next(i for i, e in enumerate(children) if text_of(e) in {"ÍNDICE DE CONTENIDO", "INDICE DE CONTENIDO"})
    end = next(i for i, e in enumerate(children[start + 1:], start + 1) if text_of(e) == "INTRODUCCION")
    marker = children[end]
    for element in children[start:end]:
        body.remove(element)

    items = []
    for i, entries in enumerate(CONTENTS):
        items.append(title("ÍNDICE DE CONTENIDO", page_break=i > 0))
        items.extend(line(label, page, level, 9.1) for label, page, level in entries)
    items.append(title("ÍNDICE DE TABLAS", page_break=True))
    items.extend(line(label, page, 0, 8.7) for label, page in TABLES)
    items.append(title("ÍNDICE DE FIGURAS"))
    items.extend(line(label, page, 0, 8.4) for label, page in FIGURES[:8])
    items.append(title("ÍNDICE DE FIGURAS CONTINUACIÓN", page_break=True))
    items.extend(line(label, page, 0, 8.5) for label, page in FIGURES[8:])

    for element in items:
        marker.addprevious(element)
    ppr = marker.get_or_add_pPr()
    if ppr.find(qn("w:pageBreakBefore")) is None:
        ppr.append(OxmlElement("w:pageBreakBefore"))

    doc.save(TEMP)
    TEMP.replace(DOCX)
    print(DOCX)


if __name__ == "__main__":
    rebuild()
