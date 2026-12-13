export const LAB_TECHNOLOGIES = [
  {
    id: "composite",
    label: "ROUTE A",
    title: "Recycled plastic–mineral composite",
    body:
      "A composite concept combining selected, compatible recycled plastic with mineral aggregate under controlled industrial compounding. The plastic acts as a matrix; the mineral fraction contributes mass and surface performance.",
    note: "Requires identified polymer streams, controlled industrial thermal processing and engineered ventilation. Not a home or market-stall process.",
  },
  {
    id: "cement",
    label: "ROUTE B",
    title: "Cement-based paving block",
    body:
      "A more conventional concrete-block concept using Portland cement, suitable sand and mineral aggregate, clean water and technically approved additives, with certain tested recycled materials incorporated where they do not compromise performance.",
    note: "Recycled content is conditional, never automatic. Formulation and curing must follow validated engineering practice and applicable standards.",
  },
];

export const LAB_MATERIALS = [
  {
    code: "RM-01",
    name: "Selected compatible recycled plastic",
    icon: "bottle",
    body: "Only identified and compatible polymer streams, cleaned and prepared for industrial processing.",
    limit: "Never assumed from appearance. Contamination and mixed polymers reduce quality.",
  },
  {
    code: "RM-02",
    name: "Sand / mineral aggregate",
    icon: "cube",
    body: "Graded mineral material contributing structure and surface performance in both formulations.",
    limit: "Must meet the specification selected for the intended product and process.",
  },
  {
    code: "RM-03",
    name: "Portland cement",
    icon: "layers",
    body: "Binder used in cement-based formulations only, never in the plastic-composite route.",
    limit: "Handling requires dust controls and appropriate personal protective equipment.",
  },
  {
    code: "RM-04",
    name: "Clean water",
    icon: "drop",
    body: "Mixing and curing water for cement-based formulations.",
    limit: "Water quality and dosage affect strength and curing; follow validated practice.",
  },
  {
    code: "RM-05",
    name: "Technically approved additives",
    icon: "beaker",
    body: "Additives selected and dosed by qualified formulators for the specific process.",
    limit: "No improvised or untested chemistry. Dosing must be engineered, not guessed.",
  },
  {
    code: "RM-06",
    name: "Optional pigments",
    icon: "spark",
    body: "Colourants for visual differentiation, used only where compatible with the formulation.",
    limit: "Pigments can affect processing and performance; test in the final formulation.",
  },
];

export const EQUIPMENT = [
  {
    name: "Waste collection containers",
    icon: "trash",
    stage: "Collection",
    fn: "Receive and hold separated material streams safely before transport.",
    why: "Container design determines whether separation survives the first hour.",
    safety: "Cover organic waste, contain sharps and keep hazardous items separate.",
  },
  {
    name: "Sorting tables",
    icon: "grid",
    stage: "Sorting",
    fn: "Provide a stable, washable surface for manual inspection and segregation.",
    why: "Visual inspection removes contaminants before they damage downstream equipment.",
    safety: "Use cut-resistant gloves, good lighting and enforced hand-washing.",
  },
  {
    name: "Industrial weighing scales",
    icon: "scale",
    stage: "Collection / records",
    fn: "Measure incoming material for records, valuation and process control.",
    why: "Mass balance is the basis of any credible recovery calculation.",
    safety: "Calibrate regularly; keep electronics away from wash-down zones.",
  },
  {
    name: "Industrial washing stations",
    icon: "water",
    stage: "Preparation",
    fn: "Remove food residue, soil and contaminants from selected materials.",
    why: "Clean feedstock is a precondition for consistent recycled material quality.",
    safety: "Wastewater requires treatment; never discharge untreated wash water.",
  },
  {
    name: "Industrial drying systems",
    icon: "wind",
    stage: "Preparation",
    fn: "Reduce moisture before size reduction, formulation or baling.",
    why: "Moisture destabilises processing and degrades fibre and polymer quality.",
    safety: "Control dust and airborne particles; maintain filters and guards.",
  },
  {
    name: "Industrial plastic shredders",
    icon: "layers",
    stage: "Size reduction",
    fn: "Reduce prepared plastic into controlled flakes or granulate.",
    why: "Consistent particle size supports uniform formulation and melting behaviour.",
    safety: "Interlocked guards, emergency stops and trained operators only.",
  },
  {
    name: "Material mixers",
    icon: "recycle",
    stage: "Formulation",
    fn: "Blend plastic flake with aggregate, or cement, aggregate and water.",
    why: "Homogeneity determines the consistency of the final product.",
    safety: "Dust extraction for cement and pigment handling; lock-out during cleaning.",
  },
  {
    name: "Controlled compounding / extrusion systems",
    icon: "factory",
    stage: "Processing",
    fn: "Melt and compound the plastic composite under engineered temperature control.",
    why: "Controlled industrial processing is what separates a material from an experiment.",
    safety: "Hot surfaces, fumes and rotating parts require engineered ventilation and guards.",
  },
  {
    name: "Paving-block molds",
    icon: "cube",
    stage: "Molding",
    fn: "Define the geometry, dimensions and surface pattern of each block.",
    why: "Mold condition directly affects dimensional tolerance and finish.",
    safety: "Secure molds before pressing; never reach into a mold under load.",
  },
  {
    name: "Industrial molding presses",
    icon: "hammer",
    stage: "Molding",
    fn: "Compact the mixture into the mold under controlled pressure.",
    why: "Density and compaction influence strength and water absorption.",
    safety: "Guarded hydraulics, two-hand controls and scheduled inspection.",
  },
  {
    name: "Cooling or curing systems",
    icon: "thermometer",
    stage: "Cooling / curing",
    fn: "Stabilise the product: controlled cooling for composites, moist curing for concrete.",
    why: "Rushing this stage produces internal defects that testing later reveals.",
    safety: "Thermal and humidity controls; keep curing areas organised.",
  },
  {
    name: "Digital calipers",
    icon: "ruler",
    stage: "Quality control",
    fn: "Measure thickness, width, length and pattern tolerance.",
    why: "Dimensional consistency affects handling, jointing and installation.",
    safety: "Calibrate against reference standards and record readings.",
  },
  {
    name: "Precision scales",
    icon: "scale",
    stage: "Quality control",
    fn: "Measure mass for density, absorption and batch verification.",
    why: "Small mass deviations can indicate major internal variation.",
    safety: "Draft-free location; regular calibration.",
  },
  {
    name: "Compressive strength testing machine",
    icon: "target",
    stage: "Quality control",
    fn: "Apply controlled load to determine structural performance.",
    why: "The defining test for paving-block performance in service.",
    safety: "Machine guarding, correct specimen alignment and trained operators.",
  },
  {
    name: "Water absorption testing equipment",
    icon: "drop",
    stage: "Quality control",
    fn: "Determine how much water a specimen absorbs under the test method.",
    why: "High absorption suggests porosity and durability risk.",
    safety: "Follow the referenced test method and document conditioning precisely.",
  },
  {
    name: "Abrasion testing equipment",
    icon: "grid",
    stage: "Quality control",
    fn: "Simulate surface wear and measure material loss.",
    why: "Abrasion resistance predicts surface durability in traffic areas.",
    safety: "Secure specimens and use extraction for dust generated by wear.",
  },
];

