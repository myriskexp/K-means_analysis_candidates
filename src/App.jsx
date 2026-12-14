import { useState, useEffect } from "react";
import logo from "./assets/myriskexp-logo.png";
import figPca from "../analysis/figuras/p12_pca_segmentos.png";
import figHeatmap from "../analysis/figuras/p14_perfil_segmentos.png";
import figKSweep from "../analysis/figuras/p06_barrido_k.png";
import figStability from "../analysis/figuras/p07_estabilidad_k.png";
import figLift from "../analysis/figuras/p10_lift_ocupaciones.png";

const REPO_URL = "https://github.com/myriskexp/K-means_analysis_candidates";
const NOTEBOOK_URL = `${REPO_URL}/blob/main/analysis/Candidatos_KMeans_PCA_v2.ipynb`;

// ─── SEGMENT COLORS (grouped by family) ───────────────────────────────────────
const C = {
  core1: "#1D4ED8",
  core2: "#3B82F6",
  core3: "#93C5FD",
  entry1: "#C2410C",
  entry2: "#F97316",
  entry3: "#FDBA74",
  special: "#7C3AED",
  search: "#16A34A",
};

// Shared numbers from the v2 notebook (aggregates only)
const SEG = {
  expDone: { pct: "20.9%", n: "2,165", value: 20.92 },
  expInt: { pct: "12.4%", n: "1,288", value: 12.45 },
  mature: { pct: "11.5%", n: "1,187", value: 11.47 },
  students: { pct: "15.6%", n: "1,611", value: 15.57 },
  noExpInt: { pct: "11.7%", n: "1,212", value: 11.71 },
  noExpDone: { pct: "8.7%", n: "896", value: 8.66 },
  bilingual: { pct: "10.6%", n: "1,095", value: 10.58 },
  search: { pct: "8.6%", n: "894", value: 8.64 },
};

