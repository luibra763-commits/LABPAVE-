import { icon } from "../components/icons.js";
import { REFERENCES } from "../data/lab.js";
import { initReveals } from "../utils.js";

const PRINCIPLES = [
  {
    icon: "shield",
    title: "Evidence before enthusiasm",
    body: "No invented waste statistics, temperatures or mix ratios. Where real values are needed to make a point, the value is labelled as a simulation input rather than presented as a measurement.",
  },
  {
    icon: "eye",
    title: "Separate the two routes",
    body: "Plastic–mineral composite and cement-based blocks are distinct technologies with different feedstock, equipment and controls. The lab never blurs them into one recipe.",
  },
  {
    icon: "target",
    title: "Prototype means prototype",
    body: "PASARPAVE is an educational research concept. Performance values in the QC section are fictional demo data. No certification, commercial claim or SNI compliance is implied.",
  },
  {
    icon: "lock",
    title: "Privacy by architecture",
    body: "Camera and hand-tracking games run entirely on your device. Frames are processed locally, never uploaded or stored. The microphone is never requested and faces are not analysed.",
  },
  {
    icon: "keyboard",
    title: "Access without exceptions",
    body: "Every game has a keyboard or pointer alternative to camera play. Navigation is keyboard accessible, motion respects your system preference, and information is never conveyed by colour alone.",
  },
  {
    icon: "recycle",
    title: "Honest about uncertainty",
    body: "Diversion formulas, capacity limits and block-output estimates are transparent calculations. They are useful for learning — not a substitute for a field audit or an environmental impact assessment.",
  },
];

