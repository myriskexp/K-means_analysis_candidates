# Segmentación de candidatos con K-means (v2)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-2563eb?style=flat-square&logo=githubpages&logoColor=white)](https://myriskexp.github.io/K-means_analysis_candidates/)
[![Deploy to GitHub Pages](https://github.com/myriskexp/K-means_analysis_candidates/actions/workflows/deploy.yml/badge.svg)](https://github.com/myriskexp/K-means_analysis_candidates/actions/workflows/deploy.yml)

🔗 **Sitio ejecutivo (EN/ES):** https://myriskexp.github.io/K-means_analysis_candidates/

Segmentación de 10,348 candidatos de una plataforma de empleo en Colombia en **8 segmentos agrupados en 4 familias**, con un pipeline reproducible, validado estadísticamente y pensado para apoyar decisiones de reclutamiento.

Esta es la segunda versión del proyecto. La primera se entregó a un cliente; esta versión la rehace con rigor metodológico y deja documentado qué se corrigió y por qué.

> **Confidencialidad.** El análisis se hizo sobre una base seudonimizada (sin nombres, documentos, contactos ni direcciones). **La base no se incluye en este repositorio**; solo se publican el notebook, las figuras y una tabla de resultados agregados.

## Resultado en una mirada

| Familia | % | Segmentos | Rasgo distintivo |
|---|---|---|---|
| Núcleo con experiencia | 44.8 | Con experiencia (estudios finalizados / interrumpidos), Maduros con experiencia | Experiencia declarada; roles operativos y de logística |
| Talento de entrada | 35.9 | Estudiantes en curso; Sin experiencia declarada (estudios finalizados / interrumpidos) | Sin experiencia registrada o aún estudiando |
| Perfil especializado | 10.6 | Bilingües profesionales | Inglés 2.4 de 4 y mayor escolaridad |
| Búsqueda intensiva | 8.6 | Alta actividad de búsqueda | 4.7 aplicaciones por candidato frente a 1.2-1.4 |

Los segmentos se validan con variables que **no entraron al modelo**: los bilingües se sobre-representan en intérprete/traductor (×8.4) y agente de call center (×4.2); los maduros, en conducción, servicios generales y mensajería (×1.6 a 1.8).

## Qué se corrigió respecto a la v1

| Problema en la v1 | Corrección en la v2 |
|---|---|
| Dos clústeres (~2% c/u) eran artefactos del z-score sobre variables casi constantes (Español, Otros idiomas) | Esas variables salen del modelo y quedan como descriptivas; Español nativo ya no diferencia a los segmentos (V de Cramér = 0.03) |
| Número de clústeres elegido solo con el método del codo | Barrido de k con inercia, silhouette, Calinski-Harabasz y Davies-Bouldin, más estabilidad por bootstrap y comparación contra datos permutados |
| Variables binarias dominaban la distancia (~80%) | Z-score con tope ±3 para igualar el peso de las 7 variables |
| Dummies sin categoría de referencia (la región pesaba 10 ejes) | Región y género solo describen; estado de estudios con 2 dummies y referencia |
| Identificador reconstruido por índice | `Codigo_candidato` como llave en todo el pipeline, con validaciones `assert` |
| Rutas de guardado de otro proyecto, sin markdown, celdas con resultados erróneos | Rutas relativas, semilla fija, markdown en cada decisión y registro de decisiones de limpieza |
| PCA presentado como segunda segmentación | PCA solo para visualizar (2D y 3D) |

## Metodología

1. **Carga y validación** de la base (forma, clave única, ausencia de datos personales).
2. **Diagnóstico de calidad** y decisiones de limpieza documentadas una por una: menores de 18 (se mantienen con bandera), región sin identificar y extranjeros (se mantienen como categorías), experiencia en blanco (se mantiene en 0 con bandera), tope en el percentil 99 para aplicaciones, exclusión de un registro corrupto en origen, y descarte de `Fecha_aplicacion` por inversión día/mes.
3. **Variables del modelo (7):** edad (con tope p99), escolaridad, inglés, experiencia, aplicaciones (tope p99 + log1p) y dos dummies de estado de estudios.
4. **Elección de k = 8** con estabilidad bootstrap (ARI medio 0.92), silhouette de 0.305 y ganancia sobre el azar; descartados k = 9 y 10 por clústeres menores al 6%.
5. **Contraste con un segundo método** (Ward): ARI 0.61 y AMI 0.70.
6. **Pruebas estadísticas** sobre variables externas al modelo: chi-cuadrado con V de Cramér y corrección de Holm.
7. **Sensibilidad:** sin menores de 18 (ARI 0.99), sin tope ±3 (0.95), con otra semilla (0.99) y sin experiencia en blanco (0.77).
8. **Perfiles e interpretación:** mapa de calor, PCA en 2D y 3D, nombres de segmentos y recomendación de negocio.

## Recomendación de negocio

1. **Bilingües (10.6%):** prioridad para vacantes con inglés; contacto dirigido en lugar de convocatoria masiva.
2. **Núcleo con experiencia (44.8%):** canal por defecto para roles operativos y de logística; los maduros, para conducción, mensajería y servicios generales.
3. **Talento de entrada (35.9%):** corregir el formulario antes de decidir con estos segmentos (hacer obligatoria la experiencia o permitir "sin experiencia" explícito). Para estudiantes, esquemas compatibles con estudiar.
4. **Búsqueda intensiva (8.6%):** responder rápido y filtrar por ajuste, no por volumen de aplicaciones.

## Limitaciones

- **Estructura de grupos débil:** silhouette de 0.305 y ganancia de solo 0.06 sobre datos sin estructura conjunta. Es una tipología útil de perfiles, no grupos naturales nítidos.
- **Experiencia en blanco:** el 99% de los "sin experiencia" dejó el campo vacío. No se puede distinguir "sin experiencia" de "no diligenció". También afecta a estudiantes (38%), bilingües (26%) y alta actividad (16%).
- **Variables discretas:** K-means cruza las binarias; las continuas aportan los perfiles de edad, inglés y aplicaciones.
- **Alta actividad:** parte de su afinidad con muchas ocupaciones es mecánica (más aplicaciones, más tipologías).
- **Género inferido por nombre** en el 73% de los casos; solo se usa de forma descriptiva (efecto despreciable).
- **Alcance:** un solo mes (junio de 2025) y una sola plataforma; sin resultados de contratación no se valida el valor predictivo de los segmentos.
- **Visualización:** el PCA explica 45.6% de la varianza en 2D y 59.0% en 3D, por lo que los segmentos se solapan en el plano.

## Estructura del repositorio

```
├── analysis/
│   ├── Candidatos_KMeans_PCA_v2.ipynb   # notebook público (v2), ejecutado
│   ├── perfiles_clusters.csv            # perfiles agregados por segmento
│   ├── intervalos_segmentos.csv         # intervalos de confianza agregados por segmento
│   └── figuras/                         # gráficos generados por el notebook
├── src/                                 # sitio web React + Vite (reporte ejecutivo EN/ES)
├── .github/workflows/deploy.yml         # publica el sitio en GitHub Pages en cada push a main
└── README.md
```

La base de candidatos y cualquier archivo con datos individuales están excluidos del repositorio (`.gitignore` bloquea `*.xlsx`, `*.xls` y `data/`).

## Sitio web

Reporte ejecutivo bilingüe que presenta los resultados de la v2 para lectores no técnicos (RR. HH., finanzas, operaciones). Usa las mismas figuras de `analysis/figuras/`.

```bash
npm ci
npm run dev      # desarrollo local
npm run build    # genera dist/ (lo hace el workflow al publicar)
```

## Cómo reproducirlo

- **Entorno:** Python 3.12 con pandas, numpy, scikit-learn, scipy, statsmodels, matplotlib y plotly.
- **Datos:** el notebook espera una base seudonimizada en `data/Base_Candidatos_LIMPIA.xlsx` con una fila por candidato y las columnas descritas en su bloque de contexto. Al no incluirse la base, para reproducirlo se necesita una con la misma estructura.
- **Ejecución:** abrir el notebook y usar *Restart & Run All*. Todo el notebook usa `random_state = 42`. Los pasos de estabilidad y sensibilidad son los más lentos.

## Autor

Davidmegu | MyRiskExp
