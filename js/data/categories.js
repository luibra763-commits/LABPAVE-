export const CATEGORIES = [
  {
    id: "organic",
    name: "Organic Waste",
    tagline: "The largest stream in most traditional markets.",
    icon: "leaf",
    color: "#B8E986",
    summary:
      "Fruit peels, vegetable trimmings, spoiled produce and food residues from stalls and food vendors.",
    examples: ["Fruit peels", "Vegetable leaves", "Food residues", "Spoiled produce"],
    sources: ["Produce stalls", "Food vendors", "Preparation areas", "Market cleaning crews"],
    concerns:
      "Rapid decomposition produces leachate and odour, attracts pests and generates methane when buried in disposal sites.",
    potential:
      "Composting and controlled biological treatment can return nutrients to soil and reduce the volume sent to disposal.",
    solution: ["Source separation", "Composting", "Maturity assessment", "Appropriate agricultural use"],
    management: [
      { step: "Separate", text: "Keep organic material free of plastic bags, stickers and packaging." },
      { step: "Drain & aerate", text: "Reduce moisture and maintain airflow in the composting system." },
      { step: "Monitor", text: "Track temperature, moisture and turning schedule under trained supervision." },
      { step: "Assess maturity", text: "Confirm the compost is stable before use or distribution." },
    ],
    image: "market-produce-waste.jpg",
    alt: "Organic market waste such as peels and vegetable trimmings in a basket.",
  },
  {
    id: "plastic",
    name: "Plastic Waste",
    tagline: "High volume, high variation, high contamination risk.",
    icon: "bottle",
    color: "#20C9D2",
    summary:
      "Bottles, packaging film, containers and bags from product stalls, food vendors and market visitors.",
    examples: ["Drink bottles", "Packaging film", "Containers", "Single-use bags"],
    sources: ["Packaged goods stalls", "Food and drink vendors", "Visitors", "Delivery activity"],
    concerns:
      "Plastic persists for decades, fragments into microplastics and contaminates organic material when mixed.",
    potential:
      "Reuse, sorting and mechanical recycling can recover material. Compatibility depends on polymer type, cleanliness and condition — never on appearance alone.",
    solution: ["Reuse where safe", "Separate by type", "Clean", "Professional mechanical recycling"],
    management: [
      { step: "Empty", text: "Remove liquid and loose food residue before storage." },
      { step: "Separate", text: "Keep packaging streams apart from organic waste and metal or glass." },
      { step: "Identify", text: "Polymer identification supports sorting; visual appearance is not proof of suitability." },
      { step: "Recover", text: "Deliver to authorised recyclers or waste banks rather than open burning." },
    ],
    image: "shredded-plastic.jpg",
    alt: "Clean shredded recycled plastic flakes in an industrial steel bin.",
  },
  {
    id: "paper",
    name: "Paper & Cardboard",
    tagline: "Dry, recyclable, easily spoiled by moisture.",
    icon: "paper",
    color: "#E9D5A8",
    summary:
      "Cardboard boxes, paper packaging, newspapers and clean office paper used in market administration and deliveries.",
    examples: ["Cardboard boxes", "Paper packaging", "Newspapers", "Clean paper"],
    sources: ["Delivery arrivals", "Packaged goods", "Administration", "Visitor activity"],
    concerns:
      "Wet or food-contaminated paper loses fibre quality and can contaminate other recyclables.",
    potential:
      "Reuse of boxes and paper recycling reduce demand for virgin fibre and landfill volume.",
    solution: ["Keep dry", "Flatten boxes", "Remove contamination", "Paper recycling"],
    management: [
      { step: "Keep dry", text: "Store cardboard under cover and away from organic leachate." },
      { step: "Flatten", text: "Flatten boxes to reduce storage volume and improve transport efficiency." },
      { step: "Remove contamination", text: "Separate greasy or food-soaked paper; it belongs with residual waste." },
      { step: "Recycle", text: "Send clean fibre to a paper recycler through an authorised collection route." },
    ],
    image: "cardboard-bales.jpg",
    alt: "Compressed cardboard bales stacked in a material recovery facility.",
  },
  {
    id: "glass",
    name: "Glass",
    tagline: "Reusable, recyclable, risky when broken.",
    icon: "glass",
    color: "#7FE3E9",
    summary:
      "Bottles and containers used for sauces, drinks and preserves. Glass is inert but dangerous when shattered.",
    examples: ["Glass bottles", "Jars", "Containers", "Broken glass"],
    sources: ["Beverage stalls", "Condiment suppliers", "Food vendors", "Visitors"],
    concerns:
      "Broken glass causes injury to workers and collectors and can contaminate organic compost and paper bales.",
    potential:
      "Intact containers can be reused; otherwise specialised glass recycling can reprocess sorted cullet.",
    solution: ["Handle safely", "Return intact containers", "Separate by colour", "Specialised recycling"],
    management: [
      { step: "Handle safely", text: "Use gloves and closed containers for broken glass; never place it loose in bags." },
      { step: "Separate", text: "Keep glass out of organic and paper streams to protect workers and material quality." },
      { step: "Return", text: "Prefer reusable bottle return systems where available." },
      { step: "Recycle", text: "Route cullet to specialised glass recycling infrastructure." },
    ],
    image: "glass-metal.jpg",
    alt: "Clean glass bottles and aluminium cans on a dark steel surface.",
  },
  {
    id: "metal",
    name: "Metal",
    tagline: "Valuable, recoverable, often overlooked.",
    icon: "metal",
    color: "#C8D4D8",
    summary:
      "Aluminium cans, steel food tins and metal closures collected from food stalls and visitor activity.",
    examples: ["Aluminium cans", "Food tins", "Metal caps", "Metal packaging"],
    sources: ["Beverage vendors", "Canned food stalls", "Visitors", "Market canteens"],
    concerns:
      "Loose metal packaging is easily mixed with organic waste, reducing recovery value and contaminating compost.",
    potential:
      "Metal has high recycling value and can be repeatedly reprocessed without losing core properties when properly sorted.",
    solution: ["Empty and rinse", "Separate", "Compact safely", "Authorised metal recycling"],
    management: [
      { step: "Empty", text: "Remove food residue and liquids before collection." },
      { step: "Separate", text: "Keep metal apart from organic waste and broken glass." },
      { step: "Compact", text: "Compact cans carefully using appropriate equipment, not improvised methods." },
      { step: "Recover", text: "Sell or deliver to waste banks and authorised metal recyclers." },
    ],
    image: "glass-metal.jpg",
    alt: "Aluminium cans beside glass bottles under teal lighting.",
  },
  {
    id: "residual",
    name: "Residual & Hazardous",
    tagline: "What cannot safely enter the recycling stream.",
    icon: "trash",
    color: "#F16B66",
    summary:
      "Contaminated materials, composite packaging that cannot be separated, batteries and small electronic waste.",
    examples: ["Contaminated film", "Batteries", "Small electronics", "Composite packaging"],
    sources: ["Food stalls", "Visitor activity", "Electrical equipment", "Cleaning activity"],
    concerns:
      "Batteries and electronics contain hazardous components. Open dumping or mixing with organic waste risks soil and water contamination.",
    potential:
      "Most residual material has no safe home-based recovery route. Hazardous items require separate collection and authorised handling.",
    solution: ["Separate hazardous items", "Use designated drop-off points", "Authorised handling", "Minimise generation"],
    management: [
      { step: "Do not burn", text: "Never burn plastic, batteries or coated packaging in the open." },
      { step: "Isolate", text: "Keep batteries and electronic waste in a designated container away from moisture." },
      { step: "Use take-back", text: "Prefer producer or municipal take-back and hazardous-waste drop-off points." },
      { step: "Reduce", text: "Choose reusable or refillable options to prevent residual waste at the source." },
    ],
    image: "sorting-station.jpg",
    alt: "Sorting station with separated material streams under industrial lighting.",
  },
];