// ─── BILINGUAL CONTENT SCHEMA ─────────────────────────────────────────────────
const content = {
  en: {
    nav: {
      overview: "Overview",
      summary: "Executive Summary",
      context: "Business Context",
      data: "Data Scope",
      method: "Method",
      findings: "Findings",
      visuals: "Visual Insights",
      implications: "Implications",
      recommendations: "Recommendations",
      limitations: "Limitations",
      appendix: "Appendix",
    },
    badge: "Anonymized Case Study · Version 2",
    labels: {
      riskFlag: "Data-quality flag",
      candidates: "candidates",
      family: "Family",
      avgAge: "Avg. age",
      education: "Education (0–8)",
      english: "English (0–4)",
      experience: "Declared experience",
      searchBehavior: "Applications",
      topRoles: "Over-represented roles (lift vs. total)",
      donutSegments: "segments",
      techStack: "Tech Stack",
      fixesV1: "Issue in v1",
      fixesV2: "Fix in v2",
      openNotebook: "Open the notebook on GitHub",
    },
    hero: {
      subtitle: "Risk Analysis & Decision Intelligence",
      title: "Candidate Segmentation Using K-Means Clustering",
      description:
        "A rebuilt, statistically validated segmentation of 10,348 job applicants from an online job board in Colombia: 8 candidate profiles grouped into 4 families that support recruitment decisions.",
      cta1: "View Findings",
      cta2: "Method Summary",
      cta3: "Recommendations",
      stats: [
        { value: "10,348", label: "Candidates Analyzed" },
        { value: "8", label: "Segments" },
        { value: "4", label: "Segment Families" },
        { value: "7", label: "Model Variables" },
      ],
    },
    summary: {
      title: "Executive Summary",
      intro:
        "This is version 2 of the analysis. Version 1 was delivered to a client; this version rebuilds it with stronger methodology and documents every correction. The applicant base splits into four families of profiles.",
      takeaways: [
        {
          icon: "🧱",
          title: "Experienced core: 44.8%",
          text: "Almost half of applicants declare work experience. They split by study status (completed or interrupted) and age, with a distinct mature group averaging 44 years. This is the default pipeline for operational and logistics roles.",
        },
        {
          icon: "🌱",
          title: "Entry-level talent: 35.9%",
          text: "Students currently enrolled plus two segments with no declared experience. Warning: 99% of the 'no experience' candidates left the field blank, so the form, not the people, may be driving this group.",
        },
        {
          icon: "🌐",
          title: "Specialized bilingual profile: 10.6%",
          text: "The most distinct segment: English 2.4 out of 4 and the highest education. It is 8.4× over-represented in interpreter/translator roles and 4.2× in call-center agent roles.",
        },
        {
          icon: "🔁",
          title: "Intensive search: 8.6%",
          text: "Candidates who apply to 4.7 openings on average versus 1.2–1.4 in every other segment. Applying more does not mean a better fit, so screen them on fit rather than volume.",
        },
        {
          icon: "🧪",
          title: "Validated, with honest limits",
          text: "Segments are stable under resampling (mean ARI 0.92 at k = 8) and confirmed by occupations that never entered the model. The cluster structure is moderate (silhouette 0.305): a useful typology, not sharp natural groups.",
        },
      ],
    },
    context: {
      title: "Business Context",
      subtitle: "Why This Analysis Matters",
      problem:
        "A staffing and workforce-solutions firm publishes openings on an online job board in Colombia and needed to know who actually applies. Manual profiling of thousands of applicants a month was not viable, so the goal was a small set of interpretable profiles to guide sourcing and screening.",
      stakeholders: [
        {
          role: "HR & Talent Acquisition",
          icon: "👥",
          text: "Route each opening to the profiles most likely to fit it, and avoid mass calls when a targeted contact works better (for example, bilingual roles).",
        },
        {
          role: "Finance & Resource Planning",
          icon: "💰",
          text: "Size recruitment effort by profile: a large experienced core, a large entry-level pool and two small but distinct niches.",
        },
        {
          role: "Operations & Service Delivery",
          icon: "⚙️",
          text: "Anticipate which profiles feed operational, logistics, driving and service roles, and where the data is too weak to decide.",
        },
      ],
      scope:
        "Version 1 (k = 4) was delivered to the client in 2025. A later quality review found two artificial clusters and other methodological issues. Version 2 (December 2026) rebuilds the pipeline from a pseudonymized base, validates it statistically and replaces the original findings on this site.",
    },
    dataScope: {
      title: "Data & Analysis Scope",
      subtitle: "What Was Analyzed — In Plain Terms",
      description:
        "One month of applications (June 2025) from a single online job board. The base was pseudonymized before analysis: names, ID numbers, contacts and addresses were split into a restricted file that is not used here. Neither the base nor any candidate-level record is published.",
      items: [
        { label: "Population", value: "10,348 unique candidates (one corrupted record excluded)" },
        {
          label: "Model variables (7)",
          value: "Age, education level, English level, declared experience, number of applications, currently studying, studies interrupted",
        },
        {
          label: "Descriptive only",
          value: "Region, gender, native Spanish, other languages and 53 occupation categories: used to describe and validate segments, never to build them",
        },
        { label: "Applications", value: "1.55 per candidate on average (median 1), capped at the 99th percentile (7) for the model" },
      ],
      caveats: [
        "31% of candidates left the experience field blank; it is kept as 0 with a flag and tested in a sensitivity run",
        "201 candidates are under 18; they stay in the base with a flag (removing them changes nothing: ARI 0.99)",
        "Application dates have day and month swapped in the source and cover a single month, so they are not used",
        "Gender is inferred from first names in 73% of cases, so it is only descriptive",
      ],
      caveatTitle: "Data Quality Notes",
    },
    method: {
      title: "Method Summary",
      subtitle: "How the Segmentation Was Performed",
      intro:
        "K-means groups candidates who share characteristics without predefined categories. Version 2 adds the checks that version 1 lacked: every cleaning decision is documented, the number of groups is chosen with several criteria, and the result is tested against a second method, random data and alternative scenarios.",
      steps: [
        {
          title: "Load, validate and clean",
          desc: "Shape, unique key and absence of personal data are checked with assertions. Fourteen cleaning decisions are documented one by one (minors, unknown region, blank experience, outliers, corrupted row).",
        },
        {
          title: "Select and scale 7 variables",
          desc: "Near-constant variables (native Spanish, other languages) leave the model. Applications are capped at p99 and log-transformed. All 7 variables use z-scores capped at ±3 so that no binary variable dominates the distance.",
        },
        {
          title: "Choose k = 8",
          desc: "k from 2 to 10 compared with inertia, silhouette, Calinski-Harabasz and Davies-Bouldin, plus bootstrap stability and a comparison with permuted data. k = 8 has the best worst-case stability (mean ARI 0.92, min 0.71) and the largest gain over random (0.06).",
        },
        {
          title: "Contrast with a second method",
          desc: "Ward hierarchical clustering reproduces much of the solution (ARI 0.61, AMI 0.70).",
        },
        {
          title: "Validate with external variables",
          desc: "Chi-square with Cramér's V and Holm correction: 30 of 53 occupations differ significantly across segments. Native Spanish no longer separates segments (V = 0.03), confirming the v1 artifact is gone.",
        },
        {
          title: "Sensitivity and interpretation",
          desc: "The solution holds with another seed (ARI 0.99), without minors (0.99) and without the ±3 cap (0.95); it moves more without blank-experience records (0.77). PCA is used only to visualize.",
        },
      ],
      fixesTitle: "What changed from version 1",
      fixes: [
        ["Two clusters (~2% each) were artifacts of z-scoring near-constant variables (native Spanish, other languages)", "Those variables leave the model and only describe segments"],
        ["Number of clusters chosen only with the elbow method", "Four quality metrics, bootstrap stability and a comparison against permuted data"],
        ["Binary variables carried ~80% of the distance", "Z-scores capped at ±3 so the 7 variables weigh evenly"],
        ["Dummies without a reference category (region weighed 10 axes)", "Region and gender only describe; study status uses 2 dummies with a reference"],
        ["Candidate ID rebuilt from the row index", "Pseudonymous key kept through the whole pipeline, checked with assertions"],
        ["PCA presented as a second segmentation", "PCA used only for 2D and 3D visualization"],
      ],
      artifacts:
        "The public notebook, aggregated result tables and all figures are in the repository's analysis/ folder. No candidate-level data is included in any public material.",
    },
    findings: {
      title: "Segment Results",
      subtitle: "Eight Candidate Profiles in Four Families",
      clusters: [
        {
          id: 1,
          name: "Experienced, completed studies",
          family: "Experienced core",
          color: C.core1,
          ...SEG.expDone,
          avgAge: "24.7 years",
          education: "3.3 (high school level)",
          english: "0.04",
          experience: "100%",
          searchBehavior: "1.2 per candidate",
          topRoles: [
            { role: "Warehouse assistant", lift: 1.19 },
            { role: "General assistant", lift: 1.01 },
          ],
          interpretation:
            "The largest segment: young, experienced and with finished studies. Default pipeline for operational and logistics roles.",
          riskFlag: false,
        },
        {
          id: 2,
          name: "Experienced, interrupted studies",
          family: "Experienced core",
          color: C.core2,
          ...SEG.expInt,
          avgAge: "28.0 years",
          education: "3.2 (high school level)",
          english: "0.07",
          experience: "100%",
          searchBehavior: "1.2 per candidate",
          topRoles: [
            { role: "General services", lift: 1.29 },
            { role: "Operator", lift: 1.23 },
          ],
          interpretation:
            "Same experience profile as above, but every candidate interrupted their studies. Leans toward general services and operator roles.",
          riskFlag: false,
        },
        {
          id: 3,
          name: "Mature, experienced",
          family: "Experienced core",
          color: C.core3,
          ...SEG.mature,
          avgAge: "43.9 years",
          education: "3.2 (high school level)",
          english: "0.07",
          experience: "94%",
          searchBehavior: "1.3 per candidate",
          topRoles: [
            { role: "Driver", lift: 1.79 },
            { role: "General services", lift: 1.7 },
            { role: "Courier / delivery", lift: 1.58 },
          ],
          interpretation:
            "Defined by age (44 vs. 28 overall). The natural source for driving, courier and general-services openings.",
          riskFlag: false,
        },
        {
          id: 4,
          name: "Current students",
          family: "Entry-level talent",
          color: C.entry1,
          ...SEG.students,
          avgAge: "24.1 years",
          education: "4.4 (technical level)",
          english: "0.08",
          experience: "62% (38% blank)",
          searchBehavior: "1.3 per candidate",
          topRoles: [
            { role: "Assistant", lift: 1.82 },
            { role: "Promoter", lift: 1.81 },
            { role: "Advisor", lift: 1.27 },
          ],
          interpretation:
            "All currently studying, with above-average education. Suited to schedules compatible with study, such as assistant and promoter roles.",
          riskFlag: false,
        },
        {
          id: 5,
          name: "No declared experience, interrupted studies",
          family: "Entry-level talent",
          color: C.entry2,
          ...SEG.noExpInt,
          avgAge: "28.8 years",
          education: "2.9 (below high school)",
          english: "0.03",
          experience: "0% (99.8% blank)",
          searchBehavior: "1.3 per candidate",
          topRoles: [
            { role: "General services", lift: 1.56 },
            { role: "Operator", lift: 1.33 },
            { role: "Driver", lift: 1.17 },
          ],
          interpretation:
            "Almost all left the experience field blank, so we cannot tell 'no experience' from 'did not fill it in'. Fix the form before deciding with this segment.",
          riskFlag: true,
        },
        {
          id: 6,
          name: "No declared experience, completed studies",
          family: "Entry-level talent",
          color: C.entry3,
          ...SEG.noExpDone,
          avgAge: "24.4 years",
          education: "3.0 (high school level)",
          english: "0.03",
          experience: "0% (98.8% blank)",
          searchBehavior: "1.2 per candidate",
          topRoles: [
            { role: "Warehouse assistant", lift: 1.25 },
            { role: "General services", lift: 1.08 },
          ],
          interpretation:
            "Young, finished studies, experience field blank. Same data-quality caveat as the previous segment.",
          riskFlag: true,
        },
        {
          id: 7,
          name: "Bilingual professionals",
          family: "Specialized profile",
          color: C.special,
          ...SEG.bilingual,
          avgAge: "23.7 years",
          education: "5.1 (technologist / university)",
          english: "2.37",
          experience: "74%",
          searchBehavior: "1.4 per candidate",
          topRoles: [
            { role: "Interpreter / translator", lift: 8.42 },
            { role: "Call-center agent", lift: 4.22 },
            { role: "Analyst", lift: 3.12 },
          ],
          interpretation:
            "The most distinct segment. Priority profile for any opening that requires English; reach them with targeted contact instead of mass calls.",
          riskFlag: false,
        },
        {
          id: 8,
          name: "High search activity",
          family: "Intensive search",
          color: C.search,
          ...SEG.search,
          avgAge: "30.1 years",
          education: "3.2 (high school level)",
          english: "0.09",
          experience: "83%",
          searchBehavior: "4.7 per candidate",
          topRoles: [
            { role: "Assistant", lift: 2.4 },
            { role: "Driver", lift: 2.38 },
            { role: "Courier / delivery", lift: 2.29 },
          ],
          interpretation:
            "Defined by volume of applications; otherwise close to average. Part of their spread across occupations is mechanical (more applications touch more categories).",
          riskFlag: false,
        },
      ],
    },
    visuals: {
      title: "Visual Insights",
      subtitle: "Figures Generated by the Notebook",
      clusterDistTitle: "Segment Size Distribution",
      mapTitle: "2D Segment Map (PCA, visualization only)",
      mapDesc:
        "PC1 (27.8%) is education: higher schooling, current studies and English to the right. PC2 (17.8%) is labor maturity: experience and age at the top. Together they explain 45.6% of the variance, so segments overlap; assignment uses all 7 variables.",
      familyTitle: "Families of Segments",
      familyData: [
        { region: "Experienced core", pct: "44.8%", n: "4,640" },
        { region: "Entry-level talent", pct: "35.9%", n: "3,719" },
        { region: "Specialized profile", pct: "10.6%", n: "1,095" },
        { region: "Intensive search", pct: "8.6%", n: "894" },
      ],
      demographicTitle: "Base Snapshot",
      demographics: [
        { label: "Candidates", value: "10,348 (June 2025, one job board)" },
        { label: "Average age", value: "28.0 years (median 25)" },
        { label: "Declared experience", value: "69% (31% left the field blank)" },
        { label: "Applications", value: "1.55 per candidate (median 1)" },
        { label: "Largest region", value: "36.7% of candidates (regions anonymized)" },
        { label: "Under 18", value: "201 candidates, kept with a flag" },
      ],
      galleryTitle: "Model Selection and Validation",
      gallery: [
        { key: "heatmap", caption: "Segment profiles: standard deviations from the overall mean for each model variable." },
        { key: "kSweep", caption: "Quality metrics for k = 2 to 10 (inertia, silhouette, Calinski-Harabasz, Davies-Bouldin)." },
        { key: "stability", caption: "Bootstrap stability (ARI) and gain over permuted data by k." },
        { key: "lift", caption: "Occupation lift by segment: categories that never entered the model." },
      ],
    },
    implications: {
      title: "Decision Implications",
      subtitle: "What This Means for Each Function",
      functions: [
        {
          name: "HR & Talent Acquisition",
          icon: "👥",
          items: [
            "Send English-required openings straight to the bilingual segment (10.6%) with direct outreach.",
            "Use the experienced core (44.8%) as the default pool for operational and logistics roles; draw on the mature segment for driving, courier and general services.",
            "Screen high-activity applicants (8.6%) on fit, not on how many openings they applied to.",
          ],
        },
        {
          name: "Finance & Planning",
          icon: "💰",
          items: [
            "Most volume comes from two families (80.7%); niche profiles are small but easy to target, so outreach can be cheaper per hire.",
            "Do not budget programs for the 'no experience' segments until the form problem is fixed; their size may be inflated by blank fields.",
          ],
        },
        {
          name: "Operations & Delivery",
          icon: "⚙️",
          items: [
            "Match roles to segments using the occupation lifts rather than demographics alone.",
            "Offer study-compatible schedules to current students (15.6%), who lean toward assistant and promoter roles.",
          ],
        },
        {
          name: "Data & Product",
          icon: "🔗",
          items: [
            "Make the experience section mandatory or add an explicit 'no experience' option on the application form.",
            "Collect hiring outcomes so the segments can be tested for predictive value, not just description.",
          ],
        },
      ],
    },
    recommendations: {
      title: "Recommendations & Next Steps",
      subtitle: "From Insight to Action",
      shortTerm: {
        title: "Short-Term Actions",
        items: [
          "Bilingual professionals: priority for openings with English (interpretation, bilingual call center, analyst); targeted contact instead of mass calls.",
          "Experienced core: default channel for operational and logistics roles; mature candidates for driving, courier and general services.",
          "High search activity: respond quickly and filter by fit, not by volume of applications.",
        ],
      },
      mediumTerm: {
        title: "Medium-Term Actions",
        items: [
          "Fix the application form before making decisions with the entry-level segments (mandatory experience section or an explicit 'no experience' option).",
          "For current students, design study-compatible schemes (assistant, promoter).",
          "Add more months and sources to test whether the profiles are stable over time.",
        ],
      },
      monitoring: {
        title: "Monitoring & Decision Checkpoints",
        items: [
          "Link segments to hiring and retention outcomes to measure their predictive value.",
          "Re-run the pipeline with new data and compare against this solution with ARI.",
          "Track the share of blank experience fields after the form change.",
        ],
      },
      inaction: {
        title: "Risks of Inaction",
        items: [
          "Deciding on 'no experience' segments that may only reflect an incomplete form.",
          "Losing scarce bilingual candidates to slower, mass-call processes.",
          "Rewarding application volume instead of fit in high-activity candidates.",
        ],
      },
    },
    limitations: {
      title: "Limitations & Responsible Use",
      subtitle: "What This Analysis Cannot Tell You",
      items: [
        {
          title: "Moderate cluster structure",
          text: "Silhouette is 0.305 and the gain over data without joint structure is only 0.06. Treat the segments as a useful typology of profiles, not as sharp natural groups.",
        },
        {
          title: "Blank experience field",
          text: "99% of the 'no experience' candidates left the field empty; it also affects students (38%), bilingual (26%) and high-activity (16%) candidates. 'No experience' and 'did not fill in' cannot be told apart.",
        },
        {
          title: "Discrete variables",
          text: "K-means essentially crosses the binary variables (experience, study status); the continuous ones shape the age, English and application profiles.",
        },
        {
          title: "Scope",
          text: "One month and one job board. Without hiring outcomes, the predictive value of the segments is not validated.",
        },
        {
          title: "Avoid over-interpretation",
          text: "Segments are statistical groupings for planning and process design, not assessments of individual candidates. Do not use them for individual hiring decisions.",
        },
      ],
    },
    appendix: {
      title: "Portfolio Notes",
      subtitle: "About This Case Study",
      notes: [
        "No candidate-level data, personal identifiers or client information is included in any public material. The repository holds only the public notebook, aggregated tables and figures.",
        "Pipeline: pseudonymized base → 14 documented cleaning decisions → 7 variables with z-scores capped at ±3 → K-means k = 8 (random_state 42) → Ward contrast → chi-square / Cramér's V with Holm correction → sensitivity → PCA for visualization only.",
        "Version 1 (k = 4, elbow method) is superseded by this version.",
      ],
      techStack:
        "Python 3.12 · pandas · NumPy · scikit-learn · SciPy · statsmodels · matplotlib · Plotly · React · Vite",
    },
    footer: {
      credits: "Credits",
      developed: "Developed by MyRiskExp — Risk Analysis & Strategic Intelligence.",
      rights: "© 2026 MyRiskExp. All rights reserved.",
    },
  },
  es: {
    nav: {
      overview: "Visión General",
      summary: "Resumen Ejecutivo",
      context: "Contexto",
      data: "Datos",
      method: "Método",
      findings: "Hallazgos",
      visuals: "Visualización",
      implications: "Implicaciones",
      recommendations: "Recomendaciones",
      limitations: "Limitaciones",
      appendix: "Anexo",
    },
    badge: "Caso de Estudio Anonimizado · Versión 2",
    labels: {
      riskFlag: "Alerta de calidad de dato",
      candidates: "candidatos",
      family: "Familia",
      avgAge: "Edad prom.",
      education: "Escolaridad (0–8)",
      english: "Inglés (0–4)",
      experience: "Experiencia declarada",
      searchBehavior: "Aplicaciones",
      topRoles: "Ocupaciones sobre-representadas (lift vs. total)",
      donutSegments: "segmentos",
      techStack: "Tecnologías",
      fixesV1: "Problema en la v1",
      fixesV2: "Corrección en la v2",
      openNotebook: "Ver el notebook en GitHub",
    },
    hero: {
      subtitle: "Análisis de Riesgos e Inteligencia para Decisiones",
      title: "Segmentación de Candidatos con K-means",
      description:
        "Segmentación reconstruida y validada estadísticamente de 10,348 candidatos de una bolsa de empleo en línea en Colombia: 8 perfiles agrupados en 4 familias para apoyar decisiones de reclutamiento.",
      cta1: "Ver Hallazgos",
      cta2: "Resumen Metodológico",
      cta3: "Recomendaciones",
      stats: [
        { value: "10,348", label: "Candidatos Analizados" },
        { value: "8", label: "Segmentos" },
        { value: "4", label: "Familias" },
        { value: "7", label: "Variables del Modelo" },
      ],
    },
    summary: {
      title: "Resumen Ejecutivo",
      intro:
        "Esta es la versión 2 del análisis. La versión 1 se entregó a un cliente; esta la rehace con mayor rigor metodológico y documenta cada corrección. La base de candidatos se divide en cuatro familias de perfiles.",
      takeaways: [
        {
          icon: "🧱",
          title: "Núcleo con experiencia: 44.8%",
          text: "Casi la mitad declara experiencia laboral. Se separan por estado de estudios (finalizados o interrumpidos) y por edad, con un grupo de maduros de 44 años en promedio. Es el canal por defecto para roles operativos y de logística.",
        },
        {
          icon: "🌱",
          title: "Talento de entrada: 35.9%",
          text: "Estudiantes en curso y dos segmentos sin experiencia declarada. Atención: el 99% de los \"sin experiencia\" dejó el campo vacío, así que el formulario, y no las personas, puede estar definiendo este grupo.",
        },
        {
          icon: "🌐",
          title: "Perfil especializado bilingüe: 10.6%",
          text: "El segmento más diferenciado: inglés de 2.4 sobre 4 y la mayor escolaridad. Está 8.4 veces sobre-representado en intérprete/traductor y 4.2 veces en agente de call center.",
        },
        {
          icon: "🔁",
          title: "Búsqueda intensiva: 8.6%",
          text: "Candidatos que aplican a 4.7 vacantes en promedio frente a 1.2–1.4 en los demás segmentos. Aplicar más no implica mayor idoneidad: hay que filtrarlos por ajuste y no por volumen.",
        },
        {
          icon: "🧪",
          title: "Validado, con límites claros",
          text: "Los segmentos son estables al remuestreo (ARI medio 0.92 con k = 8) y se confirman con ocupaciones que nunca entraron al modelo. La estructura es moderada (silhouette 0.305): una tipología útil, no grupos naturales nítidos.",
        },
      ],
    },
    context: {
      title: "Contexto de Negocio",
      subtitle: "Por Qué Importa Este Análisis",
      problem:
        "Una firma de servicios de personal publica vacantes en una bolsa de empleo en línea en Colombia y necesitaba saber quién aplica realmente. Perfilar a mano miles de candidatos al mes no era viable, así que el objetivo fue un conjunto pequeño de perfiles interpretables para orientar la búsqueda y la preselección.",
      stakeholders: [
        {
          role: "Recursos Humanos y Atracción de Talento",
          icon: "👥",
          text: "Dirigir cada vacante a los perfiles con más probabilidad de ajuste y evitar convocatorias masivas cuando un contacto dirigido funciona mejor (por ejemplo, roles bilingües).",
        },
        {
          role: "Finanzas y Planeación",
          icon: "💰",
          text: "Dimensionar el esfuerzo de reclutamiento por perfil: un gran núcleo con experiencia, un gran grupo de entrada y dos nichos pequeños pero diferenciados.",
        },
        {
          role: "Operaciones y Prestación del Servicio",
          icon: "⚙️",
          text: "Anticipar qué perfiles alimentan los roles operativos, de logística, conducción y servicios, y dónde el dato es demasiado débil para decidir.",
        },
      ],
      scope:
        "La versión 1 (k = 4) se entregó al cliente en 2025. Una revisión de calidad posterior encontró dos clústeres artificiales y otros problemas de método. La versión 2 (diciembre de 2026) reconstruye el pipeline sobre una base seudonimizada, lo valida estadísticamente y reemplaza los hallazgos originales en este sitio.",
    },
    dataScope: {
      title: "Alcance de Datos y Análisis",
      subtitle: "Qué Se Analizó, en Términos Simples",
      description:
        "Un mes de postulaciones (junio de 2025) de una sola bolsa de empleo en línea. La base se seudonimizó antes del análisis: nombres, documentos, contactos y direcciones se separaron en un archivo de acceso restringido que no se usa aquí. Ni la base ni registros a nivel de candidato se publican.",
      items: [
        { label: "Población", value: "10,348 candidatos únicos (se excluyó un registro corrupto)" },
        {
          label: "Variables del modelo (7)",
          value: "Edad, escolaridad, nivel de inglés, experiencia declarada, número de aplicaciones, estudiando actualmente, estudios interrumpidos",
        },
        {
          label: "Solo descriptivas",
          value: "Región, género, español nativo, otros idiomas y 53 categorías de ocupación: describen y validan los segmentos, nunca los construyen",
        },
        { label: "Aplicaciones", value: "1.55 por candidato en promedio (mediana 1), con tope en el percentil 99 (7) para el modelo" },
      ],
      caveats: [
        "El 31% dejó en blanco el campo de experiencia; se mantiene en 0 con bandera y se prueba en un escenario de sensibilidad",
        "201 candidatos son menores de 18; se mantienen con bandera (quitarlos no cambia nada: ARI 0.99)",
        "Las fechas de aplicación tienen día y mes invertidos en la fuente y cubren un solo mes, por lo que no se usan",
        "El género se infiere del nombre en el 73% de los casos, por lo que solo es descriptivo",
      ],
      caveatTitle: "Notas de Calidad de Datos",
    },
    method: {
      title: "Resumen Metodológico",
      subtitle: "Cómo Se Hizo la Segmentación",
      intro:
        "K-means agrupa a los candidatos que comparten características sin categorías predefinidas. La versión 2 agrega los controles que faltaban en la versión 1: cada decisión de limpieza queda documentada, el número de grupos se elige con varios criterios y el resultado se contrasta con otro método, con datos aleatorios y con escenarios alternativos.",
      steps: [
        {
          title: "Carga, validación y limpieza",
          desc: "Se verifican con assert la forma, la llave única y la ausencia de datos personales. Catorce decisiones de limpieza se documentan una por una (menores, región sin identificar, experiencia en blanco, extremos, fila corrupta).",
        },
        {
          title: "Selección y escalado de 7 variables",
          desc: "Las variables casi constantes (español nativo, otros idiomas) salen del modelo. Las aplicaciones se topan en p99 y se transforman con log. Las 7 variables usan z-score con tope ±3 para que ninguna binaria domine la distancia.",
        },
        {
          title: "Elección de k = 8",
          desc: "Se compara k de 2 a 10 con inercia, silhouette, Calinski-Harabasz y Davies-Bouldin, más estabilidad por bootstrap y comparación contra datos permutados. k = 8 tiene la mejor estabilidad en el peor caso (ARI medio 0.92, mínimo 0.71) y la mayor ganancia sobre el azar (0.06).",
        },
        {
          title: "Contraste con un segundo método",
          desc: "El clustering jerárquico de Ward reproduce buena parte de la solución (ARI 0.61, AMI 0.70).",
        },
        {
          title: "Validación con variables externas",
          desc: "Chi-cuadrado con V de Cramér y corrección de Holm: 30 de 53 ocupaciones difieren significativamente entre segmentos. El español nativo ya no separa segmentos (V = 0.03), lo que confirma que el artefacto de la v1 desapareció.",
        },
        {
          title: "Sensibilidad e interpretación",
          desc: "La solución se mantiene con otra semilla (ARI 0.99), sin menores (0.99) y sin el tope ±3 (0.95); cambia más sin los registros de experiencia en blanco (0.77). El PCA solo se usa para visualizar.",
        },
      ],
      fixesTitle: "Qué cambió respecto a la versión 1",
      fixes: [
        ["Dos clústeres (~2% c/u) eran artefactos del z-score sobre variables casi constantes (español nativo, otros idiomas)", "Esas variables salen del modelo y solo describen"],
        ["Número de clústeres elegido solo con el método del codo", "Cuatro métricas de calidad, estabilidad por bootstrap y comparación contra datos permutados"],
        ["Las variables binarias aportaban ~80% de la distancia", "Z-score con tope ±3 para igualar el peso de las 7 variables"],
        ["Dummies sin categoría de referencia (la región pesaba 10 ejes)", "Región y género solo describen; estado de estudios con 2 dummies y referencia"],
        ["Identificador reconstruido por índice", "Llave seudónima en todo el pipeline, verificada con assert"],
        ["PCA presentado como una segunda segmentación", "PCA solo para visualizar en 2D y 3D"],
      ],
      artifacts:
        "El notebook público, las tablas de resultados agregados y todas las figuras están en la carpeta analysis/ del repositorio. Ningún material público incluye datos a nivel de candidato.",
    },
    findings: {
      title: "Resultados por Segmento",
      subtitle: "Ocho Perfiles de Candidatos en Cuatro Familias",
      clusters: [
        {
          id: 1,
          name: "Con experiencia, estudios finalizados",
          family: "Núcleo con experiencia",
          color: C.core1,
          ...SEG.expDone,
          avgAge: "24.7 años",
          education: "3.3 (bachillerato)",
          english: "0.04",
          experience: "100%",
          searchBehavior: "1.2 por candidato",
          topRoles: [
            { role: "Auxiliar de bodega", lift: 1.19 },
            { role: "Auxiliar", lift: 1.01 },
          ],
          interpretation:
            "El segmento más grande: jóvenes, con experiencia y estudios terminados. Canal por defecto para roles operativos y de logística.",
          riskFlag: false,
        },
        {
          id: 2,
          name: "Con experiencia, estudios interrumpidos",
          family: "Núcleo con experiencia",
          color: C.core2,
          ...SEG.expInt,
          avgAge: "28.0 años",
          education: "3.2 (bachillerato)",
          english: "0.07",
          experience: "100%",
          searchBehavior: "1.2 por candidato",
          topRoles: [
            { role: "Servicios generales", lift: 1.29 },
            { role: "Operario", lift: 1.23 },
          ],
          interpretation:
            "Mismo perfil de experiencia que el anterior, pero todos interrumpieron sus estudios. Se inclinan a servicios generales y operario.",
          riskFlag: false,
        },
        {
          id: 3,
          name: "Maduros con experiencia",
          family: "Núcleo con experiencia",
          color: C.core3,
          ...SEG.mature,
          avgAge: "43.9 años",
          education: "3.2 (bachillerato)",
          english: "0.07",
          experience: "94%",
          searchBehavior: "1.3 por candidato",
          topRoles: [
            { role: "Conductor", lift: 1.79 },
            { role: "Servicios generales", lift: 1.7 },
            { role: "Mensajero / domiciliario", lift: 1.58 },
          ],
          interpretation:
            "Se define por la edad (44 frente a 28 del total). Fuente natural para vacantes de conducción, mensajería y servicios generales.",
          riskFlag: false,
        },
        {
          id: 4,
          name: "Estudiantes en curso",
          family: "Talento de entrada",
          color: C.entry1,
          ...SEG.students,
          avgAge: "24.1 años",
          education: "4.4 (técnica)",
          english: "0.08",
          experience: "62% (38% en blanco)",
          searchBehavior: "1.3 por candidato",
          topRoles: [
            { role: "Asistente", lift: 1.82 },
            { role: "Impulsador", lift: 1.81 },
            { role: "Asesor", lift: 1.27 },
          ],
          interpretation:
            "Todos estudian actualmente y tienen escolaridad sobre el promedio. Encajan en horarios compatibles con estudiar, como asistente e impulsador.",
          riskFlag: false,
        },
        {
          id: 5,
          name: "Sin experiencia declarada, estudios interrumpidos",
          family: "Talento de entrada",
          color: C.entry2,
          ...SEG.noExpInt,
          avgAge: "28.8 años",
          education: "2.9 (bajo bachillerato)",
          english: "0.03",
          experience: "0% (99.8% en blanco)",
          searchBehavior: "1.3 por candidato",
          topRoles: [
            { role: "Servicios generales", lift: 1.56 },
            { role: "Operario", lift: 1.33 },
            { role: "Conductor", lift: 1.17 },
          ],
          interpretation:
            "Casi todos dejaron vacío el campo de experiencia, así que no se distingue \"sin experiencia\" de \"no lo diligenció\". Hay que corregir el formulario antes de decidir con este segmento.",
          riskFlag: true,
        },
        {
          id: 6,
          name: "Sin experiencia declarada, estudios finalizados",
          family: "Talento de entrada",
          color: C.entry3,
          ...SEG.noExpDone,
          avgAge: "24.4 años",
          education: "3.0 (bachillerato)",
          english: "0.03",
          experience: "0% (98.8% en blanco)",
          searchBehavior: "1.2 por candidato",
          topRoles: [
            { role: "Auxiliar de bodega", lift: 1.25 },
            { role: "Servicios generales", lift: 1.08 },
          ],
          interpretation:
            "Jóvenes, con estudios terminados y el campo de experiencia vacío. Aplica la misma alerta de calidad de dato que al segmento anterior.",
          riskFlag: true,
        },
        {
          id: 7,
          name: "Bilingües profesionales",
          family: "Perfil especializado",
          color: C.special,
          ...SEG.bilingual,
          avgAge: "23.7 años",
          education: "5.1 (tecnológica / profesional)",
          english: "2.37",
          experience: "74%",
          searchBehavior: "1.4 por candidato",
          topRoles: [
            { role: "Intérprete / traductor", lift: 8.42 },
            { role: "Agente de call center", lift: 4.22 },
            { role: "Analista", lift: 3.12 },
          ],
          interpretation:
            "El segmento más diferenciado. Perfil prioritario para cualquier vacante que pida inglés; conviene contactarlos de forma dirigida en lugar de convocatoria masiva.",
          riskFlag: false,
        },
        {
          id: 8,
          name: "Alta actividad de búsqueda",
          family: "Búsqueda intensiva",
          color: C.search,
          ...SEG.search,
          avgAge: "30.1 años",
          education: "3.2 (bachillerato)",
          english: "0.09",
          experience: "83%",
          searchBehavior: "4.7 por candidato",
          topRoles: [
            { role: "Asistente", lift: 2.4 },
            { role: "Conductor", lift: 2.38 },
            { role: "Mensajero / domiciliario", lift: 2.29 },
          ],
          interpretation:
            "Se define por el volumen de aplicaciones; en lo demás es cercano al promedio. Parte de su dispersión entre ocupaciones es mecánica (más aplicaciones tocan más categorías).",
          riskFlag: false,
        },
      ],
    },
    visuals: {
      title: "Visualización",
      subtitle: "Figuras Generadas por el Notebook",
      clusterDistTitle: "Distribución por Tamaño de Segmento",
      mapTitle: "Mapa 2D de Segmentos (PCA, solo para visualizar)",
      mapDesc:
        "PC1 (27.8%) es formación: mayor escolaridad, estudios en curso e inglés hacia la derecha. PC2 (17.8%) es madurez laboral: experiencia y edad arriba. Juntos explican el 45.6% de la varianza, por eso los segmentos se solapan; la asignación usa las 7 variables.",
      familyTitle: "Familias de Segmentos",
      familyData: [
        { region: "Núcleo con experiencia", pct: "44.8%", n: "4,640" },
        { region: "Talento de entrada", pct: "35.9%", n: "3,719" },
        { region: "Perfil especializado", pct: "10.6%", n: "1,095" },
        { region: "Búsqueda intensiva", pct: "8.6%", n: "894" },
      ],
      demographicTitle: "Panorama de la Base",
      demographics: [
        { label: "Candidatos", value: "10,348 (junio de 2025, una bolsa de empleo)" },
        { label: "Edad promedio", value: "28.0 años (mediana 25)" },
        { label: "Experiencia declarada", value: "69% (31% dejó el campo en blanco)" },
        { label: "Aplicaciones", value: "1.55 por candidato (mediana 1)" },
        { label: "Región más grande", value: "36.7% de los candidatos (regiones anonimizadas)" },
        { label: "Menores de 18", value: "201 candidatos, mantenidos con bandera" },
      ],
      galleryTitle: "Selección y Validación del Modelo",
      gallery: [
        { key: "heatmap", caption: "Perfil de los segmentos: desviaciones estándar frente al promedio general en cada variable del modelo." },
        { key: "kSweep", caption: "Métricas de calidad para k = 2 a 10 (inercia, silhouette, Calinski-Harabasz, Davies-Bouldin)." },
        { key: "stability", caption: "Estabilidad por bootstrap (ARI) y ganancia frente a datos permutados por k." },
        { key: "lift", caption: "Lift de ocupaciones por segmento: categorías que nunca entraron al modelo." },
      ],
    },
    implications: {
      title: "Implicaciones para la Decisión",
      subtitle: "Qué Significa Para Cada Área",
      functions: [
        {
          name: "Recursos Humanos y Atracción de Talento",
          icon: "👥",
          items: [
            "Dirigir las vacantes que piden inglés al segmento bilingüe (10.6%) con contacto directo.",
            "Usar el núcleo con experiencia (44.8%) como base por defecto para roles operativos y de logística; los maduros para conducción, mensajería y servicios generales.",
            "Evaluar a los candidatos de alta actividad (8.6%) por ajuste y no por cuántas vacantes aplicaron.",
          ],
        },
        {
          name: "Finanzas y Planeación",
          icon: "💰",
          items: [
            "La mayor parte del volumen viene de dos familias (80.7%); los nichos son pequeños pero fáciles de focalizar, lo que puede abaratar el costo por contratación.",
            "No presupuestar programas para los segmentos \"sin experiencia\" hasta corregir el formulario: su tamaño puede estar inflado por campos en blanco.",
          ],
        },
        {
          name: "Operaciones y Prestación del Servicio",
          icon: "⚙️",
          items: [
            "Asignar roles a segmentos usando los lifts por ocupación y no solo la demografía.",
            "Ofrecer horarios compatibles con estudio a los estudiantes en curso (15.6%), que se inclinan a asistente e impulsador.",
          ],
        },
        {
          name: "Datos y Producto",
          icon: "🔗",
          items: [
            "Hacer obligatoria la sección de experiencia o agregar la opción explícita \"sin experiencia\" en el formulario.",
            "Registrar resultados de contratación para probar el valor predictivo de los segmentos, no solo su capacidad descriptiva.",
          ],
        },
      ],
    },
    recommendations: {
      title: "Recomendaciones y Próximos Pasos",
      subtitle: "Del Insight a la Acción",
      shortTerm: {
        title: "Acciones de Corto Plazo",
        items: [
          "Bilingües profesionales: prioridad para vacantes con inglés (interpretación, call center bilingüe, analista); contacto dirigido en lugar de convocatoria masiva.",
          "Núcleo con experiencia: canal por defecto para roles operativos y de logística; los maduros para conducción, mensajería y servicios generales.",
          "Alta actividad de búsqueda: responder rápido y filtrar por ajuste, no por volumen de aplicaciones.",
        ],
      },
      mediumTerm: {
        title: "Acciones de Mediano Plazo",
        items: [
          "Corregir el formulario antes de decidir con los segmentos de entrada (sección de experiencia obligatoria u opción explícita \"sin experiencia\").",
          "Para estudiantes en curso, diseñar esquemas compatibles con estudio (asistente, impulsador).",
          "Agregar más meses y fuentes para probar si los perfiles son estables en el tiempo.",
        ],
      },
      monitoring: {
        title: "Monitoreo y Puntos de Control",
        items: [
          "Vincular los segmentos con resultados de contratación y permanencia para medir su valor predictivo.",
          "Reejecutar el pipeline con datos nuevos y comparar con esta solución mediante ARI.",
          "Seguir la proporción de campos de experiencia en blanco después de cambiar el formulario.",
        ],
      },
      inaction: {
        title: "Riesgos de No Actuar",
        items: [
          "Decidir sobre segmentos \"sin experiencia\" que pueden reflejar solo un formulario incompleto.",
          "Perder candidatos bilingües escasos en procesos masivos y lentos.",
          "Premiar el volumen de aplicaciones en lugar del ajuste en los candidatos de alta actividad.",
        ],
      },
    },
    limitations: {
      title: "Limitaciones y Uso Responsable",
      subtitle: "Lo Que Este Análisis No Puede Decir",
      items: [
        {
          title: "Estructura de grupos moderada",
          text: "La silhouette es 0.305 y la ganancia frente a datos sin estructura conjunta es de solo 0.06. Los segmentos son una tipología útil de perfiles, no grupos naturales nítidos.",
        },
        {
          title: "Campo de experiencia en blanco",
          text: "El 99% de los \"sin experiencia\" dejó el campo vacío; también afecta a estudiantes (38%), bilingües (26%) y alta actividad (16%). No se puede distinguir \"sin experiencia\" de \"no diligenció\".",
        },
        {
          title: "Variables discretas",
          text: "K-means cruza sobre todo las variables binarias (experiencia, estado de estudios); las continuas aportan los perfiles de edad, inglés y aplicaciones.",
        },
        {
          title: "Alcance",
          text: "Un solo mes y una sola bolsa de empleo. Sin resultados de contratación, no se valida el valor predictivo de los segmentos.",
        },
        {
          title: "Evitar la sobre-interpretación",
          text: "Los segmentos son agrupaciones estadísticas para planear y diseñar procesos, no evaluaciones de candidatos individuales. No deben usarse para decisiones de contratación individuales.",
        },
      ],
    },
    appendix: {
      title: "Notas de Portafolio",
      subtitle: "Sobre Este Caso de Estudio",
      notes: [
        "Ningún material público incluye datos a nivel de candidato, identificadores personales ni información del cliente. El repositorio solo contiene el notebook público, tablas agregadas y figuras.",
        "Pipeline: base seudonimizada → 14 decisiones de limpieza documentadas → 7 variables con z-score y tope ±3 → K-means k = 8 (random_state 42) → contraste con Ward → chi-cuadrado / V de Cramér con corrección de Holm → sensibilidad → PCA solo para visualizar.",
        "La versión 1 (k = 4, método del codo) queda reemplazada por esta versión.",
      ],
      techStack:
        "Python 3.12 · pandas · NumPy · scikit-learn · SciPy · statsmodels · matplotlib · Plotly · React · Vite",
    },
    footer: {
      credits: "Créditos",
      developed: "Desarrollado por MyRiskExp — Análisis de Riesgos e Inteligencia Estratégica.",
      rights: "© 2026 MyRiskExp. Todos los derechos reservados.",
    },
  },
};

