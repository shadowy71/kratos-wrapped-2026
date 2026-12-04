const slides = [
  {kind:'cover', eyebrow:'ANNUAL RECAP · 2026', title:'KRATOS<br>WRAPPED', giant:'2026', line:'365 days. One race car.<br>Questionable sleep schedules.', photo:'page-01.jpeg', tag:'THE SEASON, AT FULL THROTTLE'},
  {kind:'metric', eyebrow:'THE WORKSHOP NEVER SLEEPS.', value:'12,480', unit:'hours in the workshop', line:'Caffeine. Calculations. Chaos.', note:'LATE SHIFT', photo:'crew-car.png'},
  {kind:'metric', eyebrow:'DEADLINE DRIFT', value:'17', unit:'deadlines', line:'Every submission was a last-lap overtake.', art:'deadline', photo:'formula-bharat-poster.png'},
  {kind:'metric', eyebrow:'ACADEMIC CASUALTIES', value:'286', unit:'lectures', line:'Engineering came first.<br>Attendance came… sometime.', note:'TIMETABLE · 12 WEEKS', art:'attendance', photo:'team-track.png'},
  {kind:'index', eyebrow:'FACULTY PATIENCE INDEX', title:'09', unit:'professors', line:'We tested more than the car’s limits.', note:'PATIENCE REMAINING · FY 2026', art:'gauge', photo:'crew-car.png'},
  {kind:'metric photo', eyebrow:'ALL-NIGHTERS PULLED', value:'46', unit:'all-nighters', line:'The sun was never on the crew schedule.', note:'03:12 · BAY 01', photo:'page-06.png'},
  {kind:'metric', eyebrow:'FB DEADLINES MET AT', value:'11:59', unit:'PM · 18 deadlines', line:'Technically on time. Emotionally, never.', note:'23:00  →  23:59  →  00:00', art:'clock', photo:'race-e01.png'},
  {kind:'metric', eyebrow:'HOURS WASTED BECAUSE CFD CRASHED', value:'348', unit:'hours', line:'Convergence: never achieved.', note:'FIG. 01 · FLOW FIELD', art:'flow', photo:'race-front.png'},
  {kind:'metric', eyebrow:'TIMES MECHANICAL BLAMED ELECTRICAL', value:'37', unit:'times', line:'It was the wiring.<br>(It was never the wiring.)', note:'MECH → ELEC · INNOCENT, ALLEGEDLY', photo:'pit-lane.png'},
  {kind:'metric', eyebrow:'SPONSORSHIP EMAILS SENT', value:'5,438', unit:'emails', line:'Reply rate: pending graduation.', note:'OUTBOX → INBOX', art:'mail', photo:'page-02.jpeg'},
  {kind:'metric', eyebrow:'TIMES FINANCE LAUGHED AT YOUR SINCERE REQUEST', value:'173', unit:'times', line:'Sincerity: 100%. Funding: pending “further discussion”.', note:'LINE ITEM 01 — 05', art:'receipt', photo:'team-track.png'},
  {kind:'chapter photo', eyebrow:'PART TWO · YOUR TASTE', title:'Your 2026<br><strong>WRAPPED</strong><br><em>PERSONALITY</em>', photo:'page-14.jpeg'},
  {kind:'quote', eyebrow:'YOUR MOST STREAMED PHRASE', title:'“Will be<br>reporting<br>late due to<br>personal<br>reasons.”', line:'Played approximately 847 times.', note:'REPEAT · ON', art:'repeat'},
  {kind:'genre photo', eyebrow:'YOUR TOP GENRE', title:'Manufacturing<br><em>Panic</em>', line:'With a hint of last-minute engineering.', note:'GENRE NO. 01', photo:'page-16.jpeg'},
  {kind:'hour photo', eyebrow:'YOUR MOST ACTIVE HOUR', title:'1:47<em>AM</em>', line:'Because apparently sleep is optional.', note:'PEAK ACTIVITY · WORKSHOP LOG', photo:'page-17.jpeg'},
  {kind:'relationship photo', eyebrow:'YOUR MOST TOXIC RELATIONSHIP', title:'Powertrain<br><em>Reliability</em>', line:'It’s complicated.', note:'DIAGNOSTIC TRACE · NOT A RECORDED FAULT', photo:'page-18.jpeg'},
  {kind:'artist photo', eyebrow:'YOUR TOP ARTIST', title:'The<br>sander', line:'Featuring the Structures.', note:'KS-26 · 4 TRACKS · ALL SANDED', photo:'page-19.jpeg'},
  {kind:'final photo', eyebrow:'YOUR PERSONALITY TYPE', title:'Professionally<br><em>sleep-deprived.</em>', line:'Top 0.1% of workshop survivors.', note:'SEE YOU IN 2027', photo:'page-20.jpeg'}
];

