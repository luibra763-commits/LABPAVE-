export const QUEST_START_STATS = {
  cleanliness: 52,
  sorting: 36,
  budget: 72,
  environment: 48,
};

export const QUEST_STAT_INFO = {
  cleanliness: { label: "Market cleanliness", cls: "clean" },
  sorting: { label: "Sorting effectiveness", cls: "" },
  budget: { label: "Operating budget", cls: "cost" },
  environment: { label: "Environmental outcome", cls: "env" },
};

export const QUEST_NODES = {
  start: {
    day: "Day 01",
    title: "The first morning",
    image: "hero-market.jpg",
    text:
      "You have just been appointed to coordinate waste management at Pasar Baru. On your first walk-through you find organic scraps, plastic packaging, cardboard and glass all sharing the same overflowing collection area. Cleaning staff are overwhelmed. Vendors say it is not their responsibility.",
    choices: [
      {
        label: "Launch a small source-separation pilot with produce vendors.",
        detail: "Low cost, high learning. Start where waste is cleanest.",
        effects: { sorting: 12, cleanliness: 6, budget: -8, environment: 8 },
        next: "n2a",
        better: true,
        feedback:
          "A pilot is a sound first step. It keeps the budget manageable and gives you evidence to persuade other vendors.",
      },
      {
        label: "Add more bins across the market without changing collection.",
        detail: "Visible action, limited structural change.",
        effects: { cleanliness: 5, sorting: 2, budget: -6, environment: 1 },
        next: "n2b",
        feedback:
          "More bins help in the short term, but if collection and sorting habits stay the same, the bins simply fill faster.",
      },
      {
        label: "Delay action and observe for a few weeks.",
        detail: "Avoid spending before you understand the system.",
        effects: { cleanliness: -8, sorting: -6, budget: 2, environment: -4 },
        next: "n2c",
        feedback:
          "Observation has value, but waste accumulates every day. Waiting has a real cost — and it lands on the cleaning crew.",
      },
    ],
  },
  n2a: {
    day: "Day 06",
    title: "Resistance at the stalls",
    image: "market-produce-waste.jpg",
    text:
      "Six produce vendors joined the pilot. Three have already stopped separating: the extra work slows them down during peak hours, and nobody explained what happens to the material after collection.",
    choices: [
      {
        label: "Run a short training session and offer a small participation incentive.",
        detail: "Builds understanding and a reason to continue.",
        effects: { sorting: 10, cleanliness: 4, budget: -10, environment: 6 },
        next: "n3",
        better: true,
        feedback:
          "Training plus a modest incentive addresses both confusion and motivation. Participation rarely survives on rules alone.",
      },
      {
        label: "Announce penalties for stalls that do not separate.",
        detail: "Fast compliance, weaker trust.",
        effects: { sorting: 4, cleanliness: 3, budget: 6, environment: -4 },
        next: "n3",
        feedback:
          "Penalties can produce short-term compliance, but they often create hidden dumping and damage cooperation.",
      },
      {
        label: "Quietly end the pilot and go back to mixed collection.",
        detail: "Stop the friction, lose the learning.",
        effects: { sorting: -10, cleanliness: -6, budget: 6, environment: -8 },
        next: "n3",
        feedback:
          "The friction disappears, but so does the progress. Mixed collection will keep undermining every later solution.",
      },
    ],
  },
  n2b: {
    day: "Day 06",
    title: "Bins overflow by noon",
    image: "sorting-station.jpg",
    text:
      "The new bins are full before midday. Because collection frequency did not change, waste is now stored in colourful containers but still mixed, and spillover is worse than before.",
    choices: [
      {
        label: "Add a midday pick-up and relocate bins closer to the stalls.",
        detail: "Fix the actual bottleneck: logistics.",
        effects: { cleanliness: 10, sorting: 3, budget: -12, environment: 4 },
        next: "n3",
        better: true,
        feedback:
          "Collection frequency and bin placement matter more than bin count. This is a practical, if costly, correction.",
      },
      {
        label: "Keep the bins and add sorting signs only.",
        detail: "Low cost, partial fix.",
        effects: { sorting: 3, cleanliness: 2, budget: -2, environment: 1 },
        next: "n3",
        feedback:
          "Signs help, but they cannot empty a full bin. The overflow will return by tomorrow.",
      },
      {
        label: "Let the bins overflow and focus on other priorities.",
        detail: "Save the budget now.",
        effects: { cleanliness: -10, sorting: -4, budget: 4, environment: -6 },
        next: "n3",
        feedback:
          "Overflow drives pests, odour and complaints. The cleaning cost you avoid now returns as a bigger problem later.",
      },
    ],
  },
  n2c: {
    day: "Day 06",
    title: "Complaints arrive",
    image: "hero-market.jpg",
    text:
      "A visitor complaint about odour reached the market office. The waste pile has grown, and two vendors now burn small amounts of packaging behind their stalls to save space.",
    choices: [
      {
        label: "Organise an emergency clean-up and stop the burning immediately.",
        detail: "Protect health first, then plan.",
        effects: { cleanliness: 8, environment: 4, sorting: 2, budget: -14 },
        next: "n3",
        better: true,
        feedback:
          "Stopping open burning protects workers and visitors. The clean-up is expensive, but the health risk is worse.",
      },
      {
        label: "Ask a recycler to take the mixed pile as-is.",
        detail: "Clears the pile, at a cost to quality.",
        effects: { cleanliness: 4, sorting: -4, budget: 2, environment: -6 },
        next: "n3",
        feedback:
          "Mixed material has low recovery value and may simply be rejected. It solves the optics, not the system.",
      },
      {
        label: "Call a community meeting to discuss the problem.",
        detail: "Builds ownership, delays relief.",
        effects: { sorting: 5, cleanliness: -2, budget: -2, environment: 2 },
        next: "n3",
        feedback:
          "Participation matters, but the pile is still there. Meetings should accompany immediate action, not replace it.",
      },
    ],
  },
  n3: {
    day: "Day 11",
    title: "Packaging dominates",
    image: "shredded-plastic.jpg",
    text:
      "A recycler visits the market. They will accept plastic packaging — but only if it is sorted, clean and dry. The current material is mixed with food residue and wet cardboard.",
    choices: [
      {
        label: "Invest in cleaning and baling so the material meets their requirement.",
        detail: "Higher cost, real recovery.",
        effects: { sorting: 8, budget: -8, environment: 10, cleanliness: 3 },
        next: "n4",
        better: true,
        feedback:
          "Meeting the recycler's quality requirement is what turns a relationship into material recovery.",
      },
      {
        label: "Sell the mixed material at a lower value.",
        detail: "Immediate income, weak outcome.",
        effects: { budget: 6, sorting: -2, environment: -4, cleanliness: 1 },
        next: "n4",
        feedback:
          "Lower-grade mixed material often ends up poorly processed or rejected. The income now hides the quality loss.",
      },
      {
        label: "Decline the partnership and keep the current system.",
        detail: "No new cost, no new recovery.",
        effects: { environment: -6, sorting: -4, budget: 0, cleanliness: -2 },
        next: "n4",
        feedback:
          "The opportunity disappears, and packaging keeps flowing into the mixed waste pile.",
      },
    ],
  },
  n4: {
    day: "Day 16",
    title: "The organic pile",
    image: "compost-rows.jpg",
    text:
      "Organic waste is now the largest separated stream. It is also starting to smell. You could start a managed compost trial, but it needs space, structure and a trained operator.",
    choices: [
      {
        label: "Start a small aerobic compost trial with daily monitoring.",
        detail: "Builds a real organic route.",
        effects: { environment: 10, cleanliness: 6, sorting: 4, budget: -9 },
        next: "n5",
        better: true,
        feedback:
          "Composting turns the biggest stream into a usable product. Monitoring is what keeps it aerobic and safe.",
      },
      {
        label: "Cover the pile with lime and hope the smell fades.",
        detail: "Cosmetic fix.",
        effects: { cleanliness: 3, environment: -3, budget: -2, sorting: 0 },
        next: "n5",
        feedback:
          "Masking odour does not stabilise organic matter. The underlying decomposition problem remains.",
      },
      {
        label: "Mix organics back with other waste to save space.",
        detail: "Undo separation.",
        effects: { sorting: -10, environment: -8, cleanliness: -5, budget: 2 },
        next: "n5",
        feedback:
          "This destroys the separation effort and contaminates the recyclable material next to it.",
      },
    ],
  },
  n5: {
    day: "Day 21",
    title: "The partnership offer",
    image: "waste-bank.jpg",
    text:
      "A recycling cooperative offers a steady partnership. Their condition: consistent, sorted and dry material with basic records of volume. Your current material is improving but inconsistent.",
    choices: [
      {
        label: "Accept, and invest in training plus batch records.",
        detail: "Consistency unlocks the partnership.",
        effects: { sorting: 12, environment: 10, budget: -10, cleanliness: 4 },
        next: "n6",
        better: true,
        feedback:
          "Feedstock consistency and traceability are exactly what recovery partners need. This investment compounds.",
      },
      {
        label: "Accept, but sell whatever quality you have.",
        detail: "Income now, risk later.",
        effects: { budget: 7, sorting: -2, environment: -3, cleanliness: 1 },
        next: "n6",
        feedback:
          "The partnership may survive briefly, but rejected batches could end it — and the material still misses recovery.",
      },
      {
        label: "Decline until the market is fully organised.",
        detail: "Wait for perfect conditions.",
        effects: { environment: -6, sorting: -3, budget: 2, cleanliness: -2 },
        next: "n6",
        feedback:
          "Waiting for perfect conditions means no partner, no feedback and no revenue. Partnerships improve systems through practice.",
      },
    ],
  },
  n6: {
    day: "Day 26",
    title: "The waste bank proposal",
    image: "qc-lab.jpg",
    text:
      "A community group proposes a waste bank in an unused market room. They would weigh and value recyclables, share records with the market and involve nearby households.",
    choices: [
      {
        label: "Provide the space and help them scale with the market system.",
        detail: "Community infrastructure with long-term value.",
        effects: { environment: 10, cleanliness: 5, sorting: 7, budget: -7 },
        next: "n7",
        better: true,
        feedback:
          "A waste bank institutionalises recovery. Sharing space is a tangible commitment that strengthens participation.",
      },
      {
        label: "Allow them to distribute flyers only.",
        detail: "Minimal commitment.",
        effects: { sorting: 2, budget: -1, environment: 1, cleanliness: 0 },
        next: "n7",
        feedback:
          "Awareness without infrastructure rarely changes behaviour for long. The opportunity is mostly unused.",
      },
      {
        label: "Reject the proposal — it complicates operations.",
        detail: "Protect the current routine.",
        effects: { environment: -6, sorting: -3, cleanliness: -2, budget: 2 },
        next: "n7",
        feedback:
          "The current routine is not stable enough to protect. Rejecting community infrastructure removes a future ally.",
      },
    ],
  },
  n7: {
    day: "Day 30",
    title: "The audit",
    image: "qc-lab.jpg",
    text:
      "Month-end review. Recovery improved, but the records are incomplete: several batches have no weight data, and one recycler cannot confirm what happened to a load. Your report is due tomorrow.",
    choices: [
      {
        label: "Publish the real numbers, note the gaps and train staff on record-keeping.",
        detail: "Honest data, stronger system.",
        effects: { sorting: 6, environment: 6, budget: -5, cleanliness: 2 },
        next: "end",
        better: true,
        feedback:
          "Transparency protects credibility. Documented gaps are far better than invented certainty.",
      },
      {
        label: "Fill the gaps with estimates and present the report as complete.",
        detail: "Looks good, weakens trust.",
        effects: { budget: 3, environment: -8, sorting: -2, cleanliness: 0 },
        next: "end",
        feedback:
          "Estimated numbers presented as measured data undermine every future claim the market makes.",
      },
      {
        label: "Reduce the programme so less data is needed.",
        detail: "Simplify reporting by shrinking impact.",
        effects: { sorting: -6, cleanliness: -4, environment: -5, budget: 3 },
        next: "end",
        feedback:
          "Shrinking the programme to fit the reporting is the wrong direction. Fix the measurement, not the ambition.",
      },
    ],
  },
};

export const QUEST_ENDINGS = [
  {
    min: 68,
    title: "A market that learned to adapt",
    grade: "STRONG OUTCOME",
    text:
      "Your decisions built a functioning system: separated streams, a compost route, a recovery partner and community infrastructure. Challenges remain — records, funding and behaviour — but the market now has evidence and momentum.",
  },
  {
    min: 46,
    title: "Fragile but real progress",
    grade: "PARTIAL OUTCOME",
    text:
      "The market is cleaner than when you arrived and some material is being recovered. Several decisions protected short-term convenience over system quality, so the gains are fragile. Consistency will decide whether they last.",
  },
  {
    min: 0,
    title: "A missed opportunity",
    grade: "WEAK OUTCOME",
    text:
      "The daily pressure of the market won. Waste is still largely mixed, recovery is minimal and trust is thin. A different sequence — starting with separation, training and honest measurement — could have changed the trajectory.",
  },
];