export const FLOW_STEPS = [
  {
    n: "01",
    name: "Collection",
    lane: "both",
    short: "Recover separated material from market stalls and drop-off points.",
    detail:
      "Collection begins after source separation. Each stream uses a container suited to its handling needs, weight and safety risks. Records of mass and origin are started here.",
    safety: "Trained crews, gloves and closed containers for glass and sharps.",
  },
  {
    n: "02",
    name: "Sorting",
    lane: "both",
    short: "Remove foreign objects and split material into process-ready groups.",
    detail:
      "Sorting tables allow inspection and segregation. Visual sorting removes obvious contaminants but cannot confirm polymer identity or manufacturing suitability.",
    safety: "Washable surfaces, controlled lighting and cut-resistant gloves.",
  },
  {
    n: "03",
    name: "Material identification",
    lane: "both",
    short: "Verify what the material actually is before it enters a process.",
    detail:
      "Identification uses documented methods appropriate to the material. A clean-looking bottle is still an unknown polymer until identified. Batches are recorded and quarantined if uncertain.",
    safety: "Follow lab or facility identification procedures; do not guess.",
  },
  {
    n: "04",
    name: "Cleaning & preparation",
    lane: "both",
    short: "Remove residue, labels and moisture to protect downstream quality.",
    detail:
      "Washing and drying under controlled conditions prepare material for processing. Wastewater from washing requires treatment — it cannot simply be released.",
    safety: "Wastewater treatment, dust control and drying equipment ventilation.",
  },
  {
    n: "05",
    name: "Industrial size reduction",
    lane: "plastic",
    short: "Shred prepared plastic into consistent flakes for compounding.",
    detail:
      "Size reduction applies to the plastic-composite route. Consistent flake size supports uniform melting. Cement-based routes typically skip this step and rely on graded mineral aggregate.",
    safety: "Interlocked shredder guards, emergency stops and trained staff only.",
  },
  {
    n: "06",
    name: "Material formulation",
    lane: "both",
    short: "Define the mixture according to the chosen technology — under engineering control.",
    detail:
      "Formulation differs completely between routes: plastic flake plus mineral aggregate in Route A; cement, aggregate, water and approved additives in Route B. Exact ratios are engineering decisions developed and validated for each product — they are not published guesses.",
    safety: "Cement and pigment dust require extraction and respiratory protection.",
  },
  {
    n: "07",
    name: "Controlled processing",
    lane: "both",
    short: "Compound the composite or mix the cement formulation in controlled equipment.",
    detail:
      "Route A uses industrial compounding or extrusion with engineered temperature control and emission management. Route B uses controlled mixing and placement. No improvised melting or open-flame processing is acceptable.",
    safety: "Engineered ventilation, emission controls, thermal protection and guards.",
  },
  {
    n: "08",
    name: "Molding",
    lane: "both",
    short: "Form the mixture into the paving-block geometry.",
    detail:
      "Industrial presses compact material into molds. Pressure, fill and mold condition influence density, dimensional accuracy and surface finish. Prototypes are marked and traced to their batch.",
    safety: "Guarded presses, secure molds and lock-out procedures.",
  },
  {
    n: "09",
    name: "Cooling or curing",
    lane: "both",
    short: "Stabilise the product under the correct regime for its technology.",
    detail:
      "Composite products cool under controlled conditions; cement-based products cure with moisture management. Cutting corners here creates defects that only appear later in testing or service.",
    safety: "Temperature and humidity controls; organised, ventilated storage.",
  },
  {
    n: "10",
    name: "Quality testing",
    lane: "both",
    short: "Measure the prototype against applicable requirements.",
    detail:
      "Compressive strength, water absorption, abrasion resistance, dimensions and visual quality are tested using documented methods. Results are recorded per batch. Compliance is only claimed after testing against the currently applicable standard.",
    safety: "Guarded testing machines and calibrated instruments.",
  },
  {
    n: "11",
    name: "Final product or prototype",
    lane: "both",
    short: "Label outcomes honestly: certified product or educational prototype.",
    detail:
      "Educational prototypes are not commercial products. Any performance statement must cite testing, method and standard applicability. PASARPAVE does not claim SNI certification without completed, current testing.",
    safety: "Traceability records accompany every batch.",
  },
];

