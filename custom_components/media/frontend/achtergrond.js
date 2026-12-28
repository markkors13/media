// Achtergrond van het paneel Media: De woonkamer met tv en soundbar; donker als filmavond.
// Een getekende afbeelding (SVG) achter de kop en de tabbladen, die onderaan
// overloopt in de achtergrondkleur. Schuift mee met de inhoud.

const VOORVOEGSEL = "me";
// Vanaf deze x staat het onderwerp; op een smal scherm is alleen dat deel te zien.
const FOCUS = 555;
const LICHT = {base:'#f1ebe6',sky:['#d9c9be','#e6dad1','#efe6df']};
const DONKER = {base:'#15121a',sky:['#1a1524','#2a1f38','#33263f']};

// De tekening is 1180 breed; de grond (y = 300) komt vlak boven de eerste kaart.
const BREEDTE = 1180;
const GROND = 300;
// Hoogte van de tekening die onder de tabbladen zichtbaar blijft.
const ZICHTBAAR = 240;

// -- tekenhulpjes -----------------------------------------------------------

const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const seed=(i,m)=>((i*7919+i*i*131)%m);
const stars=(n,c)=>rep(n,i=>`<circle cx="${6+seed(i+3,1168)}" cy="${seed(i+11,190)}" r="${i%5?1:1.8}" fill="${c}" opacity="${.35+(i%4)*.18}"></circle>`);
const grad=(id,a,b,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"></stop>${c?`<stop offset=".6" stop-color="${b}"></stop>`:''}<stop offset="1" stop-color="${c||b}"></stop></linearGradient>`;
const R=(x,y,w,h,f,r=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}></rect>`;
const P=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}></path>`;
const L=(d,s,w=2,e='')=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}></path>`;
const C=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}></circle>`;
const E=(x,y,a,b,f,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}></ellipse>`;

// -- tekening (d: donker) ---------------------------------------------------

function teken(d) {return (d?E(780,150,360,150,'#d9508a','opacity=".22"')+E(700,150,250,120,'#5b7cff','opacity=".25"'):'')
 +R(100,40,150,170,d?'#0f1526':'#bfe0ef',3)+(d?stars(0)+C(205,82,12,'#f1ead2'):P('M100 210V170C140 150 200 180 250 160V210Z','#9cc68c'))+R(172,40,5,170,d?'#3f334d':'#fff')+R(92,32,166,8,d?'#3f334d':'#fff',2)+P('M78 32H112C108 110 116 170 98 230H78ZM238 32H272V230H252C234 170 242 110 238 32Z',d?'#6b3557':'#c98b76')
 +`<g transform="translate(117 35.7) scale(.85)">`+R(622,48,316,180,'#0b0b0e',7)+R(629,55,302,166,'url(#tv)',2)+`<defs><linearGradient id="tv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a7a"></stop><stop offset=".55" stop-color="#e0568a"></stop><stop offset="1" stop-color="#ffb35c"></stop></linearGradient></defs>`
 +C(780,158,34,'#ffe3a0')+P('M629 186L700 128L750 172L800 140L870 190L931 150V221H629Z','#3a1d55')+P('M629 206C720 186 840 214 931 196V221H629Z','#1e0f33')
 +'</g>'
 +R(676,238,208,13,d?'#2c2a33':'#3a383d',6)+rep(16,i=>C(692+i*12,244.5,1.6,'#8d8a96'))
 +R(560,252,440,34,d?'#4a342b':'#b98a63',4)+R(566,258,140,22,d?'#573e33':'#c99b74',2)+R(710,258,140,22,d?'#573e33':'#c99b74',2)+R(854,258,140,22,d?'#573e33':'#c99b74',2)+R(580,286,8,16,'#2f2621')+R(972,286,8,16,'#2f2621')
 +R(1066,120,5,178,d?'#8b7a94':'#5c514c')+P('M1036 128L1050 76H1087L1101 128Z','#ffd08a')+(d?E(1068,150,80,70,'#ffd08a','opacity=".18"'):'')+E(1068,299,30,6,d?'#8b7a94':'#5c514c')
 +P('M478 300C470 262 440 250 446 210C466 224 474 250 480 262C478 220 490 190 512 180C516 214 498 244 492 268C504 246 522 240 536 242C526 268 500 276 496 300Z',d?'#2f5a49':'#5f9360')+P('M462 288H512L506 312H468Z',d?'#a8685a':'#e9ded5')
 +P('M-10 300H1190V540H-10Z',d?'#241b2b':'#d3b79d')}

function svg(donker) {
  const { base, sky } = donker ? DONKER : LICHT;
  // Randen: een strookje van de buitenkant uitgerekt, voor brede schermen.
  const rand = (id, x, naar) =>
    `<clipPath id="${id}"><rect x="${x}" y="-600" width="2" height="1400"></rect></clipPath>
     <g transform="translate(${naar} 0) scale(600 1)"><g clip-path="url(#${id})"><use href="#scene"></use></g></g>`;
  return `<svg aria-hidden="true" preserveAspectRatio="none">
    <defs>${grad("lucht", ...sky)}<linearGradient id="weg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${base}" stop-opacity="0"></stop><stop offset="1" stop-color="${base}"></stop></linearGradient></defs>
    ${rand("links", 0, -1199)}${rand("rechts", BREEDTE - 2, BREEDTE - 1 - (BREEDTE - 2) * 600)}
    <mask id="midden" maskUnits="userSpaceOnUse" x="-1" y="-600" width="${BREEDTE + 2}" height="1400"><rect x="-0.5" y="-600" width="${BREEDTE + 1}" height="1400" fill="#fff"></rect></mask>
    <g mask="url(#midden)"><g id="scene">${R(-10, -600, 1200, 540, sky[0])}${R(-10, -61, 1200, 371, "url(#lucht)")}${teken(donker)}
      ${R(-10, GROND, 1200, 170, "url(#weg)")}${R(-10, 469, 1200, 331, base)}</g></g>
  </svg>`
    // Eigen voorvoegsel, zodat de id's niet botsen met die van het paneel.
    .replace(/id="/g, 'id="ag-').replace(/url\(#/g, "url(#ag-").replace(/href="#/g, 'href="#ag-');
}

const CSS = `
  :host { position: relative; background: var(--ag-basis); }
  .achtergrond { position: absolute; top: 0; left: 0; right: 0; bottom: 0; overflow: hidden; pointer-events: none; }
  .achtergrond svg { display: block; will-change: transform, opacity; }
  .kop, .tabs, .scroll { position: relative; }
  .kop { background: none; color: var(--primary-text-color); }
  .titel { font-weight: 500; }
  .tabs { background: none; border-bottom: none; }
  .tabs button, .kaart, .tegel { background: color-mix(in srgb, var(--${VOORVOEGSEL}-kaart) 94%, transparent); }
  main { padding-top: var(--ag-ruimte); }
  /* Staat op de tekening in plaats van op een kaart. */
  main > .tussenkop:first-child { color: var(--primary-text-color); }
