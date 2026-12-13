import { icon } from "./icons.js";
import { LOGO_MARK } from "./nav.js";

export function renderFooter() {
  return `
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-brand">
        <a class="brand" href="#/">
          <span class="brand-mark">${LOGO_MARK}</span>
          <span>PAVELAB<small>WASTE LABORATORY</small></span>
        </a>
        <p>An independent interactive education platform exploring how traditional market waste can be understood, managed and transformed — with the science and its limitations kept visible.</p>
        <div class="flex wrapflex mt-2">
          <span class="chip"><span class="dot"></span>Powered by PASARPAVE</span>
          <span class="chip">Prototype · 2026</span>
        </div>
      </div>
      <div>
        <h4>Explore</h4>
        <ul>
          <li><a href="#/discover">Infinite Gallery</a></li>
          <li><a href="#/">Action Spiral</a></li>
          <li><a href="#/solutions">Solution Center</a></li>
          <li><a href="#/pavelab">PaveProduction Lab</a></li>
          <li><a href="#/impact">Impact Dashboard</a></li>
        </ul>
      </div>
      <div>
        <h4>Learn &amp; play</h4>
        <ul>
          <li><a href="#/games">Game Center</a></li>
          <li><a href="#/games?g=sorting">Waste Sorting Rush</a></li>
          <li><a href="#/games?g=camera">Camera Scan Lab</a></li>
          <li><a href="#/impact?section=quiz">Knowledge Quiz</a></li>
          <li><a href="#/impact?section=community">Action Planner</a></li>
        </ul>
      </div>
      <div>
        <h4>Project</h4>
        <ul>
          <li><a href="#/about">About &amp; sources</a></li>
          <li><a href="#/about">Scientific limitations</a></li>
          <li><a href="#/pavelab">PASARPAVE concept</a></li>
        </ul>
        <h4 style="margin-top:22px">Preferences</h4>
        <div class="flex wrapflex" style="gap:8px">
          <button class="chip link" id="motionToggle" type="button" aria-pressed="false">${icon("wind", 13)} Reduce motion</button>
          <button class="chip link" id="resetProfile" type="button">${icon("restart", 13)} Reset profile</button>
        </div>
      </div>
    </div>
    <div class="footer-sources small muted mt-4" style="line-height:1.7">
      References:
      <a href="https://sipsn.menlhk.go.id/sipsn/" target="_blank" rel="noopener noreferrer">SIPSN</a> ·
      <a href="https://bsn.go.id/" target="_blank" rel="noopener noreferrer">BSN</a> ·
      <a href="https://www.menlhk.go.id/" target="_blank" rel="noopener noreferrer">Ministry of Environment</a> ·
      <a href="https://www.ilo.org/" target="_blank" rel="noopener noreferrer">ILO</a>.
      SNI 03-0691-1996 is referenced as historical technical background only; confirm the current applicable standard with BSN.
    </div>
    <div class="footer-bottom">
      <span>© 2026 PAVELAB. Independent educational prototype. Not affiliated with BSN, KLHK or SIPSN.</span>
      <span class="mono">SIMULATION &amp; PROTOTYPE DATA = HYPOTHETICAL · CAMERA PROCESSING = ON-DEVICE</span>
    </div>
  </div>`;
}