export const MATERIALS = CATEGORIES;

export const SOLUTIONS = [
  {
    id: "separation",
    name: "Waste Separation",
    icon: "sort",
    stage: "Stage 03 — Classify",
    summary:
      "Separation is the foundation of every downstream recovery route. Mixed waste destroys value and contaminates clean material.",
    bullets: [
      "Colour-coded and clearly labelled collection points",
      "Separate organic, plastic, paper, glass, metal and residual streams",
      "Trained cleaning crews and vendor participation",
      "Covered, pest-resistant storage with scheduled pick-up",
    ],
    steps: ["Segregate at source", "Collect by stream", "Inspect for contamination", "Store safely", "Hand over to processors"],
  },
  {
    id: "compost",
    name: "Organic Composting",
    icon: "leaf",
    stage: "Stage 05 — Transform",
    summary:
      "Controlled aerobic decomposition turns market organic waste into a stable soil amendment — when feedstocks and moisture are managed.",
    bullets: [
      "Balance green material with dry bulking agent",
      "Maintain aeration through turning or forced air",
      "Track moisture and temperature with trained operators",
      "Assess maturity before any use or distribution",
    ],
    steps: ["Select suitable feedstock", "Shred and mix", "Aerate and monitor", "Assess maturity", "Package or apply"],
  },
  {
    id: "plastic",
    name: "Plastic Recycling",
    icon: "recycle",
    stage: "Stage 04 — Identify",
    summary:
      "Mechanical recycling needs identified, cleaned and consistent polymer streams. Contamination and mixed polymers reduce quality.",
    bullets: [
      "Sort by polymer type and product format",
      "Remove labels, caps and food residue",
      "Size reduction and washing under controlled conditions",
      "Extrusion or compounding by professional operators",
    ],
    steps: ["Collect", "Identify polymer", "Clean and dry", "Mechanical recycling", "Validate recycled material"],
  },
  {
    id: "paper",
    name: "Paper Recycling",
    icon: "paper",
    stage: "Stage 05 — Transform",
    summary:
      "Clean, dry fibre can be repulped. Grease, food and moisture are the main quality threats in a market context.",
    bullets: [
      "Keep collection dry and covered",
      "Remove tape, plastic windows and food contamination",
      "Bale clean fibre for transport efficiency",
      "Route to authorised paper mills",
    ],
    steps: ["Collect dry fibre", "Sort by grade", "Remove contamination", "Bale", "Reprocess"],
  },
  {
    id: "bank",
    name: "Waste Bank",
    icon: "bank",
    stage: "Stage 02 — Collect",
    summary:
      "A community waste bank records weighed recyclables, assigns value and connects households, vendors and recyclers.",
    bullets: [
      "Weigh and record incoming material",
      "Assign transparent material values",
      "Maintain records and member savings",
      "Partner with authorised recyclers",
    ],
    steps: ["Member drop-off", "Weighing", "Valuation", "Recording", "Sale to recycler"],
  },
  {
    id: "pasar",
    name: "PASARPAVE",
    icon: "cube",
    stage: "Stage 06 — Innovate",
    summary:
      "PASARPAVE explores whether selected, tested recycled materials can be incorporated into paving-block products. It is a research and education concept, not a certified product claim.",
    bullets: [
      "Two distinct routes: plastic–mineral composite and cement-based",
      "Only compatible, tested material qualifies",
      "Industrial equipment and trained operators required",
      "Prototypes must undergo quality testing before any claim",
    ],
    steps: ["Select material", "Validate suitability", "Formulate", "Controlled processing", "Test prototypes"],
  },
];