const FIGURES = {
  heatmap: figHeatmap,
  kSweep: figKSweep,
  stability: figStability,
  lift: figLift,
};

// ─── STYLES ───────────────────────────────────────────────────────────────────
const palette = {
  navy: "#0F172A",
  dark: "#1E293B",
  mid: "#334155",
  slate: "#64748B",
  light: "#F1F5F9",
  white: "#FFFFFF",
  accent: "#2563EB",
  accentLight: "#DBEAFE",
  orange: "#F97316",
  red: "#DC2626",
  green: "#16A34A",
  gold: "#F59E0B",
};

// ─── MINI BAR CHART COMPONENT ─────────────────────────────────────────────────
function MiniBar({ data, maxVal }) {
  const max = maxVal || Math.max(...data.map((d) => parseFloat(d.pct)));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {data.map((d, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              width: 150,
              fontSize: 13,
              color: palette.mid,
              textAlign: "right",
              flexShrink: 0,
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            {d.role || d.region}
          </span>
          <div
            style={{
              flex: 1,
              background: palette.light,
              borderRadius: 4,
              height: 22,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${(parseFloat(d.pct) / max) * 100}%`,
                background: d.color || palette.accent,
                height: "100%",
                borderRadius: 4,
                transition: "width 0.8s ease",
              }}
            />
          </div>
          <span
            style={{
              width: 50,
              fontSize: 13,
              fontWeight: 600,
              color: palette.dark,
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            {d.label || d.pct}
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── DONUT CHART ──────────────────────────────────────────────────────────────
function DonutChart({ segments, donutLabel }) {
  let cumulative = 0;
  const total = segments.reduce((a, s) => a + s.value, 0);
  const radius = 40;
  const circumference = 2 * Math.PI * radius;

  return (
    <svg viewBox="0 0 120 120" style={{ width: 200, height: 200 }}>
      {segments.map((seg, i) => {
        const pct = seg.value / total;
        const offset = cumulative * circumference;
        cumulative += pct;
        return (
          <circle
            key={i}
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={seg.color}
            strokeWidth="18"
            strokeDasharray={`${pct * circumference} ${circumference}`}
            strokeDashoffset={-offset}
            transform="rotate(-90 60 60)"
            opacity="0.85"
          />
        );
      })}
      <circle cx="60" cy="60" r="30" fill={palette.white} />
      <text x="60" y="58" textAnchor="middle" fontSize="10" fontWeight="700" fill={palette.dark} fontFamily="'DM Sans', sans-serif">
        {segments.length}
      </text>
      <text x="60" y="68" textAnchor="middle" fontSize="5" fill={palette.slate} fontFamily="'DM Sans', sans-serif">
        {donutLabel}
      </text>
    </svg>
  );
}

// ─── GEO BAR ──────────────────────────────────────────────────────────────────
function GeoBar({ data }) {
  const max = Math.max(...data.map((d) => parseFloat(d.pct)));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {data.map((d, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 150, fontSize: 12, color: palette.mid, textAlign: "right", flexShrink: 0, fontFamily: "'DM Sans', sans-serif" }}>
            {d.region}
          </span>
          <div style={{ flex: 1, background: "#E2E8F0", borderRadius: 3, height: 18, overflow: "hidden" }}>
            <div
              style={{
                width: `${(parseFloat(d.pct) / max) * 100}%`,
                background: `linear-gradient(90deg, ${palette.accent}, #60A5FA)`,
                height: "100%",
                borderRadius: 3,
              }}
            />
          </div>
          <span style={{ width: 95, fontSize: 12, fontWeight: 600, color: palette.dark, fontFamily: "'DM Sans', sans-serif" }}>
            {d.pct} ({d.n})
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [lang, setLang] = useState("en");
  const [scrolled, setScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const t = content[lang];

  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Playfair+Display:wght@600;700;800&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    const update = () => setIsMobile(window.innerWidth <= 768);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setActiveSection(id);
  };

  const sectionStyle = (bg) => ({
    padding: "72px 24px",
    maxWidth: 1080,
    margin: "0 auto",
    background: bg || "transparent",
  });

  const cardStyle = {
    background: palette.white,
    borderRadius: 12,
    padding: "28px 24px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)",
    border: `1px solid #E2E8F0`,
  };

  const sectionTitle = (title, subtitle) => (
    <div style={{ marginBottom: 40 }}>
      <h2
        style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: 32,
          fontWeight: 700,
          color: palette.navy,
          margin: 0,
          lineHeight: 1.2,
        }}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 16,
            color: palette.slate,
            marginTop: 8,
            lineHeight: 1.5,
          }}
        >
          {subtitle}
        </p>
      )}
      <div
        style={{
          width: 48,
          height: 3,
          background: palette.accent,
          borderRadius: 2,
          marginTop: 16,
        }}
      />
    </div>
  );

  const proseMaxWidth = 820;

  const navItems = [
    ["overview", "hero"],
    ["summary", "summary"],
    ["context", "context"],
    ["data", "data"],
    ["method", "method"],
    ["findings", "findings"],
    ["visuals", "visuals"],
    ["implications", "implications"],
    ["recommendations", "recommendations"],
  ];

  return (
    <div
      style={{
        fontFamily: "'DM Sans', sans-serif",
        color: palette.dark,
        background: "#F8FAFC",
        minHeight: "100vh",
      }}
    >
      <style>
        {`
          .nav-tabs {
            scrollbar-width: none;
            -ms-overflow-style: none;
          }
          .nav-tabs::-webkit-scrollbar {
            display: none;
          }
        `}
      </style>
      {/* ─── NAV ─── */}
      <nav
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          background: scrolled ? "rgba(255,255,255,0.95)" : palette.white,
          backdropFilter: "blur(8px)",
          borderBottom: `1px solid ${scrolled ? "#E2E8F0" : "transparent"}`,
          transition: "all 0.3s ease",
          padding: "0 24px",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: 56,
          }}
        >
          {/* Logo area */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img
              src={logo}
              alt="MyRiskExp — Risk Analysis & Strategic Intelligence"
              style={{ width: isMobile ? 32 : 36, height: isMobile ? 32 : 36, borderRadius: 6, objectFit: "contain" }}
            />
          </div>

          {/* Section nav tabs */}
          <div
            className="nav-tabs"
            style={{
              display: "flex",
              gap: isMobile ? 6 : 8,
              alignItems: "center",
              overflowX: "auto",
              flex: 1,
              justifyContent: "center",
              padding: "0 8px",
            }}
          >
            {navItems.map(([key, id]) => {
              const isActive = activeSection === id;
              return (
                <button
                  key={key}
                  onClick={() => scrollTo(id)}
                  style={{
                    background: isActive ? palette.accent : "#E2E8F0",
                    border: isActive ? `1px solid ${palette.accent}` : "1px solid #CBD5E1",
                    padding: isMobile ? "6px 10px" : "6px 12px",
                    fontSize: isMobile ? 11 : 12,
                    color: isActive ? "#fff" : palette.mid,
                    cursor: "pointer",
                    borderRadius: 999,
                    whiteSpace: "nowrap",
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 600,
                    transition: "all 0.2s",
                  }}
                >
                  {t.nav[key]}
                </button>
              );
            })}
          </div>

          {/* Language toggle */}
          <div
            style={{
              display: "flex",
              background: palette.light,
              borderRadius: 8,
              padding: 3,
              gap: isMobile ? 2 : 4,
            }}
          >
            {["EN", "ES"].map((l) => (
              <button
                key={l}
                onClick={() => setLang(l.toLowerCase())}
                style={{
                  padding: isMobile ? "5px 10px" : "6px 14px",
                  fontSize: isMobile ? 11 : 12,
                  fontWeight: 600,
                  border: "none",
                  borderRadius: 6,
                  cursor: "pointer",
                  background:
                    lang === l.toLowerCase() ? palette.accent : "transparent",
                  color:
                    lang === l.toLowerCase() ? "#fff" : palette.slate,
                  transition: "all 0.2s",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* ─── HERO ─── */}
      <section
        id="hero"
        style={{
          background: `linear-gradient(135deg, ${palette.navy} 0%, #1a365d 50%, #1e3a5f 100%)`,
          padding: "80px 24px 60px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -100,
            right: -100,
            width: 400,
            height: 400,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(37,99,235,0.15), transparent 70%)",
          }}
        />
        <div style={{ maxWidth: 1080, margin: "0 auto", position: "relative" }}>
          <div
            style={{
              display: "inline-block",
              background: "rgba(255,255,255,0.1)",
              backdropFilter: "blur(4px)",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: 20,
              padding: "5px 16px",
              fontSize: 12,
              color: "rgba(255,255,255,0.8)",
              marginBottom: 24,
              fontWeight: 500,
            }}
          >
            {t.badge}
          </div>
          <p
            style={{
              color: "#60A5FA",
              fontSize: 14,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              marginBottom: 12,
            }}
          >
            {t.hero.subtitle}
          </p>
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "clamp(32px, 5vw, 48px)",
              fontWeight: 800,
              color: "#fff",
              lineHeight: 1.15,
              margin: "0 0 20px",
              maxWidth: 700,
            }}
          >
            {t.hero.title}
          </h1>
          <p
            style={{
              fontSize: 17,
              color: "rgba(255,255,255,0.75)",
              lineHeight: 1.6,
              maxWidth: isMobile ? 520 : 640,
              marginBottom: 32,
            }}
          >
            {t.hero.description}
          </p>
          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
              flexDirection: isMobile ? "column" : "row",
              alignItems: isMobile ? "stretch" : "center",
              marginBottom: 48,
            }}
          >
            {[
              [t.hero.cta1, "findings", palette.accent],
              [t.hero.cta2, "method", "transparent"],
              [t.hero.cta3, "recommendations", "transparent"],
            ].map(([label, id, bg], i) => (
              <button
                key={i}
                onClick={() => scrollTo(id)}
                style={{
                  padding: "10px 24px",
                  fontSize: 14,
                  fontWeight: 600,
                  border: i === 0 ? "none" : "1px solid rgba(255,255,255,0.25)",
                  borderRadius: 8,
                  cursor: "pointer",
                  background: bg,
                  color: "#fff",
                  width: isMobile ? "100%" : "auto",
                  fontFamily: "'DM Sans', sans-serif",
                  transition: "all 0.2s",
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMobile ? "repeat(2, minmax(0, 1fr))" : "repeat(auto-fit, minmax(140px, 1fr))",
              gap: isMobile ? 12 : 16,
            }}
          >
            {t.hero.stats.map((s, i) => (
              <div
                key={i}
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 10,
                  padding: "16px 20px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 700,
                    color: "#fff",
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  {s.value}
                </div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginTop: 4 }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── EXECUTIVE SUMMARY ─── */}
      <section id="summary" style={sectionStyle()}>
        {sectionTitle(t.summary.title)}
        <p style={{ fontSize: 16, lineHeight: 1.7, color: palette.mid, marginBottom: 32, maxWidth: proseMaxWidth }}>
          {t.summary.intro}
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
          {t.summary.takeaways.map((tk, i) => (
            <div key={i} style={{ ...cardStyle, borderLeft: `3px solid ${palette.accent}` }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{tk.icon}</div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: palette.navy, marginBottom: 8, fontFamily: "'DM Sans', sans-serif" }}>
                {tk.title}
              </h3>
              <p style={{ fontSize: 14, lineHeight: 1.6, color: palette.mid, margin: 0 }}>{tk.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── BUSINESS CONTEXT ─── */}
      <section id="context" style={{ background: palette.white }}>
        <div style={sectionStyle()}>
          {sectionTitle(t.context.title, t.context.subtitle)}
          <p style={{ fontSize: 16, lineHeight: 1.7, color: palette.mid, marginBottom: 32, maxWidth: proseMaxWidth }}>
            {t.context.problem}
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16, marginBottom: 32 }}>
            {t.context.stakeholders.map((s, i) => (
              <div key={i} style={{ ...cardStyle, background: palette.light }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
                <h4 style={{ fontSize: 15, fontWeight: 700, color: palette.navy, marginBottom: 8 }}>{s.role}</h4>
                <p style={{ fontSize: 14, lineHeight: 1.6, color: palette.mid, margin: 0 }}>{s.text}</p>
              </div>
            ))}
          </div>
          <div style={{ ...cardStyle, background: "#F0F9FF", borderColor: "#BAE6FD" }}>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: palette.mid, margin: 0 }}>{t.context.scope}</p>
          </div>
        </div>
      </section>

      {/* ─── DATA SCOPE ─── */}
      <section id="data" style={sectionStyle()}>
        {sectionTitle(t.dataScope.title, t.dataScope.subtitle)}
        <p style={{ fontSize: 15, lineHeight: 1.7, color: palette.mid, marginBottom: 28, maxWidth: proseMaxWidth }}>
          {t.dataScope.description}
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 14, marginBottom: 32 }}>
          {t.dataScope.items.map((item, i) => (
            <div key={i} style={cardStyle}>
              <div style={{ fontSize: 12, textTransform: "uppercase", fontWeight: 600, color: palette.accent, letterSpacing: "0.05em", marginBottom: 6 }}>
                {item.label}
              </div>
              <div style={{ fontSize: 14, color: palette.dark, lineHeight: 1.5 }}>{item.value}</div>
            </div>
          ))}
        </div>
        <div style={{ ...cardStyle, background: "#FFFBEB", borderColor: "#FDE68A" }}>
          <h4 style={{ fontSize: 14, fontWeight: 700, color: "#92400E", marginBottom: 12 }}>{t.dataScope.caveatTitle}</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {t.dataScope.caveats.map((c, i) => (
              <p key={i} style={{ fontSize: 13, color: "#78716C", margin: 0, lineHeight: 1.5, paddingLeft: 16, position: "relative" }}>
                <span style={{ position: "absolute", left: 0 }}>•</span> {c}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* ─── METHOD ─── */}
      <section id="method" style={{ background: palette.white }}>
        <div style={sectionStyle()}>
          {sectionTitle(t.method.title, t.method.subtitle)}
          <p style={{ fontSize: 15, lineHeight: 1.7, color: palette.mid, marginBottom: 36, maxWidth: proseMaxWidth }}>
            {t.method.intro}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 0, marginBottom: 32 }}>
            {t.method.steps.map((step, i) => (
              <div key={i} style={{ display: "flex", gap: 20, marginBottom: 24, alignItems: "flex-start" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 2 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      background: palette.accent,
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      fontSize: 15,
                      flexShrink: 0,
                    }}
                  >
                    {i + 1}
                  </div>
                  {i < t.method.steps.length - 1 && (
                    <div style={{ width: 2, flex: 1, background: "#E2E8F0", marginTop: 6 }} />
                  )}
                </div>
                <div style={{ paddingTop: 2 }}>
                  <h4 style={{ fontSize: 16, fontWeight: 700, color: palette.navy, marginBottom: 6 }}>{step.title}</h4>
                  <p style={{ fontSize: 14, lineHeight: 1.6, color: palette.mid, margin: 0 }}>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: palette.navy, marginBottom: 16 }}>{t.method.fixesTitle}</h3>
          <div style={{ ...cardStyle, padding: 0, overflow: "hidden", marginBottom: 24 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", background: palette.navy, color: "#fff", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              <div style={{ padding: "10px 16px" }}>{t.labels.fixesV1}</div>
              <div style={{ padding: "10px 16px" }}>{t.labels.fixesV2}</div>
            </div>
            {t.method.fixes.map(([before, after], i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderTop: "1px solid #E2E8F0", fontSize: 13, lineHeight: 1.5 }}>
                <div style={{ padding: "10px 16px", color: palette.mid }}>{before}</div>
                <div style={{ padding: "10px 16px", color: palette.dark, background: "#F0FDF4" }}>{after}</div>
              </div>
            ))}
          </div>
          <div style={{ ...cardStyle, background: palette.light }}>
            <p style={{ fontSize: 13, color: palette.slate, margin: 0, fontStyle: "italic" }}>
              {t.method.artifacts}{" "}
              <a href={NOTEBOOK_URL} target="_blank" rel="noreferrer" style={{ color: palette.accent, fontWeight: 600 }}>
                {t.labels.openNotebook} →
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* ─── FINDINGS ─── */}
      <section id="findings" style={sectionStyle()}>
        {sectionTitle(t.findings.title, t.findings.subtitle)}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMobile ? "repeat(auto-fill, minmax(280px, 1fr))" : "repeat(auto-fill, minmax(440px, 1fr))",
            gap: 20,
          }}
        >
          {t.findings.clusters.map((cl) => (
            <div
              key={cl.id}
              style={{
                ...cardStyle,
                borderTop: `4px solid ${cl.color}`,
                position: "relative",
              }}
            >
              {cl.riskFlag && (
                <span
                  style={{
                    position: "absolute",
                    top: 12,
                    right: 12,
                    background: "#FEF2F2",
                    color: "#DC2626",
                    fontSize: 11,
                    fontWeight: 600,
                    padding: "3px 10px",
                    borderRadius: 12,
                  }}
                >
                  ⚠ {t.labels.riskFlag}
                </span>
              )}
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 10,
                    background: cl.color + "15",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 20,
                    fontWeight: 800,
                    color: cl.color,
                  }}
                >
                  {cl.id}
                </div>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: palette.navy, margin: 0 }}>{cl.name}</h3>
                  <span style={{ fontSize: 13, color: palette.slate }}>
                    {cl.pct} · {cl.n} {t.labels.candidates} · {cl.family}
                  </span>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16, fontSize: 13 }}>
                {[
                  [t.labels.avgAge, cl.avgAge],
                  [t.labels.education, cl.education],
                  [t.labels.english, cl.english],
                  [t.labels.experience, cl.experience],
                  [t.labels.searchBehavior, cl.searchBehavior],
                ].map(([label, val], i) => (
                  <div key={i} style={{ padding: "6px 0" }}>
                    <span style={{ fontWeight: 600, color: palette.navy }}>{label}: </span>
                    <span style={{ color: palette.mid }}>{val}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: palette.slate, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {t.labels.topRoles}
                </div>
                <MiniBar
                  data={cl.topRoles.map((r) => ({ role: r.role, pct: String(r.lift), label: `×${r.lift.toFixed(2)}`, color: cl.color }))}
                  maxVal={Math.max(3, ...cl.topRoles.map((r) => r.lift))}
                />
              </div>
              <div style={{ background: palette.light, borderRadius: 8, padding: "12px 16px", fontSize: 13, lineHeight: 1.6, color: palette.mid }}>
                {cl.interpretation}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── VISUAL INSIGHTS ─── */}
      <section id="visuals" style={{ background: palette.white }}>
        <div style={sectionStyle()}>
          {sectionTitle(t.visuals.title, t.visuals.subtitle)}

          {/* Demographics */}
          <div style={{ marginBottom: 40 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: palette.navy, marginBottom: 16 }}>{t.visuals.demographicTitle}</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
              {t.visuals.demographics.map((d, i) => (
                <div key={i} style={{ ...cardStyle, padding: "16px 20px" }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: palette.accent, marginBottom: 4 }}>{d.label}</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: palette.navy }}>{d.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Cluster dist + scatter */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
              gap: 24,
              marginBottom: 40,
            }}
          >
            <div style={cardStyle}>
              <h4 style={{ fontSize: 15, fontWeight: 700, color: palette.navy, marginBottom: 16 }}>{t.visuals.clusterDistTitle}</h4>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                <DonutChart
                  segments={t.findings.clusters.map((cl) => ({ value: cl.value, color: cl.color }))}
                  donutLabel={t.labels.donutSegments}
                />
                <div style={{ marginLeft: 20, fontSize: 13 }}>
                  {t.findings.clusters.map((cl) => (
                    <div key={cl.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                      <div style={{ width: 12, height: 12, borderRadius: 3, background: cl.color }} />
                      <span style={{ color: palette.mid }}>{cl.name}: {cl.pct}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div style={cardStyle}>
              <h4 style={{ fontSize: 15, fontWeight: 700, color: palette.navy, marginBottom: 8 }}>{t.visuals.mapTitle}</h4>
              <p style={{ fontSize: 12, color: palette.slate, marginBottom: 12, lineHeight: 1.5 }}>{t.visuals.mapDesc}</p>
              <img src={figPca} alt={t.visuals.mapTitle} style={{ width: "100%", height: "auto", borderRadius: 8 }} />
            </div>
            <div style={{ ...cardStyle, gridColumn: "1 / -1" }}>
              <h4 style={{ fontSize: 15, fontWeight: 700, color: palette.navy, marginBottom: 8 }}>
                {lang === "es" ? "Mapa 3D interactivo (PCA, solo para visualizar)" : "Interactive 3D map (PCA, visualization only)"}
              </h4>
              <p style={{ fontSize: 12, color: palette.slate, marginBottom: 12, lineHeight: 1.5 }}>
                {lang === "es"
                  ? "Muestra aleatoria de 5,000 candidatos anónimos. Arrastra para rotar, usa la rueda para acercar y haz clic en la leyenda para ocultar segmentos."
                  : "Random sample of 5,000 anonymous candidates. Drag to rotate, scroll to zoom and click the legend to hide segments."}
              </p>
              <iframe
                key={lang}
                src={`${import.meta.env.BASE_URL}${lang === "es" ? "pca_3d.html" : "pca_3d_en.html"}`}
                title="PCA 3D"
                loading="lazy"
                style={{ width: "100%", height: 680, border: "none", borderRadius: 8 }}
              />
            </div>
          </div>

          {/* Families */}
          <div style={{ ...cardStyle, marginBottom: 40 }}>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: palette.navy, marginBottom: 16 }}>{t.visuals.familyTitle}</h4>
            <GeoBar data={t.visuals.familyData} />
          </div>

          {/* Model selection & validation figures */}
          <h3 style={{ fontSize: 18, fontWeight: 700, color: palette.navy, marginBottom: 16 }}>{t.visuals.galleryTitle}</h3>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 24 }}>
            {t.visuals.gallery.map((g) => (
              <figure key={g.key} style={{ ...cardStyle, margin: 0 }}>
                <img src={FIGURES[g.key]} alt={g.caption} loading="lazy" style={{ width: "100%", height: "auto", borderRadius: 6 }} />
                <figcaption style={{ fontSize: 12, color: palette.slate, marginTop: 10, lineHeight: 1.5 }}>{g.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ─── IMPLICATIONS ─── */}
      <section id="implications" style={sectionStyle()}>
        {sectionTitle(t.implications.title, t.implications.subtitle)}
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(440px, 1fr))", gap: 20 }}>
          {t.implications.functions.map((fn, i) => (
            <div key={i} style={cardStyle}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <span style={{ fontSize: 28 }}>{fn.icon}</span>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: palette.navy, margin: 0 }}>{fn.name}</h3>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {fn.items.map((item, j) => (
                  <p key={j} style={{ fontSize: 14, lineHeight: 1.6, color: palette.mid, margin: 0, paddingLeft: 16, position: "relative" }}>
                    <span style={{ position: "absolute", left: 0, color: palette.accent, fontWeight: 700 }}>→</span>
                    {item}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── RECOMMENDATIONS ─── */}
      <section id="recommendations" style={{ background: palette.white }}>
        <div style={sectionStyle()}>
          {sectionTitle(t.recommendations.title, t.recommendations.subtitle)}
          {[t.recommendations.shortTerm, t.recommendations.mediumTerm, t.recommendations.monitoring, t.recommendations.inaction].map(
            (section, si) => (
              <div key={si} style={{ marginBottom: 28 }}>
                <h3
                  style={{
                    fontSize: 17,
                    fontWeight: 700,
                    color: si === 3 ? palette.red : palette.navy,
                    marginBottom: 14,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  {si === 3 && "⚠️ "}
                  {section.title}
                </h3>
                <div
                  style={{
                    ...cardStyle,
                    background: si === 3 ? "#FEF2F2" : palette.light,
                    borderColor: si === 3 ? "#FECACA" : "#E2E8F0",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {section.items.map((item, j) => (
                      <p key={j} style={{ fontSize: 14, lineHeight: 1.6, color: palette.mid, margin: 0, paddingLeft: 20, position: "relative" }}>
                        <span
                          style={{
                            position: "absolute",
                            left: 0,
                            color: si === 3 ? palette.red : palette.accent,
                            fontWeight: 700,
                            fontSize: 13,
                          }}
                        >
                          {si < 2 ? `${j + 1}.` : si === 2 ? "◉" : "!"}
                        </span>
                        {item}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </section>

      {/* ─── LIMITATIONS ─── */}
      <section id="limitations" style={sectionStyle()}>
        {sectionTitle(t.limitations.title, t.limitations.subtitle)}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {t.limitations.items.map((item, i) => (
            <div key={i} style={{ ...cardStyle, borderLeft: `3px solid ${palette.gold}` }}>
              <h4 style={{ fontSize: 15, fontWeight: 700, color: palette.navy, marginBottom: 6 }}>{item.title}</h4>
              <p style={{ fontSize: 14, lineHeight: 1.6, color: palette.mid, margin: 0 }}>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── APPENDIX ─── */}
      <section id="appendix" style={{ background: palette.white }}>
        <div style={sectionStyle()}>
          {sectionTitle(t.appendix.title, t.appendix.subtitle)}
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
            {t.appendix.notes.map((note, i) => (
              <div key={i} style={{ ...cardStyle, background: palette.light }}>
                <p style={{ fontSize: 14, lineHeight: 1.6, color: palette.mid, margin: 0 }}>{note}</p>
              </div>
            ))}
          </div>
          <div style={{ ...cardStyle, borderLeft: `3px solid ${palette.accent}` }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: palette.accent, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>
              {t.labels.techStack}
            </div>
            <p style={{ fontSize: 14, color: palette.mid, margin: 0, fontFamily: "monospace" }}>{t.appendix.techStack}</p>
            <p style={{ fontSize: 13, margin: "10px 0 0" }}>
              <a href={REPO_URL} target="_blank" rel="noreferrer" style={{ color: palette.accent, fontWeight: 600 }}>{REPO_URL.replace("https://", "")}</a>
            </p>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer
        style={{
          background: palette.navy,
          padding: "40px 24px",
          borderTop: `3px solid ${palette.accent}`,
        }}
      >
        <div style={{ maxWidth: 1080, margin: "0 auto", textAlign: "center" }}>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", marginBottom: 4, fontWeight: 600 }}>{t.footer.credits}</p>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", marginBottom: 8, lineHeight: 1.5 }}>{t.footer.developed}</p>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", margin: 0 }}>{t.footer.rights}</p>
        </div>
      </footer>
    </div>
  );
}