/* Colour theme per slide — rotates every 2-3 slides (lime → lavender →
   coral → cyan → mint → amber → rose) so the story never sits on one palette. */
const themes = ['t-lime','t-lime','t-lime','t-lavender','t-lavender','t-lavender','t-coral','t-coral','t-cyan','t-cyan','t-cyan','t-mint','t-mint','t-amber','t-amber','t-amber','t-rose','t-rose'];

const story = document.querySelector('#story');
const pad = n => String(n).padStart(2, '0');
const GAP = '<div class="gap"></div>';
const gap = grow => `<div class="gap ${grow}"></div>`;

slides.forEach((s, i) => {
  const section = document.createElement('section');
  const isCover = s.kind.includes('cover');
  section.className = `slide ${s.kind}${s.photo && !isCover ? ' has-photo' : ''} ${themes[i] || 't-lime'}`;
  section.id = `slide-${i+1}`;
  section.dataset.index = i;
  section.setAttribute('aria-label', `Slide ${i+1} of ${slides.length}`);

  /* Photos live inside the content flow (framed cards); only the cover gets a full-bleed wash. */
  const wash = isCover && s.photo ? `<div class="photo-wash" style="--photo:url('/media/${s.photo}')"></div>` : '';
  const card = s.photo && !isCover ? `<div class="media-card"><img src="/media/${s.photo}" alt="" loading="lazy"><span class="media-chip">KRATOS RACING <b>·</b> 2026</span></div>` : '';
  const footer = `<div class="slide-footer"><span>KRATOS · WRAPPED 2026</span><span>${pad(i+1)} <i>/ ${slides.length}</i></span></div>`;
  const eyebrow = `<div class="eyebrow"><b></b>${s.eyebrow}</div>`;
  const note = s.note ? `<div class="micro-note">${s.note}</div>` : '';
  const art = `<div class="art art-${s.art||'none'}" aria-hidden="true"></div>`;

  let content = '';
  if (isCover) content = `${eyebrow}<img class="wrapped-badge" src="/media/wrapped-neon-reference.png" alt="2026 Wrapped neon badge" loading="lazy">${GAP}<div class="cover-copy"><h1>${s.title}</h1><div class="year">${s.giant}</div><p>${s.line}</p><span class="cover-tag">${s.tag}</span></div><div class="cover-orbit"></div>`;
  else if (s.kind.includes('metric')) content = `${eyebrow}${gap('g55')}<div class="metric-block"><div class="metric-copy"><h2>${s.value}</h2><div class="unit">${s.unit}</div><div class="rule"></div><p>${s.line}</p></div>${note}</div>${GAP}${card}${art}`;
  else if (s.kind === 'index') content = `${eyebrow}${gap('g55')}<div class="index-copy"><span class="index-caption">${s.note}</span><div class="gauge"><i></i><i></i><i></i><i></i><i></i><b></b></div><h2>${s.title}</h2><div class="unit">${s.unit}</div><p>${s.line}</p></div>${GAP}${card}`;
  else if (s.kind === 'chapter photo') content = `${eyebrow}${card}${GAP}<div class="chapter-copy"><p>${s.title}</p></div><div class="chapter-flare"></div>`;
  else if (s.kind === 'quote') content = `${eyebrow}${gap('g55')}<div class="quote-copy"><span class="quote-mark">“</span><h2>${s.title}</h2><p>${s.line}</p><span class="repeat">↻ &nbsp; ${s.note}</span></div>${GAP}${art}`;
  else if (s.kind === 'genre photo') content = `${eyebrow}<div class="genre-label">${s.note}</div>${card}${GAP}<div class="genre-copy"><p>${s.title}</p><span>${s.line}</span></div>`;
  else if (s.kind === 'hour photo') content = `${eyebrow}${card}<div class="hour-lines"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>${GAP}<div class="hour-copy"><small>${s.note}</small><h2>${s.title}</h2><p>${s.line}</p></div>`;
  else if (s.kind === 'relationship photo') content = `${eyebrow}<div class="diag-label">${s.note}</div>${card}${GAP}<div class="relationship-copy"><p>${s.title}</p><span class="status">STATUS: IT’S COMPLICATED</span><div class="pulse-line"></div><p class="subline">${s.line}</p></div>`;
  else if (s.kind === 'artist photo') content = `${eyebrow}<div class="album-stamp">KS—26<br><span>FABRICATION SESSIONS</span></div>${card}${GAP}<div class="artist-copy"><small>${s.note}</small><h2>${s.title}</h2><p>${s.line}</p><div class="equalizer"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>`;
  else if (s.kind === 'final photo') content = `${eyebrow}${card}${GAP}<div class="final-copy"><p>${s.title}</p><div class="final-rule"></div><span>${s.line}</span><br><a href="#slide-1" class="replay">↺ &nbsp; REPLAY THE SEASON</a></div>${gap('g40')}<div class="signature">KRATOS RACING <span>·</span> EST. 2026</div>`;

  section.innerHTML = `<div class="slide-inner"><div class="texture"></div>${wash}<div class="slide-content">${content}</div>${footer}</div>`;
  story.appendChild(section);
});

