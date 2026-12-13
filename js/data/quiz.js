export const QUIZ_QUESTIONS = [
  {
    id: "q1",
    type: "mcq",
    topic: "Waste classification",
    q: "A vendor fills a basket with banana peels, cabbage leaves and spoiled tomatoes. Which stream is this?",
    options: ["Organic waste", "Residual waste", "Plastic waste", "Hazardous waste"],
    correct: 0,
    explanation:
      "Fruit and vegetable residues are organic waste. If they are free of packaging, they can enter a composting route.",
  },
  {
    id: "q2",
    type: "mcq",
    topic: "Waste classification",
    q: "What is the main purpose of separating waste at the source?",
    options: [
      "To keep materials clean enough for safe recovery",
      "To reduce the number of bins in the market",
      "To make collection faster for vendors",
      "To increase the total weight of waste",
    ],
    correct: 0,
    explanation:
      "Source separation prevents contamination. Clean streams preserve recovery value and protect workers downstream.",
  },
  {
    id: "q3",
    type: "tf",
    topic: "PASARPAVE",
    q: "Every type of plastic is suitable for paving-block production.",
    correct: false,
    explanation:
      "Only selected, identified and tested materials may be considered. Compatibility, contamination and processing all matter; appearance alone proves nothing.",
  },
  {
    id: "q4",
    type: "mcq",
    topic: "Hazardous waste",
    q: "Which item requires separate collection and authorised handling?",
    options: ["A used battery", "A clean cardboard box", "A glass jar", "A banana peel"],
    correct: 0,
    explanation:
      "Batteries contain hazardous components. They must never be mixed with organic waste, burned, or placed in ordinary recycling.",
  },
  {
    id: "q5",
    type: "image",
    topic: "Material identification",
    q: "The object in the frame is a clean drink bottle. Which broad category does it belong to?",
    visual: { art: "bottle", title: "Drink bottle", caption: "A common market packaging item, emptied and clean." },
    options: ["Plastic packaging", "Organic waste", "Metal", "Residual waste"],
    correct: 0,
    explanation:
      "A plastic drink bottle belongs to the plastic stream. Its polymer type and condition still need to be verified before any recovery claim.",
  },
  {
    id: "q6",
    type: "mcq",
    topic: "Composting",
    q: "What conditions does aerobic composting require?",
    options: [
      "Oxygen, suitable moisture and balanced feedstock",
      "A sealed airtight container with no airflow",
      "High heat with no moisture at all",
      "A mixture of plastic and organic waste",
    ],
    correct: 0,
    explanation:
      "Aerobic composting depends on oxygen. Turning or forced air, moisture management and a balanced feedstock support decomposition.",
  },
  {
    id: "q7",
    type: "mcq",
    topic: "Circular economy",
    q: "How is waste diversion calculated?",
    options: [
      "Waste diverted from disposal ÷ total waste generated × 100%",
      "Total waste generated ÷ number of vendors",
      "Recovered material ÷ number of bins",
      "Collection cost ÷ recovered mass",
    ],
    correct: 0,
    explanation:
      "Diversion is the share of generated waste that avoids disposal. It must be calculated against a clearly defined, measured total.",
  },
  {
    id: "q8",
    type: "tf",
    topic: "Waste separation",
    q: "Using colour-coded bins guarantees that waste is sorted correctly.",
    correct: false,
    explanation:
      "Bins are a support tool, not a guarantee. Correct sorting depends on labelling, training, feedback and practical bin placement.",
  },
  {
    id: "q9",
    type: "mcq",
    topic: "Paper recycling",
    q: "Which paper item is the least suitable for paper recycling?",
    options: [
      "Paper soaked with cooking oil and food residue",
      "A clean cardboard box",
      "Dry office paper",
      "A clean newspaper",
    ],
    correct: 0,
    explanation:
      "Oil and food contamination degrade fibre quality and can contaminate a whole batch. Greasy paper belongs in residual waste.",
  },
  {
    id: "q10",
    type: "match",
    topic: "Waste classification",
    prompt: "Match each waste stream with an example.",
    pairs: [
      { left: "Organic", right: "Banana peel" },
      { left: "Plastic", right: "Drink bottle" },
      { left: "Glass", right: "Sauce jar" },
      { left: "Metal", right: "Aluminium can" },
    ],
    explanation:
      "Each material follows a different management route. Mixing them contaminates streams and reduces recovery.",
  },
  {
    id: "q11",
    type: "mcq",
    topic: "Waste banks",
    q: "What is the core function of a community waste bank?",
    options: [
      "Weighing, valuing and recording recyclable material",
      "Burning waste to reduce volume",
      "Producing paving blocks without testing",
      "Storing mixed waste indefinitely",
    ],
    correct: 0,
    explanation:
      "Waste banks create structure around recyclables: weighing, valuation, records and partnerships with authorised recyclers.",
  },
  {
    id: "q12",
    type: "order",
    topic: "Plastic recycling",
    prompt: "Put the plastic recycling pathway in the correct order.",
    sequence: [
      "Collect recyclable plastic",
      "Sort by polymer and format",
      "Identify and verify the polymer",
      "Clean and dry the material",
      "Professional mechanical recycling",
      "Assess recycled material quality",
    ],
    explanation:
      "Identification follows sorting, and quality assessment follows processing. Each step protects the next from contamination.",
  },
  {
    id: "q13",
    type: "image",
    topic: "Waste classification",
    q: "Which category best describes the material shown?",
    visual: { art: "leaves", title: "Leafy residues", caption: "Fresh vegetable leaves from a produce stall." },
    options: ["Organic waste", "Paper", "Plastic", "Residual waste"],
    correct: 0,
    explanation:
      "Vegetable leaves are organic. Keeping them free of plastic ties and bags preserves their composting value.",
  },
  {
    id: "q14",
    type: "mcq",
    topic: "Plastic recycling",
    q: "Why should caps, labels and heavy residue be removed before plastic recycling?",
    options: [
      "They can reduce the quality of the recycled material",
      "They make the plastic heavier to transport",
      "They improve the melting process",
      "They are always made of the same polymer",
    ],
    correct: 0,
    explanation:
      "Mixed materials and residue contaminate the polymer stream. Removal improves consistency and recycled material quality.",
  },
  {
    id: "q15",
    type: "tf",
    topic: "Material identification",
    q: "Visual appearance alone proves that a plastic is suitable for paving-block production.",
    correct: false,
    explanation:
      "Visual inspection supports sorting but cannot confirm polymer identity, contamination level or processing suitability. Testing and records are required.",
  },
  {
    id: "q16",
    type: "mcq",
    topic: "Quality control",
    q: "In this project, SNI 03-0691-1996 is referenced as what?",
    options: [
      "A historical technical reference for paving blocks",
      "A guarantee that PASARPAVE is certified",
      "A standard for waste bank accounting",
      "A universal test for every polymer",
    ],
    correct: 0,
    explanation:
      "It is cited as historical technical background. Current applicability must be verified with BSN, and compliance cannot be claimed without testing.",
  },
  {
    id: "q17",
    type: "order",
    topic: "Composting",
    prompt: "Order the steps of a controlled composting programme.",
    sequence: [
      "Select suitable organic feedstock",
      "Remove plastic and contaminants",
      "Mix feedstock and bulking material",
      "Maintain aeration and monitor moisture",
      "Assess compost maturity",
      "Use or distribute mature compost",
    ],
    explanation:
      "Contaminant removal happens before mixing. Maturity assessment must happen before any use of the compost.",
  },
  {
    id: "q18",
    type: "mcq",
    topic: "Circular economy",
    q: "Which statement best reflects a circular economy approach?",
    options: [
      "Keep materials in use for as long as possible",
      "Maximise the amount of waste sent to disposal",
      "Replace all reusable containers with single-use packaging",
      "Burn mixed waste to recover a small amount of energy",
    ],
    correct: 0,
    explanation:
      "Circularity prioritises reuse, repair, recovery and keeping material value in the system — while managing what cannot be recovered safely.",
  },
  {
    id: "q19",
    type: "image",
    topic: "Material identification",
    q: "Which stream does the object shown belong to?",
    visual: { art: "can", title: "Metal can", caption: "An empty aluminium can from a beverage vendor." },
    options: ["Metal", "Plastic", "Glass", "Organic"],
    correct: 0,
    explanation:
      "Aluminium cans are metal. Rinse and separate them; metal has high recovery value when it is not mixed with organics.",
  },
  {
    id: "q20",
    type: "mcq",
    topic: "Hazardous waste",
    q: "What is the appropriate management route for residual waste that cannot be recovered?",
    options: [
      "Authorised collection and disposal or handling",
      "Mixing it into compost",
      "Burning it behind the market",
      "Adding it to paper bales",
    ],
    correct: 0,
    explanation:
      "Residual and hazardous waste must go to authorised handling routes. Burning and mixing create health and environmental risks.",
  },
  {
    id: "q21",
    type: "tf",
    topic: "Environmental responsibility",
    q: "Open burning is a safe way to reduce market plastic waste.",
    correct: false,
    explanation:
      "Open burning releases harmful emissions and toxic compounds. It is not a safe waste-management method and is often prohibited.",
  },
  {
    id: "q22",
    type: "match",
    topic: "Solutions",
    prompt: "Match each solution with its primary function.",
    pairs: [
      { left: "Composting", right: "Stabilises organic material" },
      { left: "Waste bank", right: "Weighs and values recyclables" },
      { left: "Mechanical recycling", right: "Recovers plastic material" },
      { left: "Source separation", right: "Prevents contamination" },
    ],
    explanation:
      "Each solution plays a distinct role. A functioning system combines all of them rather than relying on one.",
  },
  {
    id: "q23",
    type: "mcq",
    topic: "PASARPAVE",
    q: "How is the hypothetical paving-block output estimated in this project?",
    options: [
      "Eligible processed material ÷ a user-defined requirement per product unit",
      "Total waste × number of vendors",
      "Recovery rate + sorting efficiency",
      "Market area ÷ collection frequency",
    ],
    correct: 0,
    explanation:
      "The simulator divides eligible material by a hypothetical requirement per unit that the user sets. It is a demonstration calculation, not a production specification.",
  },
  {
    id: "q24",
    type: "mcq",
    topic: "PASARPAVE",
    q: "Which two distinct technical routes does PASARPAVE present?",
    options: [
      "Recycled plastic–mineral composite and cement-based paving blocks",
      "Open burning and landfill compaction",
      "Home melting and improvised pressing",
      "Composting and incineration",
    ],
    correct: 0,
    explanation:
      "The plastic–mineral composite route and the cement-based route are different processes. They must never be merged into one fictional method.",
  },
  {
    id: "q25",
    type: "tf",
    topic: "Quality control",
    q: "A paving-block prototype may be described as SNI-certified before it is tested.",
    correct: false,
    explanation:
      "Certification requires testing against the applicable current standard. Untested prototypes are educational demonstrations, not certified products.",
  },
  {
    id: "q26",
    type: "order",
    topic: "Material identification",
    prompt: "Put the material assessment process in a logical order.",
    sequence: [
      "Receive and record the material batch",
      "Sort and remove obvious contaminants",
      "Clean and prepare the sample",
      "Identify the material and check records",
      "Test key properties where required",
      "Decide on the appropriate route",
    ],
    explanation:
      "A route decision comes after identification and testing. This sequence separates sorting from validation.",
  },
  {
    id: "q27",
    type: "image",
    topic: "Waste classification",
    q: "Which category best describes the packaging shown?",
    visual: { art: "carton", title: "Beverage carton", caption: "A paperboard drink carton with a thin lining." },
    options: ["Paper & cardboard — check for composite lining", "Organic", "Metal", "Hazardous"],
    correct: 0,
    explanation:
      "The carton is primarily paperboard, but composite linings can complicate recycling. Local recycler acceptance must be checked.",
  },
  {
    id: "q28",
    type: "mcq",
    topic: "Traditional market waste",
    q: "What is usually the most effective first action for a traditional market?",
    options: [
      "Start source separation at the stalls",
      "Buy an industrial shredder",
      "Build a production facility immediately",
      "Collect everything in one container",
    ],
    correct: 0,
    explanation:
      "Separation at the source is low-cost, high-impact, and a precondition for every downstream route. Technology without clean feedstock fails.",
  },
  {
    id: "q29",
    type: "match",
    topic: "Quality control",
    prompt: "Match each test with what it primarily measures.",
    pairs: [
      { left: "Compressive strength", right: "Load-bearing capacity" },
      { left: "Water absorption", right: "Porosity / water uptake" },
      { left: "Abrasion resistance", right: "Surface wear" },
      { left: "Dimensional check", right: "Size tolerance" },
    ],
    explanation:
      "Each test measures a different property. A product claim needs a defined set of tests, a documented method and traceable results.",
  },
  {
    id: "q30",
    type: "mcq",
    topic: "Environmental responsibility",
    q: "A camera model reports 44% confidence and an unclear label. What is the best response?",
    options: [
      "Treat the result as uncertain and use manual classification",
      "Accept the first prediction automatically",
      "Assume the item is plastic because the model mentioned packaging",
      "Conclude the material is suitable for paving production",
    ],
    correct: 0,
    explanation:
      "Low-confidence predictions are not reliable. The responsible response is manual inspection and classification — visual models are not material tests.",
  },
];
