export const ROUTE_LEVELS = [
  {
    id: "plastic",
    name: "Plastic recovery",
    waste: "plastic",
    intro: "Clean plastic packaging needs a complete recovery pathway — not a shortcut.",
    correct: [
      { id: "collect", label: "Collect recyclable plastic", hint: "Empty packaging is gathered from stalls and drop-off points." },
      { id: "sort", label: "Sort by polymer and format", hint: "Bottles, film and rigid containers behave differently." },
      { id: "identify", label: "Identify and verify polymer", hint: "Visual sorting is not proof of polymer identity." },
      { id: "clean", label: "Clean and dry material", hint: "Residue and moisture damage recycled material quality." },
      { id: "recycle", label: "Professional mechanical recycling", hint: "Industrial processing under controlled conditions." },
      { id: "assess", label: "Assess recycled material quality", hint: "Test the output before it enters another product." },
    ],
    distractor: {
      label: "Open-air burning of mixed plastic",
      hint: "Burning mixed plastics releases harmful emissions and destroys recoverable material. It is not part of a recycling route.",
    },
    knowledge: "Identification must come before cleaning and processing. Quality assessment closes the loop.",
  },
  {
    id: "organic",
    name: "Organic composting",
    waste: "organic",
    intro: "Market organics can become compost — if contaminants and moisture are controlled.",
    correct: [
      { id: "collect", label: "Collect organic market waste", hint: "Keep residues free of plastic bags, ties and stickers." },
      { id: "contaminant", label: "Remove contaminants", hint: "A single plastic bag can spoil a batch of compost feedstock." },
      { id: "mix", label: "Mix feedstock and bulking agent", hint: "Structure and porosity support airflow." },
      { id: "aerate", label: "Aerate and monitor moisture", hint: "Aerobic decomposition needs oxygen and balance." },
      { id: "maturity", label: "Assess compost maturity", hint: "Unstable compost can harm plants and soil." },
      { id: "use", label: "Use as soil amendment", hint: "Mature compost returns nutrients to the soil." },
    ],
    distractor: {
      label: "Seal organic waste in an airtight bin indefinitely",
      hint: "A sealed, airless pile turns anaerobic: odorous, leachate-heavy and not a managed composting process.",
    },
    knowledge: "Contaminant removal happens before mixing. Maturity assessment happens before use.",
  },
  {
    id: "paper",
    name: "Paper recovery",
    waste: "paper",
    intro: "Dry fibre is valuable. Moisture and grease destroy it quickly.",
    correct: [
      { id: "collect", label: "Collect clean paper and board", hint: "Start with dry material from deliveries and administration." },
      { id: "dry", label: "Keep dry and flatten boxes", hint: "Dry, flat fibre stores and transports efficiently." },
      { id: "remove", label: "Remove contamination", hint: "Tape, plastic windows and food-soaked sections must go." },
      { id: "bale", label: "Bale clean fibre", hint: "Baling improves handling and transport." },
      { id: "recycle", label: "Route to paper recycling", hint: "Authorised mills repulp the fibre." },
    ],
    distractor: {
      label: "Wash paper with organic wastewater",
      hint: "Washing paper with contaminated water makes the fibre unusable and creates extra wastewater.",
    },
    knowledge: "Keeping fibre dry is a quality control step, not an optional convenience.",
  },
  {
    id: "mixed",
    name: "Integrated market system",
    waste: "mixed",
    intro: "A whole market needs several routes working together, with residuals handled responsibly.",
    correct: [
      { id: "separate", label: "Source separation at stalls", hint: "Everything begins by keeping streams apart." },
      { id: "route", label: "Route each stream to its process", hint: "Organics, plastic, paper and metal need different destinations." },
      { id: "compost", label: "Compost organic material", hint: "Clean organics become a soil amendment." },
      { id: "plastic", label: "Recycle compatible plastics", hint: "Clean, identified plastic goes to authorised recyclers." },
      { id: "paper", label: "Recycle dry paper and board", hint: "Fibre stays valuable while it stays dry." },
      { id: "residual", label: "Residual to authorised handling", hint: "What cannot be recovered needs controlled disposal, never open burning." },
    ],
    distractor: {
      label: "Burn mixed residue in the market yard",
      hint: "Open burning of mixed waste harms air quality and workers. Residuals require authorised handling.",
    },
    knowledge: "An integrated system does not eliminate residuals — it manages them transparently.",
  },
];

export const ROUTE_VERDICTS = {
  plastic: { icon: "bottle", color: "#20C9D2" },
  organic: { icon: "leaf", color: "#B8E986" },
  paper: { icon: "paper", color: "#E9D5A8" },
  mixed: { icon: "route", color: "#00C781" },
};