`;

export class Achtergrond {
  // paneel: het paneel zelf, met kop, tabbladen en .scroll al in de shadow root.
  constructor(paneel) {
    this._paneel = paneel;
    const root = paneel.shadowRoot;
    this._scroll = root.querySelector(".scroll");
    const stijl = document.createElement("style");
    stijl.textContent = CSS;
    this._vak = document.createElement("div");
    this._vak.className = "achtergrond";
    root.querySelector(".kop").before(stijl, this._vak);
    this._scroll.addEventListener("scroll", () => this._schuif(), { passive: true });
    new ResizeObserver(() => this._maat()).observe(this._scroll);
  }

  zetDonker(donker) {
    if (donker === this._donker) return;
    this._donker = donker;
    this._paneel.style.setProperty("--ag-basis", (donker ? DONKER : LICHT).base);
    this._vak.innerHTML = svg(donker);
    this._svg = this._vak.firstElementChild;
    this._maat();
  }

  _maat() {
    const breedte = this._vak.clientWidth;
    const hoogte = this._vak.clientHeight;
    if (!this._svg || !breedte || !hoogte) return;
    // Telefoon: 540 van de 1180 in beeld. Heel breed: iets groter. Laag scherm
    // (telefoon liggend): kleiner, zodat de kaarten in beeld blijven.
    const schaal = Math.min(
      breedte < 540 ? breedte / 540 : Math.min(1.25, Math.max(1, breedte / 1400)),
      Math.max(0.4, hoogte / 750),
    );
    const beeld = breedte / schaal;
    const links = beeld >= BREEDTE
      ? (BREEDTE - beeld) / 2
      : FOCUS * Math.min(1, (BREEDTE - beeld) / (BREEDTE - 540));
    const ruimte = Math.round(ZICHTBAAR * schaal);
    this._ruimte = ruimte;
    const grond = this._scroll.offsetTop + ruimte - 4 * schaal;
    const totaal = grond + 170 * schaal;
    this._svg.setAttribute("width", breedte);
    this._svg.setAttribute("height", totaal);
    this._svg.setAttribute("viewBox", `${links} ${GROND - grond / schaal} ${beeld} ${totaal / schaal}`);
    this._paneel.style.setProperty("--ag-ruimte", `${ruimte}px`);
    this._schuif();
  }

  _schuif() {
    if (!this._svg) return;
    const y = Math.max(0, this._scroll.scrollTop);
    this._svg.style.transform = `translateY(${-y}px)`;
    // Vervaagt onderweg, zodat de titel en losse tekst leesbaar blijven.
    this._svg.style.opacity = Math.max(0, 1 - y / (0.6 * this._ruimte)).toFixed(3);
  }
}