export const QC_TESTS = [
  {
    name: "Compressive strength",
    icon: "target",
    method: "Hydraulic compression of cured specimens under a documented test method.",
    why: "Primary structural indicator for paving blocks in service.",
    demo: "Demo batch A — 28.6 MPa (fictional prototype data)",
  },
  {
    name: "Water absorption",
    icon: "drop",
    method: "Controlled saturation and mass measurement.",
    why: "Higher absorption indicates porosity and potential durability issues.",
    demo: "Demo batch A — 5.4% (fictional prototype data)",
  },
  {
    name: "Abrasion resistance",
    icon: "grid",
    method: "Standardised surface wear and mass-loss measurement.",
    why: "Predicts surface wear under foot and vehicle traffic.",
    demo: "Demo batch A — 0.09 mm loss (fictional prototype data)",
  },
  {
    name: "Dimensions",
    icon: "ruler",
    method: "Calibrated measurement of length, width, thickness and pattern.",
    why: "Affects jointing, installation and handling consistency.",
    demo: "Demo batch A — within ±1.2 mm of nominal (fictional)",
  },
  {
    name: "Visual quality",
    icon: "eye",
    method: "Inspection for cracks, chips, colour variation and surface defects.",
    why: "Reveals processing defects that measurements can miss.",
    demo: "Demo batch A — 2 surface chips observed (fictional)",
  },
  {
    name: "Durability",
    icon: "shield",
    method: "Conditioning and repeated loading appropriate to the product class.",
    why: "Estimates long-term performance rather than a single-point result.",
    demo: "Demo batch A — ongoing evaluation (fictional)",
  },
];

export const QC_DEMO_SERIES = [
  { label: "Prototype A", strength: 28.6, absorption: 5.4, abrasion: 0.09 },
  { label: "Prototype B", strength: 31.2, absorption: 4.8, abrasion: 0.07 },
  { label: "Prototype C", strength: 24.9, absorption: 6.2, abrasion: 0.12 },
];

export const REFERENCES = [
  {
    badge: "SIPSN",
    name: "Sistem Informasi Pengelolaan Sampah Nasional",
    url: "https://sipsn.menlhk.go.id/sipsn/",
    note: "National waste management information system, Ministry of Environment. Consult current datasets before citing national figures.",
  },
  {
    badge: "BSN",
    name: "Badan Standardisasi Nasional",
    url: "https://bsn.go.id/",
    note: "National standards body. Verify the current applicable paving-block standard and its scope before asserting compliance.",
  },
  {
    badge: "KLHK",
    name: "Ministry of Environment and Forestry",
    url: "https://www.menlhk.go.id/",
    note: "Policy, regulation and guidance on waste management and environmental protection.",
  },
  {
    badge: "ILO",
    name: "International Labour Organization",
    url: "https://www.ilo.org/",
    note: "Occupational safety and health guidance relevant to waste handling and processing work.",
  },
  {
    badge: "SNI",
    name: "SNI 03-0691-1996 — historical reference",
    url: "https://bsn.go.id/",
    note: "Historic Indonesian standard for paving blocks, referenced here as technical background only. Confirm the currently applicable standard and its applicability with BSN.",
  },
];
