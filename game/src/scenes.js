// Painted SVG scenes: every background is drawn from code, no external assets.
const stars = (n, seed = 7) => Array.from({ length: n }, (_, i) => {
  const x = (i * 173 + seed * 41) % 1280, y = (i * 97 + seed * 29) % 300, r = 1 + (i % 3);
  return `<circle class="twinkle" style="animation-delay:${(i % 9) * .3}s" cx="${x}" cy="${y}" r="${r}" fill="#fff3c4"/>`;
}).join('');
const lamp = (x, y, s = 1) => `<g class="lantern" transform="translate(${x} ${y}) scale(${s})">
  <line x1="0" y1="-70" x2="0" y2="-18" stroke="#2a1c12" stroke-width="5"/>
  <circle r="34" fill="#ffca6a" opacity=".28"/><rect x="-15" y="-20" width="30" height="42" rx="9" fill="#3b2415"/>
  <rect x="-9" y="-14" width="18" height="30" rx="6" fill="#ffd98a"/><path d="M-18-20 L0-34 L18-20Z" fill="#172b3a"/></g>`;
const house = (x, y, w, h, wall, roof) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${wall}"/>
  <path d="M${x - 12} ${y + 4} L${x + w / 2} ${y - h * .42} L${x + w + 12} ${y + 4}Z" fill="${roof}"/>
  ${[0, 1, 2].map(i => `<rect x="${x + 16 + i * (w - 40) / 2}" y="${y + 28 + (i % 2) * 34}" width="17" height="24" rx="8" fill="#ffd98a" opacity=".92"/>`).join('')}</g>`;
const water = (top, c1, c2) => `<rect y="${top}" width="1280" height="${720 - top}" fill="url(#sea)"/>
  ${Array.from({ length: 26 }, (_, i) => `<path class="wave" style="animation-delay:${i * .17}s" d="M${(i * 211) % 1250} ${top + 22 + (i * 37) % 150} q28-9 56 0" stroke="${i % 3 ? c1 : c2}" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>`).join('')}`;
const lighthouseFar = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path class="beam" d="M0 0 L-520 70 L-520 150Z" fill="#ffe9a8" opacity=".55"/>
  <path d="M-34 260 L-20 0 L24 0 L40 260Z" fill="#f3e5cf"/><path d="M-29 190 L36 190 L40 260 L-34 260Z" fill="#c94f43"/>
  <path d="M-24 92 L29 92 L32 145 L-27 145Z" fill="#c94f43"/><rect x="-24" y="-42" width="52" height="46" rx="8" fill="#20394d"/>
  <circle cx="2" cy="-19" r="17" fill="#ffe89a"/><path d="M-34-42 L2-72 L38-42Z" fill="#8f332e"/>
  <path d="M-90 292 Q0 238 96 292 L120 340 L-120 340Z" fill="#173044"/></g>`;