export const COMMUNITY_ACTIONS = [
  { id: "separation", label: "Launch source-separation at every stall", icon: "sort", impact: 1.4, cost: 2 },
  { id: "compost", label: "Build a community composting programme", icon: "leaf", impact: 1.1, cost: 1 },
  { id: "bank", label: "Establish a market waste bank", icon: "bank", impact: 0.9, cost: 2 },
  { id: "partners", label: "Form recycling partnerships", icon: "recycle", impact: 1.0, cost: 1 },
  { id: "campaign", label: "Run an environmental awareness campaign", icon: "users", impact: 0.7, cost: 1 },
  { id: "governance", label: "Agree a market waste-management policy", icon: "gov", impact: 1.2, cost: 1 },
  { id: "training", label: "Train cleaning crews and vendors", icon: "school", impact: 0.9, cost: 1 },
  { id: "monitor", label: "Publish monthly waste data", icon: "target", impact: 0.6, cost: 1 },
];

export const ROLES = [
  { id: "vendors", label: "Market vendors", icon: "market" },
  { id: "managers", label: "Market managers", icon: "building" },
  { id: "students", label: "Students & researchers", icon: "school" },
  { id: "gov", label: "Local government", icon: "gov" },
  { id: "recyclers", label: "Recycling partners", icon: "recycle" },
  { id: "orgs", label: "Environmental organisations", icon: "users" },
];