export function render(root) {
  root.innerHTML = `
    <div class="page-head wrap">
      <span class="eyebrow">About PAVELAB</span>
      <h1 class="display-xl" style="font-size:clamp(2.4rem,6vw,5rem)">A laboratory<br />you can question.</h1>
      <p class="lede">PAVELAB is the interactive waste-management laboratory of PASARPAVE — an educational project about transforming traditional market waste into sustainable materials. It is built to teach systems thinking, not to sell a product.</p>
    </div>

    <section class="section" style="padding-top:18px">
      <div class="wrap">
        <div class="about-hero">
          <div class="about-media">
            <img src="assets/img/hero-lab.jpg" alt="A clean materials laboratory with separated plastic streams and paving-block prototypes." />
            <span class="about-media-tag mono">PASARPAVE · PAVELAB</span>
          </div>
          <div class="about-copy">
            <span class="eyebrow alt">Why this exists</span>
            <h2 class="display" style="font-size:clamp(1.8rem,3.6vw,2.8rem)">Waste is a systems problem.</h2>
            <p>A market does not produce "waste" in the abstract — it produces organic residues, packaging, paper, glass, metal and residual material in specific quantities, at specific times, in specific conditions. How those streams are separated, collected, processed and used determines whether they become a burden or a resource.</p>
            <p>PAVELAB connects the full chain in one place: an interactive action spiral, an endless gallery, a solution center, a two-route laboratory, a simulator-driven dashboard, and eight games that turn each concept into a decision.</p>
            <div class="flex wrapflex">
              <a class="btn btn-primary" href="#/pavelab">Explore the lab ${icon("arrowRight", 15)}</a>
              <a class="btn btn-ghost" href="#/games">Enter the Game Center</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-head split">
          <div>
            <span class="eyebrow">Operating principles</span>
            <h2 class="display">What this project<br />refuses to fake.</h2>
          </div>
          <p class="lede">Scientific integrity is a design constraint, not a disclaimer at the bottom. These six rules shaped the content, the simulator and every game.</p>
        </div>
        <div class="principle-grid">
          ${PRINCIPLES.map(
            (p, i) => `
            <article class="principle-card reveal" data-delay="${i % 3}">
              <span class="pc-ico">${icon(p.icon, 20)}</span>
              <h4>${p.title}</h4>
              <p>${p.body}</p>
            </article>`
          ).join("")}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="split-layout">
          <div>
            <span class="eyebrow alt">Data transparency</span>
            <h2 class="display" style="font-size:clamp(1.9rem,3.6vw,3rem)">Three kinds of numbers.<br />Never confused.</h2>
            <p class="lede" style="margin-top:14px">Every figure on PAVELAB belongs to exactly one of these categories. The label is always visible near the number.</p>
            <div class="data-kinds">
              <div class="data-kind">
                <span class="mono">01 · SIMULATION</span>
                <h4>Hypothetical calculations</h4>
                <p>Vendors, waste mass, composition, sorting, recovery and capacity are inputs you choose. Outputs are calculated from them. Nothing is measured.</p>
              </div>
              <div class="data-kind">
                <span class="mono">02 · DEMONSTRATION</span>
                <h4>Fictional prototype data</h4>
                <p>QC values, prototype comparisons and block yields are illustrative placeholders. They exist to demonstrate how testing and reporting work.</p>
              </div>
              <div class="data-kind">
                <span class="mono">03 · REFERENCE</span>
                <h4>External sources</h4>
                <p>Official institutions are linked below. Always consult them for current policy, standards and national datasets. SNI 03-0691-1996 is cited only as historical technical background.</p>
              </div>
            </div>
          </div>
          <div class="limits-card">
            <span class="eyebrow">Known limitations</span>
            <ul class="check-list">
              <li>No live marketplace data or field audit is included.</li>
              <li>Recovery rates are applied uniformly by stream; real facilities vary by material format and condition.</li>
              <li>Block output assumes a user-defined mass per unit and counts eligible plastic only.</li>
              <li>Formulation ratios, processing temperatures and curing schedules are intentionally not prescribed.</li>
              <li>No product certification, SNI compliance or commercial feasibility is claimed.</li>
              <li>The camera classifier recognises broad visual categories, not polymer identity.</li>
            </ul>
            <div class="notice" style="margin-top:18px">
              ${icon("info", 16)}
              <span>Educational use only. For real projects, work with qualified engineers, accredited laboratories and the relevant local authorities.</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="privacy-grid">
          <article class="privacy-card">
            <span class="pc-ico">${icon("camera", 20)}</span>
            <h4>Camera privacy</h4>
            <ul class="check-list">
              <li>Camera activates only after you press a start button.</li>
              <li>Frames are processed on your device; nothing is uploaded, recorded or saved.</li>
              <li>The stop button and every exit path release the camera stream.</li>
              <li>No microphone access, no face detection, no identity analysis.</li>
              <li>If permission is denied, a manual classification mode is always available.</li>
            </ul>
          </article>
          <article class="privacy-card">
            <span class="pc-ico">${icon("keyboard", 20)}</span>
            <h4>Accessibility</h4>
            <ul class="check-list">
              <li>Keyboard navigation for menus, gallery, spiral and every game.</li>
              <li>Reduced-motion mode respects your system preference and can be toggled in the footer.</li>
              <li>Games provide pointer and keyboard alternatives to camera and gesture input.</li>
              <li>Charts carry text titles; interactive elements expose labels and states.</li>
              <li>Progress is stored locally in your browser and can be reset at any time.</li>
            </ul>
          </article>
          <article class="privacy-card">
            <span class="pc-ico">${icon("database", 20)}</span>
            <h4>Local data &amp; storage</h4>
            <ul class="check-list">
              <li>XP, achievements, spiral progress, gallery views, quiz scores and simulation settings are saved in localStorage.</li>
              <li>No account, tracking profile or server-side personal data is involved.</li>
              <li>Clearing your browser storage or using "Reset profile" removes all progress.</li>
              <li>The community plan is also stored locally and can be exported as a text file.</li>
            </ul>
          </article>
        </div>
      </div>
    </section>

    <section class="section" id="references">
      <div class="wrap">
        <div class="section-head split">
          <div>
            <span class="eyebrow alt">References</span>
            <h2 class="display">Go to the source.</h2>
          </div>
          <p class="lede">PAVELAB is not the authority. These institutions are. Open the original material before citing a statistic, a regulation or a standard.</p>
        </div>
        <div class="ref-list">
          ${REFERENCES.map(
            (r) => `
            <a class="ref-row" href="${r.url}" target="_blank" rel="noopener noreferrer">
              <span class="ref-badge mono">${r.badge}</span>
              <span class="ref-body"><strong>${r.name}</strong><span>${r.note}</span></span>
              <span class="ref-arrow">${icon("arrowUpRight", 16)}</span>
            </a>`
          ).join("")}
        </div>
        <div class="notice" style="margin-top:22px">
          <span>${icon("shield", 18)}</span>
          <span><strong>SNI note.</strong> SNI 03-0691-1996 is referenced strictly as historical technical background. The current applicable standard, its scope and any conformity assessment requirements must be confirmed directly with BSN. PASARPAVE makes no certification claim.</span>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="cta-band">
          <div>
            <span class="eyebrow alt">Built to be explored</span>
            <h2 class="display" style="font-size:clamp(1.9rem,4vw,3.2rem)">Start with curiosity. Leave with a plan.</h2>
            <p class="lede" style="margin-top:12px">Every section is connected: exhibits link to games, games award XP, the simulator feeds the dashboard, and the dashboard leads to a community action plan.</p>
          </div>
          <div class="flex wrapflex">
            <a class="btn btn-primary btn-lg" href="#/discover">Enter the gallery ${icon("arrowRight", 16)}</a>
            <a class="btn btn-ghost btn-lg" href="#/impact?section=community">Plan an action</a>
          </div>
        </div>
      </div>
    </section>
  `;

  initReveals(root);
  return null;
}