export function harborScene(state) {
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A painted harbour at dusk">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16294f"/><stop offset=".55" stop-color="#5b3a68"/><stop offset="1" stop-color="#e8835a"/></linearGradient>
  <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#315f78"/><stop offset="1" stop-color="#0a2c42"/></linearGradient>
  <radialGradient id="moon"><stop offset="0" stop-color="#fff8d6"/><stop offset="1" stop-color="#f2c879"/></radialGradient></defs>
  <rect width="1280" height="720" fill="url(#sky)"/>${stars(90, 3)}
  <circle cx="1085" cy="96" r="48" fill="url(#moon)"/><circle cx="1064" cy="82" r="42" fill="#26365e" opacity=".28"/>
  <path d="M0 330 Q240 260 470 322 T1280 300 V720 H0Z" fill="#213d55" opacity=".8"/>
  ${lighthouseFar(1058, 205, .82)}
  ${house(18, 300, 150, 190, '#5b3d5e', '#2b203e')}${house(150, 335, 118, 155, '#77506a', '#39264a')}${house(255, 365, 92, 125, '#8a5a52', '#472b3d')}
  ${water(468, '#9fd8e8', '#ffd98a')}
  <path d="M0 720 L150 535 L1130 535 L1280 720Z" fill="#4a3122"/>
  ${Array.from({ length: 12 }, (_, i) => `<path d="M${70 + i * 105} 720 L${190 + i * 82} 535" stroke="#2e1d13" stroke-width="7" opacity=".65"/>`).join('')}
  ${[0, 1, 2, 3].map(i => `<path d="M${20 + i * 30} ${575 + i * 42} H${1260 - i * 25}" stroke="#6b4630" stroke-width="8" opacity=".8"/>`).join('')}
  <g><path d="M330 520 L690 520 L625 610 L395 610Z" fill="#7a3f31"/><path d="M330 520 H690 L665 552 H355Z" fill="#a85f3f"/>
  <rect x="455" y="420" width="150" height="104" rx="14" fill="#f0d7ae"/><path d="M440 425 L530 365 L622 425Z" fill="#315b6e"/>
  <rect x="492" y="452" width="72" height="72" rx="10" fill="#5b3a28"/><circle cx="528" cy="440" r="24" fill="#ffd98a"/>
  <line x1="650" y1="520" x2="650" y2="350" stroke="#3a2718" stroke-width="9"/><path d="M650 355 L760 430 L650 430Z" fill="#f6e3bd" opacity=".94"/>
  <text x="512" y="502" text-anchor="middle" font-family="Georgia" font-size="25" fill="#ffe9bd">TIDEWING</text></g>
  <g><path d="M790 548 V350 M930 548 V350 M790 350 H930" stroke="#2e2118" stroke-width="15" stroke-linecap="round"/>
  <path d="M790 350 Q860 300 930 350" fill="none" stroke="#2e2118" stroke-width="13"/>
  <path d="M828 392 Q860 355 892 392 L902 455 Q860 480 818 455Z" fill="${state.flags.clapperFitted ? '#e8b34b' : '#9a7a45'}"/>
  <rect x="845" y="455" width="30" height="18" rx="8" fill="#5c4020"/>${state.flags.clapperFitted ? '<circle cx="860" cy="486" r="13" fill="#ffe08a"/>' : ''}
  <text x="860" y="330" text-anchor="middle" font-size="20" fill="#ffe9bd" font-family="Georgia">FERRY BELL</text></g>
  ${lamp(365, 405)}${lamp(990, 420, 1.1)}
  <g><rect x="96" y="500" width="92" height="74" rx="8" fill="#8a5a35"/><path d="M96 522 H188 M96 550 H188" stroke="#5d3a20" stroke-width="6"/>
  <rect x="118" y="448" width="76" height="58" rx="8" fill="#a86f42"/><circle cx="156" cy="472" r="17" fill="#f4c95d"/></g>
  ${state.flags.twineTaken ? '' : '<g><circle cx="250" cy="590" r="27" fill="none" stroke="#e8d6a8" stroke-width="9"/><circle cx="250" cy="590" r="13" fill="none" stroke="#c9ad72" stroke-width="7"/><path d="M272 606 Q315 630 355 612" stroke="#e8d6a8" stroke-width="6" fill="none"/></g>'}
  ${state.flags.hookTaken ? '' : '<g><path d="M1015 585 h76 l-10 62 h-56Z" fill="#315b6e"/><path d="M1053 545 v42 q0 24 24 18" stroke="#d9e6ea" stroke-width="8" fill="none" stroke-linecap="round"/></g>'}
  <g><rect x="1082" y="430" width="132" height="92" rx="10" fill="#f3dfba" transform="rotate(3 1169 476)"/>
  <text x="1148" y="462" text-anchor="middle" font-size="16" font-weight="bold" fill="#53331f">GULLS TRADE</text>
  <text x="1148" y="488" text-anchor="middle" font-size="17" fill="#53331f">SHINY THINGS</text>
  <text x="1148" y="511" text-anchor="middle" font-size="17" fill="#53331f">FOR BREAKFAST</text></g>
  ${state.flags.gullFed ? '' : `<g transform="translate(940 326) scale(.82)"><ellipse cx="0" cy="0" rx="42" ry="25" fill="#f7f3e8"/><circle cx="38" cy="-20" r="19" fill="#fff"/>
  <path d="M54-20 L82-12 L54-5Z" fill="#f0a13c"/><circle cx="43" cy="-24" r="3.5" fill="#17202a"/>
  <path d="M-8-8 Q-55-42 -82-8 Q-38 8 -8 8Z" fill="#cfd9dd"/><path d="M-4 22 v24 M16 22 v24" stroke="#e58b35" stroke-width="5"/>
  ${state.flags.clapperDropped ? '' : '<circle cx="70" cy="8" r="10" fill="#ffd166" stroke="#9a6a1f" stroke-width="3"/>'}</g>`}
  ${state.flags.clapperDropped && !state.flags.clapperTaken ? '<circle cx="965" cy="592" r="20" fill="#ffd166" stroke="#fff0b3" stroke-width="5"/>' : ''}
  <path d="M650 610 Q860 650 1280 600 V720 H650Z" fill="#102f45" opacity=".55"/>
  </svg>`;
}

export function marketScene(state) {
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A painted night market">
  <defs><linearGradient id="msky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2c55"/><stop offset=".65" stop-color="#6b4166"/><stop offset="1" stop-color="#d97957"/></linearGradient>
  <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#315f78"/><stop offset="1" stop-color="#0a2c42"/></linearGradient></defs>
  <rect width="1280" height="720" fill="url(#msky)"/>${stars(70, 11)}
  <g><rect x="545" y="88" width="150" height="390" fill="#6a4a63"/><path d="M525 95 L620 12 L715 95Z" fill="#2d2b4d"/>
  <circle cx="620" cy="180" r="58" fill="#f6dfae"/><circle cx="620" cy="180" r="48" fill="#fff3cf"/>
  <path d="M620 180 L620 140 M620 180 L652 196" stroke="#53331f" stroke-width="8" stroke-linecap="round"/>
  ${[0,1,2,3].map(i=>`<rect x="${580+(i%2)*52}" y="${270+Math.floor(i/2)*72}" width="30" height="42" rx="14" fill="#ffd98a"/>`).join('')}</g>
  ${house(30, 285, 190, 230, '#7a4a55', '#3c2a4d')}${house(1010, 285, 220, 230, '#5d5570', '#2e2b4d')}
  <path d="M0 720 L180 505 H1100 L1280 720Z" fill="#5c4038"/>
  ${Array.from({length:9},(_,i)=>`<ellipse cx="${150+i*125}" cy="${585+(i%3)*38}" rx="58" ry="17" fill="#77544a" opacity=".8"/>`).join('')}
  ${[0,1,2].map(r=>`<path d="M0 ${120+r*58} Q640 ${210+r*58} 1280 ${105+r*58}" stroke="#2c2135" stroke-width="4" fill="none"/>${Array.from({length:13},(_,i)=>`<circle cx="${45+i*100}" cy="${142+r*58+Math.sin(i)*18}" r="9" fill="${['#ffd166','#ff8fa3','#8fe3d4'][i%3]}"/>`).join('')}`).join('')}
  <g><rect x="105" y="405" width="330" height="145" rx="14" fill="#8a4f3a"/>
  ${Array.from({length:7},(_,i)=>`<path d="M${88+i*52} 410 L${118+i*52} 338 L${150+i*52} 410Z" fill="${i%2?'#f3dfba':'#c94f43'}"/>`).join('')}
  <rect x="145" y="455" width="250" height="72" rx="12" fill="#f0d7ae"/>
  ${Array.from({length:6},(_,i)=>`<ellipse cx="${180+i*38}" cy="482" rx="17" ry="12" fill="#e9a44f"/><path d="M${168+i*38} 476 q12-10 24 0" stroke="#fff0c2" stroke-width="4" fill="none"/>`).join('')}
  <text x="270" y="442" text-anchor="middle" font-size="28" font-family="Georgia" fill="#ffe9bd">LINA'S BAKERY</text></g>
  <g><rect x="845" y="405" width="330" height="145" rx="14" fill="#315b6e"/>
  ${Array.from({length:7},(_,i)=>`<path d="M${828+i*52} 410 L${858+i*52} 338 L${890+i*52} 410Z" fill="${i%2?'#f3dfba':'#2f8f83'}"/>`).join('')}
  ${Array.from({length:8},(_,i)=>`<circle cx="${885+i*34}" cy="${478+(i%2)*28}" r="17" fill="${['#ff8fa3','#ffd166','#8fe3d4','#c39bff'][i%4]}"/>`).join('')}
  <text x="1010" y="442" text-anchor="middle" font-size="27" font-family="Georgia" fill="#ffe9bd">GLASS &amp; CLOCKS</text></g>
  <g><ellipse cx="640" cy="568" rx="150" ry="42" fill="#22384c"/><ellipse cx="640" cy="558" rx="128" ry="34" fill="#416b7d"/>
  ${Array.from({length:7},(_,i)=>`<line x1="${555+i*28}" y1="536" x2="${555+i*28}" y2="580" stroke="#172b3a" stroke-width="9"/>`).join('')}
  ${state.flags.tokenTaken?'':'<circle cx="640" cy="560" r="15" fill="#ffd166" stroke="#fff3b0" stroke-width="4"/><text x="640" y="567" text-anchor="middle" font-size="17" fill="#7a4d12">★</text>'}
  <text x="640" y="618" text-anchor="middle" font-size="19" fill="#ffe9bd">OLD FOUNTAIN DRAIN</text></g>
  <g><path d="M735 540 Q760 430 735 350" stroke="#4a3122" stroke-width="20" fill="none"/>
  <circle cx="735" cy="330" r="82" fill="#2f6b57"/><circle cx="680" cy="360" r="55" fill="#3b8266"/><circle cx="792" cy="362" r="55" fill="#275c4c"/>
  ${Array.from({length:12},(_,i)=>`<circle cx="${675+(i*47)%125}" cy="${285+(i*61)%105}" r="10" fill="#ffd166"/>`).join('')}</g>
  ${lamp(470,430,.9)}${lamp(820,430,.9)}
  <path d="M430 560 h90 l-14 58 h-62Z" fill="#7a4a55"/><text x="475" y="596" text-anchor="middle" fill="#ffe9bd" font-size="18">1 TOKEN</text>
  </svg>`;
}