const progress = document.querySelector('.progress');
const fill = document.querySelector('.progress-fill');
const current = document.querySelector('.current');
const next = document.querySelector('.next');
const cue = document.querySelector('.scroll-cue');
let active = 0;
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) {
      entry.target.classList.remove('is-active');
      return;
    }
    active = Number(entry.target.dataset.index);
    current.textContent = pad(active+1);
    progress.setAttribute('aria-valuenow', active+1);
    fill.style.width = `${((active+1)/slides.length)*100}%`;
    cue.classList.toggle('hidden', active !== 0);
    entry.target.classList.add('is-active');
    if (window.FlowBG) window.FlowBG.setSlide(active);
  });
}, {threshold:0.48});
document.querySelectorAll('.slide').forEach(slide => observer.observe(slide));
/* Navigation: scroll/swipe on touch, arrow keys on keyboard. The visual
   Next button is hidden. navIndex advances immediately on each key press
   so consecutive presses queue correctly instead of waiting for the
   IntersectionObserver to catch up mid-scroll. */
let navIndex = 0;
let programmaticUntil = 0;
const slideHeight = () => document.querySelector('.slide').getBoundingClientRect().height;
const scrollToSlide = i => {
  navIndex = (i + slides.length) % slides.length;
  programmaticUntil = performance.now() + 1800;
  const target = document.querySelector(`#slide-${navIndex + 1}`);
  if (target) window.scrollTo({top: target.offsetTop, behavior:'smooth'});
};
const goNext = () => scrollToSlide(navIndex + 1);
const goPrev = () => scrollToSlide(navIndex - 1);
if (next) next.addEventListener('click', goNext);
document.addEventListener('keydown', event => {
  if (event.key === 'ArrowDown' || event.key === ' ' || event.key === 'PageDown') { event.preventDefault(); goNext(); }
  if (event.key === 'ArrowUp' || event.key === 'PageUp') { event.preventDefault(); goPrev(); }
});
/* Keep navIndex in sync when the user scrolls/swipes manually. */
let syncTimer;
window.addEventListener('scroll', () => {
  if (performance.now() < programmaticUntil) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    const y = document.documentElement.scrollTop || window.scrollY || 0;
    navIndex = Math.max(0, Math.min(slides.length - 1, Math.round(y / slideHeight())));
  }, 140);
}, {passive:true});
