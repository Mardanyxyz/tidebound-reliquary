// Hand-authored SVG bodies for the trench fauna and the bathysphere chapel.
// No external assets: every shape below is drawn by this file.
const glow = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" opacity=".85"/><circle cx="${cx}" cy="${cy}" r="${r * 2.6}" fill="${c}" opacity=".14"/>`;
const eye = (cx, cy, r = 4) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffe9a8"/><circle cx="${cx}" cy="${cy}" r="${r * .45}" fill="#0b1c22"/>`;
const teeth = (x, y, n, w, h, flip = 1) => Array.from({ length: n }, (_, i) =>
  `<path d="M${x + i * w} ${y} l${w / 2} ${h * flip} l${w / 2} ${-h * flip} Z" fill="#e8f4ee"/>`).join('');

export function creatureArt(kind) {
  switch (kind) {
    case 'angler': return `<svg viewBox="0 0 220 150"><path d="M30 78 Q70 28 138 40 Q196 50 200 82 Q194 118 132 124 Q62 128 30 78Z" fill="#274b57"/><path d="M40 84 Q90 58 150 66 Q104 96 52 96Z" fill="#17333d"/><path d="M196 70 L218 52 L212 84 L220 108 L194 96Z" fill="#1d3f4a"/><path d="M96 42 Q110 8 146 6" stroke="#d9a441" stroke-width="4" fill="none"/>${glow(150, 8, 7, '#ffd76a')}${eye(66, 66, 6)}${teeth(34, 88, 7, 11, 13)}<path d="M120 118 q14 16 34 10 q-12 14-34-2Z" fill="#1d3f4a"/><circle cx="104" cy="86" r="3" fill="#7fd4c1"/><circle cx="128" cy="96" r="2.4" fill="#7fd4c1"/><circle cx="88" cy="100" r="2" fill="#7fd4c1"/></svg>`;
    case 'crab': return `<svg viewBox="0 0 220 150"><ellipse cx="110" cy="88" rx="62" ry="40" fill="#7a3b2e"/><path d="M52 78 Q110 40 168 78 Q110 62 52 78Z" fill="#96503c"/><path d="M60 92 h100 M66 108 h88" stroke="#5c2a20" stroke-width="4"/>${eye(92, 58, 5)}${eye(128, 58, 5)}<path d="M92 62 v-16 M128 62 v-16" stroke="#5c2a20" stroke-width="5"/><path d="M48 84 Q14 70 10 40 Q34 34 44 56 Q58 44 62 66Z" fill="#96503c"/><path d="M172 84 Q206 70 210 40 Q186 34 176 56 Q162 44 158 66Z" fill="#96503c"/><path d="M62 122 l-22 18 M88 128 l-12 18 M132 128 l12 18 M158 122 l22 18" stroke="#5c2a20" stroke-width="7" stroke-linecap="round"/><circle cx="110" cy="86" r="9" fill="#d9a441"/><path d="M110 79 v14 M103 86 h14" stroke="#7a5410" stroke-width="3"/></svg>`;
    case 'eel': return `<svg viewBox="0 0 220 150"><path d="M14 108 Q60 40 108 74 Q150 104 196 44" stroke="#2e6f6a" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M14 108 Q60 40 108 74 Q150 104 196 44" stroke="#3f938a" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="196" cy="44" r="19" fill="#2e6f6a"/>${eye(202, 38, 5)}${teeth(182, 56, 4, 8, 9)}${[40, 76, 112, 148].map((x, i) => glow(x, 96 - i * 13, 3.4, '#8ff0d8')).join('')}<path d="M30 122 q-16 8-24-4 q16-2 24 4Z" fill="#24554f"/></svg>`;
    case 'diver': return `<svg viewBox="0 0 220 150"><circle cx="110" cy="46" r="30" fill="#b08a3e"/><circle cx="110" cy="46" r="30" fill="none" stroke="#7a5c22" stroke-width="5"/><circle cx="110" cy="48" r="17" fill="#10262e"/>${glow(104, 44, 3, '#9fe8d8')}${glow(118, 44, 3, '#9fe8d8')}<path d="M84 74 h52 l8 52 h-68Z" fill="#4a5d54"/><path d="M84 92 h54 M82 108 h58" stroke="#31423a" stroke-width="6"/><rect x="100" y="82" width="20" height="26" rx="3" fill="#d9a441"/><path d="M84 80 L46 108 M138 80 L178 62" stroke="#4a5d54" stroke-width="13" stroke-linecap="round"/><path d="M178 62 l30-14 M196 40 l14 10-18 4Z" fill="#c8d6d2"/><path d="M92 126 l-8 20 M128 126 l10 20" stroke="#31423a" stroke-width="12" stroke-linecap="round"/><path d="M110 16 q6-12 20-10" stroke="#7a5c22" stroke-width="5" fill="none"/></svg>`;
    case 'jelly': return `<svg viewBox="0 0 220 150"><path d="M46 78 Q48 22 110 18 Q172 22 174 78 Q142 62 110 78 Q78 62 46 78Z" fill="#7a5fa8" opacity=".92"/><path d="M62 74 Q66 36 110 32 Q154 36 158 74 Q132 60 110 72 Q88 60 62 74Z" fill="#9a7fc4" opacity=".8"/>${glow(110, 52, 8, '#ffd76a')}<path d="M110 34 v22 M96 40 q14 8 28 0" stroke="#ffe9a8" stroke-width="3" fill="none"/>${[58, 82, 110, 138, 162].map(x => `<path d="M${x} 76 q-8 26 2 44 q8 16-2 26" stroke="#8a6fb8" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}${eye(94, 58, 4)}${eye(126, 58, 4)}</svg>`;
    case 'isopod': return `<svg viewBox="0 0 220 150"><ellipse cx="110" cy="84" rx="84" ry="46" fill="#5d6b73"/><path d="M34 66 Q110 30 186 66 M30 86 Q110 54 190 86 M38 106 Q110 78 182 106" stroke="#414d54" stroke-width="7" fill="none"/><path d="M70 44 v80 M110 38 v92 M150 44 v80" stroke="#4b585f" stroke-width="5"/>${eye(52, 74, 5)}${eye(52, 94, 4)}<path d="M28 84 q-14 4-18-8 M28 96 q-14 8-20 0" stroke="#414d54" stroke-width="5" fill="none"/><path d="M70 126 l-14 16 M110 130 v16 M150 126 l14 16" stroke="#414d54" stroke-width="7" stroke-linecap="round"/><circle cx="128" cy="66" r="4" fill="#7fd4c1"/><circle cx="92" cy="96" r="3" fill="#7fd4c1"/></svg>`;
    case 'siren': return `<svg viewBox="0 0 220 150"><path d="M110 128 Q92 96 104 66 L116 66 Q128 96 142 118 Q160 132 188 124 Q160 146 126 138 Q112 136 110 128Z" fill="#2e7f7a"/><path d="M104 70 Q84 44 92 22 Q110 6 128 22 Q136 44 116 70Z" fill="#c9a189"/><path d="M90 30 Q110 -6 134 26 Q142 58 128 74 Q136 34 110 30 Q86 34 94 76 Q80 56 90 30Z" fill="#173f3c"/>${eye(102, 42, 3.6)}${eye(120, 42, 3.6)}<ellipse cx="111" cy="56" rx="6" ry="8" fill="#5c2a20"/><path d="M98 72 L62 96 M122 72 L156 50" stroke="#c9a189" stroke-width="11" stroke-linecap="round"/>${glow(162, 46, 6, '#8ff0d8')}<path d="M104 92 h16 M102 106 h20" stroke="#d9a441" stroke-width="4"/></svg>`;
    case 'leviathan': return `<svg viewBox="0 0 260 170"><path d="M18 92 Q60 26 150 30 Q232 34 244 88 Q236 140 148 146 Q52 150 18 92Z" fill="#1d4250"/><path d="M30 100 Q110 66 210 78 Q150 122 56 118Z" fill="#0f2b36"/><path d="M240 76 L258 48 L254 92 L260 128 L236 108Z" fill="#173642"/><path d="M120 32 Q128 -2 168 2 L160 34Z" fill="#d9a441"/><path d="M132 8 h28 l-4 22 h-20Z" fill="#b08a3e"/><circle cx="146" cy="38" r="5" fill="#ffd76a"/>${eye(66, 72, 8)}${teeth(28, 104, 10, 13, 18)}${teeth(40, 122, 8, 13, 14, -1)}${[100, 140, 180].map(x => glow(x, 58, 3.6, '#8ff0d8')).join('')}<path d="M150 140 q20 20 46 12 q-16 18-46-2Z" fill="#173642"/></svg>`;
    default: return `<svg viewBox="0 0 220 150"><circle cx="110" cy="75" r="48" fill="#274b57"/>${eye(94, 68, 6)}${eye(126, 68, 6)}</svg>`;
  }
}

export function bathysphere() {
  return `<svg viewBox="0 0 200 190">
  <path d="M100 6 v26" stroke="#8a6a2a" stroke-width="6"/><circle cx="100" cy="10" r="8" fill="none" stroke="#d9a441" stroke-width="5"/>
  <circle cx="100" cy="96" r="66" fill="#8a5a2e"/><circle cx="100" cy="96" r="66" fill="none" stroke="#5c3a18" stroke-width="6"/>
  <path d="M38 72 Q100 44 162 72 M36 122 Q100 150 164 122" stroke="#6e451f" stroke-width="6" fill="none"/>
  <circle cx="100" cy="94" r="34" fill="#0d2b33"/><circle cx="100" cy="94" r="34" fill="none" stroke="#d9a441" stroke-width="7"/>
  ${[0, 60, 120, 180, 240, 300].map(a => { const r = a * Math.PI / 180; return `<circle cx="${100 + 40 * Math.cos(r)}" cy="${94 + 40 * Math.sin(r)}" r="4" fill="#d9a441"/>`; }).join('')}
  <circle cx="100" cy="90" r="13" fill="#c9a189"/><path d="M86 84 Q100 68 114 84 L112 76 Q100 66 88 76Z" fill="#31423a"/>
  ${eye(95, 90, 2.6)}${eye(106, 90, 2.6)}<path d="M94 102 q6 5 13 0" stroke="#5c2a20" stroke-width="3" fill="none"/>
  <path d="M40 130 q-26 10-30 34 M160 130 q26 10 30 34" stroke="#6e451f" stroke-width="9" fill="none" stroke-linecap="round"/>
  <path d="M66 156 h68 l8 18 h-84Z" fill="#5c3a18"/>${glow(52, 52, 5, '#ffd76a')}${glow(150, 48, 4, '#8ff0d8')}
  <path d="M100 30 l0-14 M84 36 l-8-12 M116 36 l8-12" stroke="#d9a441" stroke-width="4"/></svg>`;
}

export function backdrop(depth) {
  const rocks = Array.from({ length: 9 }, (_, i) => {
    const x = i * 160 - 40, h = 60 + ((i * 53 + depth * 7) % 90);
    return `<path d="M${x} 480 L${x + 60} ${480 - h} L${x + 130} 480Z" fill="#0a2029" opacity=".8"/>`;
  }).join('');
  const motes = Array.from({ length: 46 }, (_, i) => {
    const x = (i * 173) % 1280, y = (i * 97) % 430, r = 1 + (i % 3);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#bfe8dc" opacity="${.12 + (i % 5) * .07}"/>`;
  }).join('');
  const rays = [180, 520, 900].map(x => `<path d="M${x} 0 L${x + 90} 0 L${x + 210} 480 L${x - 40} 480Z" fill="#9fe8d8" opacity=".045"/>`).join('');
  return `<svg class="backdrop" viewBox="0 0 1280 480" preserveAspectRatio="none">${rays}${motes}${rocks}
  <path d="M0 452 Q320 428 640 448 T1280 444 V480 H0Z" fill="#07161d"/></svg>`;
}