export function lighthouseScene(state) {
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" role="img" aria-label="The lighthouse island before dawn">
  <defs><linearGradient id="lsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#24365e"/><stop offset=".58" stop-color="#8a5570"/><stop offset="1" stop-color="#f2a65a"/></linearGradient>
  <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d7186"/><stop offset="1" stop-color="#0d3049"/></linearGradient></defs>
  <rect width="1280" height="720" fill="url(#lsky)"/>${stars(45, 19)}
  <circle cx="1120" cy="455" r="62" fill="#ffcf87" opacity=".9"/>
  ${water(478, '#bfe9ef', '#ffd98a')}
  <path d="M0 720 L260 520 Q640 455 1020 520 L1280 720Z" fill="#33475a"/>
  <path d="M120 720 L360 545 Q640 500 920 545 L1160 720Z" fill="#46586a"/>
  ${Array.from({length:18},(_,i)=>`<path d="M${150+i*58} ${640+(i%4)*18} l34-18 l30 18Z" fill="#5a6d7d" opacity=".75"/>`).join('')}
  <g><path d="M520 560 L558 128 H722 L760 560Z" fill="#f3e5cf"/>
  <path d="M545 300 H735 L746 420 H534Z" fill="#c94f43"/><path d="M558 128 H722 L728 205 H552Z" fill="#c94f43"/>
  <rect x="540" y="62" width="200" height="76" rx="16" fill="#20394d"/><circle cx="640" cy="100" r="34" fill="#ffe89a"/>
  <path class="beam" transform="translate(640 100)" d="M0 0 L560-55 L560 70Z" fill="#ffe9a8" opacity=".48"/>
  <path d="M520 68 L640 8 L760 68Z" fill="#8f332e"/>
  <rect x="596" y="438" width="88" height="122" rx="42" fill="#4a2c1c"/><circle cx="662" cy="500" r="8" fill="#ffd166"/>
  <rect x="612" y="345" width="56" height="70" rx="26" fill="#ffd98a"/>
  <text x="640" y="255" text-anchor="middle" font-size="25" font-family="Georgia" fill="#53331f">DAWN LIGHT</text></g>
  ${house(855, 405, 210, 145, '#77506a', '#39264a')}
  <g><rect x="190" y="400" width="190" height="132" rx="14" fill="#f3dfba" transform="rotate(-3 285 466)"/>
  <text x="285" y="438" text-anchor="middle" font-size="22" font-weight="bold" fill="#53331f">LENS ORDER</text>
  <circle cx="232" cy="480" r="20" fill="#f4a950"/><circle cx="285" cy="480" r="20" fill="#2fbfb0"/><circle cx="338" cy="480" r="20" fill="#ff7d9c"/>
  <text x="285" y="520" text-anchor="middle" font-size="17" fill="#53331f">amber · teal · rose</text></g>
  <g>${['#f4a950','#2fbfb0','#ff7d9c'].map((c,i)=>`<g transform="translate(${455+i*78} 552)"><rect x="-30" y="-48" width="60" height="78" rx="14" fill="#20394d"/><circle r="20" cy="-10" fill="${c}" opacity="${state.lensStep>i?1:.42}"/><rect x="-18" y="18" width="36" height="10" rx="5" fill="#ffd98a"/></g>`).join('')}
  <text x="533" y="612" text-anchor="middle" font-size="19" fill="#ffe9bd">MIRROR SHUTTERS</text></g>
  ${state.flags.keyRevealed && !state.flags.keyTaken ? '<g transform="translate(640 540)"><circle r="24" fill="#ffd166" opacity=".35"/><text text-anchor="middle" font-size="42">🗝</text></g>' : ''}
  <g><ellipse cx="960" cy="610" rx="88" ry="24" fill="#d9c49a"/><path d="M960 610 L960 548 L1018 610Z" fill="#8a6a45"/>
  <text x="960" y="660" text-anchor="middle" font-size="19" fill="#ffe9bd">SUNDIAL</text></g>
  ${lamp(390,470)}${lamp(900,485,.9)}
  <path d="M70 610 Q240 560 410 610" stroke="#ffe2aa" stroke-width="5" fill="none" stroke-dasharray="3 14" stroke-linecap="round"/>
  </svg>`;
}

export function dawnScene(state) {
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Sunrise from the lighthouse gallery">
  <defs><linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb6d9"/><stop offset=".55" stop-color="#f7c98b"/><stop offset="1" stop-color="#ff9e7a"/></linearGradient>
  <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6db3c4"/><stop offset="1" stop-color="#27647e"/></linearGradient></defs>
  <rect width="1280" height="720" fill="url(#dsky)"/>
  <circle cx="640" cy="430" r="118" fill="#fff0b3"/><circle cx="640" cy="430" r="88" fill="#ffd166"/>
  ${Array.from({length:12},(_,i)=>`<path d="M640 430 L${640+Math.cos(i*Math.PI/6)*330} ${430+Math.sin(i*Math.PI/6)*330}" stroke="#fff3c4" stroke-width="10" opacity=".28"/>`).join('')}
  ${water(470, '#e8fbff', '#ffe6a3')}
  <path d="M0 520 Q260 455 430 515 T900 500 T1280 525 V720 H0Z" fill="#315b6e" opacity=".82"/>
  ${house(55, 430, 130, 105, '#77506a', '#39264a')}${house(1030, 430, 150, 105, '#5d5570', '#2e2b4d')}
  <g><rect x="470" y="150" width="340" height="330" rx="28" fill="#20394d"/>
  <circle cx="640" cy="315" r="128" fill="#ffe89a"/><circle cx="640" cy="315" r="96" fill="#fff6c9"/>
  ${[0,1,2,3].map(i=>`<circle cx="640" cy="315" r="${112-i*24}" fill="none" stroke="#e8a94f" stroke-width="8" opacity=".75"/>`).join('')}
  <path d="M430 155 L640 55 L850 155Z" fill="#8f332e"/>
  <rect x="585" y="455" width="110" height="58" rx="12" fill="#7a3f31"/><rect x="605" y="474" width="70" height="10" rx="5" fill="#2e1d13"/>
  <text x="640" y="545" text-anchor="middle" font-size="21" fill="#ffe9bd">DAWN POST SLOT</text></g>
  <path d="M0 720 L150 575 H1130 L1280 720Z" fill="#2e2118"/>
  ${Array.from({length:15},(_,i)=>`<rect x="${45+i*84}" y="548" width="12" height="105" rx="6" fill="#172b3a"/>`).join('')}
  <rect y="540" width="1280" height="14" fill="#172b3a"/>
  <g fill="#243b4d">${[0,1,2,3,4].map(i=>`<path d="M${150+i*210} ${150+(i%2)*45} q18-16 36 0 q18-16 36 0" stroke="#243b4d" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}</g>
  ${state.flags.letterDelivered ? '<g transform="translate(640 430) rotate(-8)"><rect x="-52" y="-32" width="104" height="64" rx="8" fill="#fff7e6"/><path d="M-52-32 L0 12 L52-32" fill="none" stroke="#c94f43" stroke-width="5"/><circle r="12" fill="#c94f43"/></g>' : ''}
  </svg>`;
}
export const scenePainters = { harbor: harborScene, market: marketScene, lighthouse: lighthouseScene, dawn: dawnScene };
