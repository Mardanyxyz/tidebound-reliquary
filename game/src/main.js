// Tidebound Reliquary — a roguelike deckbuilder about diving a bathysphere
// chapel into a trench to ring the sunken bell. Core twist: PRESSURE.
// Pressure rises every turn and whenever you dive deeper; it powers your
// strongest cards (Crush Depth, Rivet Punch) but at 10+ the hull groans for
// damage each turn, so every fight is a vent-or-burst decision.
import { CARDS, STARTER_DECK, REWARD_POOL, RELICS } from './cards.js';
import { ENEMIES, ENCOUNTERS, ELITES, INTENT_LABEL } from './enemies.js';
import { creatureArt, bathysphere, backdrop } from './art.js';

const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed') || 7);
function rng() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const ri = n => Math.floor(rng() * n);
const pick = a => a[ri(a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const S = {
  screen: 'title', hp: 72, maxHp: 72, gold: 99, deck: [...STARTER_DECK], relics: [],
  depth: 0, row: -1, map: [], node: null, log: [], potions: ['Steam Tonic'],
  combat: null, reward: null, shop: null, message: '', lastPlayed: null, kills: 0,
};
const $ = s => document.querySelector(s);
const app = () => $('#app');
const hasRelic = id => S.relics.some(r => r.id === id);
function log(m) { S.log.unshift(m); S.log = S.log.slice(0, 5); }

// ---------- map: a descent chart, 12 rows, branching columns ----------
function buildMap() {
  const kinds = ['fight','fight','fight','event','fight','elite','rest','fight','shop','fight','elite','boss'];
  S.map = kinds.map((base, row) => {
    const cols = row === 11 ? 1 : 3;
    return Array.from({ length: cols }, (_, col) => ({
      row, col, kind: row === 11 ? 'boss' : (col === 1 ? base : pick(['fight','fight','event','rest','shop','elite'])),
      done: false,
    }));
  });
}
const NODE_ICON = { fight:'⚔', elite:'♱', rest:'✚', shop:'⚖', event:'?', boss:'♰' };
const NODE_NAME = { fight:'Trench Fight', elite:'Elite Wreck', rest:'Air Pocket', shop:'Salvage Market', event:'Strange Signal', boss:'The Bell Leviathan' };

// ---------- combat ----------
function startCombat(kind) {
  const list = kind === 'boss' ? ['leviathan'] : kind === 'elite' ? pick(ELITES) : pick(ENCOUNTERS);
  const scale = kind === 'boss' ? 1 : 1 + S.row * 0.05;
  S.combat = {
    kind, turn: 0, steam: 0, maxSteam: 3 + (hasRelic('gauge') ? 1 : 0),
    pressure: hasRelic('bell') ? 4 : 1, block: hasRelic('keelrelic') ? 8 : 0,
    draw: shuffle([...S.deck]), hand: [], discard: [], sunk: [], powers: [],
    foes: list.map(k => { const e = ENEMIES[k]; return { key:k, name:e.name, art:e.art, hp:Math.round(e.hp*scale), maxHp:Math.round(e.hp*scale), block:0, leak:0, str:0, moveIdx:ri(e.moves.length), intent:null }; }),
    selected: null, over: false,
  };
  S.screen = 'combat'; S.lastPlayed = null;
  log(kind === 'boss' ? 'The bell tolls below. Something vast turns toward you.' : `Contact at ${600 + S.row * 180}m — ${S.combat.foes.map(f => f.name).join(' & ')}.`);
  beginTurn();
}
function rollIntent(f) { const e = ENEMIES[f.key]; f.intent = e.moves[f.moveIdx % e.moves.length]; f.moveIdx++; }
function drawCards(n) {
  const c = S.combat;
  for (let i = 0; i < n; i++) {
    if (!c.draw.length) { c.draw = shuffle(c.discard); c.discard = []; }
    if (c.draw.length && c.hand.length < 10) c.hand.push(c.draw.pop());
  }
}
function beginTurn() {
  const c = S.combat; c.turn++;
  c.pressure = Math.min(14, c.pressure + 1 + (c.powers.includes('turbine') ? 1 : 0));
  c.steam = c.maxSteam + (c.powers.includes('turbine') ? 1 : 0);
  if (c.powers.includes('choir')) c.block += 4 * Math.floor(c.pressure / 5);
  if (c.pressure >= 10) { hurtPlayer(c.pressure - 8, 'The hull groans under pressure'); }
  c.foes.forEach(f => { f.block = 0; rollIntent(f); });
  drawCards(5); render();
}
function hurtPlayer(n, why) {
  const c = S.combat; const absorbed = Math.min(c.block, n); c.block -= absorbed;
  const through = n - absorbed; S.hp -= through;
  log(`${why}: ${through} damage${absorbed ? ` (${absorbed} blocked)` : ''}.`);
  if (S.hp <= 0) { S.hp = 0; S.screen = 'dead'; }
}
function hurtFoe(f, n) {
  const absorbed = Math.min(f.block, n); f.block -= absorbed; f.hp -= (n - absorbed);
  if (f.hp <= 0 && !f.dead) { f.dead = true; S.kills++; log(`${f.name} sinks into the dark.`); if (S.combat.powers.includes('saint')) S.hp = Math.min(S.maxHp, S.hp + 2); }
}
function alive() { return S.combat.foes.filter(f => !f.dead); }
function applyFx(fx, target) {
  const c = S.combat;
  for (const [verb, v] of fx) {
    if (verb === 'hit' && target) hurtFoe(target, v);
    else if (verb === 'hitHiP' && target && c.pressure >= 6) hurtFoe(target, v - 7);
    else if (verb === 'hitAll') alive().forEach(f => hurtFoe(f, v));
    else if (verb === 'crushAll') alive().forEach(f => hurtFoe(f, c.pressure * v));
    else if (verb === 'keel' && target) { hurtFoe(target, v); c.block += v; }
    else if (verb === 'block') c.block += v;
    else if (verb === 'vent') { c.pressure = Math.max(0, c.pressure - v); if (hasRelic('candle') && alive().length) hurtFoe(pick(alive()), 2); }
    else if (verb === 'raise') c.pressure = Math.min(14, c.pressure + v);
    else if (verb === 'steam') c.steam += v;
    else if (verb === 'draw') drawCards(v);
    else if (verb === 'heal') S.hp = Math.min(S.maxHp, S.hp + v);
    else if (verb === 'leak' && target) target.leak += v;
    else if (verb === 'leakAll') alive().forEach(f => f.leak += v);
    else if (verb === 'weaken') alive().forEach(f => f.str -= v);
    else if (verb === 'pull' && target) target.intent = ['shell', 10];
    else if (verb === 'power') c.powers.push(v);
    else if (verb === 'glasslung') { c.block += c.pressure; c.pressure = 0; }
    else if (verb === 'echo' && S.lastPlayed) applyFx(CARDS[S.lastPlayed].fx.filter(([x]) => x !== 'echo'), target || alive()[0]);
  }
}
function playCard(i, targetIdx) {
  const c = S.combat; if (!c || c.over) return;
  const id = c.hand[i], card = CARDS[id];
  if (card.cost > c.steam) { log('Not enough steam.'); render(); return; }
  const needsTarget = card.fx.some(([v]) => ['hit','leak','keel','pull'].includes(v));
  if (needsTarget && targetIdx === undefined) { c.selected = i; render(); return; }
  c.steam -= card.cost; c.hand.splice(i, 1); c.selected = null;
  const target = targetIdx !== undefined ? c.foes[targetIdx] : alive()[0];
  log(`Played ${card.name}.`);
  applyFx(card.fx, target);
  if (card.fx.some(([v]) => v === 'sink') || card.kind === 'power') c.sunk.push(id); else c.discard.push(id);
  if (id !== 'echo') S.lastPlayed = id;
  checkCombatEnd(); render();
}
function endTurn() {
  const c = S.combat; if (!c || c.over) return;
  c.discard.push(...c.hand); c.hand = []; c.selected = null;
  for (const f of alive()) {
    if (f.leak > 0) { const ticks = c.powers.includes('saint') ? 2 : 1; hurtFoe(f, f.leak * ticks); f.leak = Math.max(0, f.leak - 1); if (f.dead) continue; }
    const [move, base] = f.intent; const dmg = Math.max(0, base + f.str);
    if (['bite','claw','shock','harpoon','sting','ram','scream','drown','crush'].includes(move)) hurtPlayer(dmg, `${f.name} — ${INTENT_LABEL[move]}`);
    else if (move === 'double') { hurtPlayer(dmg, `${f.name} strikes`); hurtPlayer(dmg, `${f.name} strikes again`); }
    else if (move === 'shell' || move === 'curl') { f.block += base; log(`${f.name} armours up (+${base} block).`); }
    else if (move === 'patch') { f.hp = Math.min(f.maxHp, f.hp + 10); log(`${f.name} patches its hull (+10).`); }
    else if (move === 'flood') { c.pressure = Math.min(14, c.pressure + 3); log(`${f.name} floods the chamber — Pressure +3.`); }
    else if (move === 'toll') { c.pressure = Math.min(14, c.pressure + 2); f.str += 2; log('The bell tolls: Pressure +2, Leviathan +2 Strength.'); }
    else { f.str += 2; log(`${f.name} gathers strength (+2).`); }
    if (S.screen === 'dead') { render(); return; }
  }
  c.block = 0;
  if (!checkCombatEnd()) beginTurn(); else render();
}
function checkCombatEnd() {
  const c = S.combat;
  if (alive().length) return false;
  c.over = true;
  if (c.kind === 'boss') { S.screen = 'victory'; return true; }
  const gold = (c.kind === 'elite' ? 55 : 22) + ri(18) + (c.kind === 'elite' && hasRelic('net') ? 25 : 0);
  S.gold += gold; if (hasRelic('lung')) S.hp = Math.min(S.maxHp, S.hp + 6);
  S.reward = { gold, cards: shuffle([...REWARD_POOL]).slice(0, 3), relic: c.kind === 'elite' ? pick(RELICS.filter(r => !hasRelic(r.id))) : null };
  S.screen = 'reward'; log(`Salvaged ${gold} gold from the wreck.`);
  return true;
}

// ---------- nodes ----------
function enterNode(node) {
  S.node = node; S.row = node.row; node.done = true;
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') startCombat(node.kind);
  else if (node.kind === 'rest') { S.screen = 'rest'; render(); }
  else if (node.kind === 'shop') {
    S.shop = { cards: shuffle([...REWARD_POOL]).slice(0, 3).map(id => ({ id, price: 45 + ri(40) })), relic: pick(RELICS.filter(r => !hasRelic(r.id))), relicPrice: 130 };
    S.screen = 'shop'; render();
  } else { S.screen = 'event'; render(); }
}
function toMap() { S.screen = 'map'; S.combat = null; render(); }
function newRun() {
  Object.assign(S, { hp: 72, maxHp: 72, gold: 99, deck: [...STARTER_DECK], relics: [], row: -1, log: [], kills: 0, potions: ['Steam Tonic'] });
  buildMap(); S.screen = 'map'; log('The chain pays out. The bell is 2,400 metres down.'); render();
}

// ---------- rendering ----------
const esc = s => s.replace(/&/g, '&amp;');
function hud() {
  return `<header class="hud">
    <div class="brand">♱ TIDEBOUND <span>RELIQUARY</span></div>
    <div class="stat hp">♥ ${S.hp}/${S.maxHp}</div>
    <div class="stat gold">◉ ${S.gold} gold</div>
    <div class="stat">⚓ Deck ${S.deck.length}</div>
    <div class="stat">Depth ${S.row < 0 ? 0 : 600 + S.row * 180}m</div>
    <div class="relics">${S.relics.map(r => `<span class="relic" title="${esc(r.name)}: ${esc(r.text)}">✦ ${esc(r.name)}</span>`).join('') || '<span class="relic dim">no relics yet</span>'}</div>
    <button class="mini" onclick="TB.deckView()">View Deck</button>
  </header>`;
}
function cardHtml(id, i, playable) {
  const c = CARDS[id];
  return `<button class="card ${c.kind} ${playable ? '' : 'unplayable'} ${S.combat && S.combat.selected === i ? 'selected' : ''}" onclick="TB.play(${i})">
    <span class="cost">${c.cost}</span><span class="cicon">${c.icon}</span>
    <span class="cname">${c.name}</span><span class="ckind">${c.kind}</span>
    <span class="ctext">${c.text}</span></button>`;
}
function foeHtml(f, i) {
  const pct = Math.max(0, Math.round(100 * f.hp / f.maxHp));
  const intent = f.intent ? `${INTENT_LABEL[f.intent[0]]}${f.intent[1] ? ' ' + Math.max(0, f.intent[1] + f.str) : ''}` : '';
  return `<div class="foe ${f.dead ? 'dead' : ''}" onclick="TB.target(${i})">
    <div class="intent">${f.dead ? '☠ sunk' : intent}</div>
    <div class="foeart">${creatureArt(f.art)}</div>
    <div class="foename">${f.name}</div>
    <div class="hpbar"><i style="width:${pct}%"></i><b>${Math.max(0, f.hp)}/${f.maxHp}</b></div>
    <div class="foestats">${f.block ? `▦ ${f.block} ` : ''}${f.leak ? `≈ Leak ${f.leak} ` : ''}${f.str ? `⚔ ${f.str > 0 ? '+' : ''}${f.str}` : ''}</div>
  </div>`;
}
function render() {
  const depth = Math.max(0, S.row);
  let body = '';
  if (S.screen === 'title') {
    body = `<section class="title">
      <div class="titleart">${bathysphere()}</div>
      <div class="titletext"><h1>TIDEBOUND<br><span>RELIQUARY</span></h1>
      <p class="tag">Pilot the bathysphere chapel down the trench. Build your deck from salvage,
      ride the <b>Pressure</b> gauge — it powers your strongest cards and crushes your hull —
      and ring the sunken bell before the Leviathan rings you.</p>
      <div class="titlefeats"><span>⚙ 20 cards</span><span>♱ 8 trench foes</span><span>⚓ 12-room descent</span><span>✦ relics &amp; salvage</span></div>
      <button class="big" onclick="TB.newRun()">⬇ Begin the Descent</button>
      <p class="hint">Mouse: click a card, then a foe. Keys 1–9 play cards, Space ends turn. Seed via ?seed=</p></div></section>`;
  } else if (S.screen === 'map') {
    const rows = [...S.map].reverse().map(row => `<div class="maprow">${row.map(n => {
      const reachable = n.row === S.row + 1;
      return `<button class="node ${n.kind} ${n.done ? 'done' : ''} ${reachable ? 'reach' : ''}" ${reachable ? `onclick="TB.node(${n.row},${n.col})"` : 'disabled'}>
        <span class="nicon">${NODE_ICON[n.kind]}</span><span>${NODE_NAME[n.kind]}</span><small>${600 + n.row * 180}m</small></button>`;
    }).join('<span class="maplink">┄</span>')}</div>`).join('');
    body = `${hud()}<section class="mapwrap"><h2>Descent Chart — choose your next room</h2><div class="map">${rows}</div>
      <aside class="log">${S.log.map(l => `<p>${esc(l)}</p>`).join('')}</aside></section>`;
  } else if (S.screen === 'combat') {
    const c = S.combat;
    const pips = Array.from({ length: c.maxSteam + 1 }, (_, i) => `<i class="${i < c.steam ? 'on' : ''}"></i>`).join('');
    body = `${hud()}<section class="battle">
      <div class="hero"><div class="heroart">${bathysphere()}</div>
        <div class="heroname">Bathysphere Chapel</div>
        <div class="hpbar hero-hp"><i style="width:${Math.round(100 * S.hp / S.maxHp)}%"></i><b>♥ ${S.hp}/${S.maxHp}</b></div>
        <div class="herostats">${c.block ? `▦ Block ${c.block} · ` : ''}${c.powers.length ? 'Powers: ' + c.powers.join(', ') : 'No powers yet'}</div>
        <div class="pressure"><label>PRESSURE ${c.pressure}/14 ${c.pressure >= 10 ? '⚠ HULL GROANING' : ''}</label>
          <div class="pbar"><i style="width:${Math.round(100 * c.pressure / 14)}%" class="${c.pressure >= 10 ? 'danger' : ''}"></i><em style="left:${Math.round(100 * 10 / 14)}%"></em></div>
          <small>Rises each turn · powers Crush &amp; Rivet · vent before 10</small></div>
      </div>
      <div class="foes">${c.foes.map(foeHtml).join('')}</div>
      <aside class="log battlelog">${S.log.map(l => `<p>${esc(l)}</p>`).join('')}</aside>
    </section>
    <section class="handbar">
      <div class="energy"><label>STEAM</label><div class="pips">${pips}</div><b>${c.steam}/${c.maxSteam}</b>
        <small>Draw ${c.draw.length} · Discard ${c.discard.length} · Sunk ${c.sunk.length}</small></div>
      <div class="hand">${c.hand.map((id, i) => cardHtml(id, i, CARDS[id].cost <= c.steam)).join('') || '<p class="empty">Hand empty — end the turn.</p>'}</div>
      <div class="turnbox"><div class="turn">Turn ${c.turn}</div>
        ${c.selected !== null ? '<p class="pick">Choose a foe →</p>' : ''}
        <button class="big end" onclick="TB.endTurn()">End Turn ▸</button></div>
    </section>`;
  } else if (S.screen === 'reward') {
    const r = S.reward;
    body = `${hud()}<section class="panel"><h2>⚓ Salvage Recovered — +${r.gold} gold</h2>
      ${r.relic ? `<p class="relicwin">✦ Relic claimed: <b>${esc(r.relic.name)}</b> — ${esc(r.relic.text)}</p>` : ''}
      <p>Add one card to your deck, or skip:</p>
      <div class="choices">${r.cards.map(id => `<div class="choice" onclick="TB.takeCard('${id}')">${cardHtml(id, -1, true)}</div>`).join('')}</div>
      <button class="big" onclick="TB.skipReward()">Skip — dive on</button></section>`;
  } else if (S.screen === 'rest') {
    body = `${hud()}<section class="panel"><h2>✚ Air Pocket</h2><p>Bubbles rise from a cracked vent. The crew breathes easy, briefly.</p>
      <div class="choices">
        <button class="option" onclick="TB.rest('heal')"><b>Rest</b><span>Heal 22 HP</span></button>
        <button class="option" onclick="TB.rest('upgrade')"><b>Overhaul</b><span>+6 Max HP and heal 6</span></button>
        <button class="option" onclick="TB.rest('thin')"><b>Jettison</b><span>Remove a Rivet Punch from your deck</span></button>
      </div></section>`;
  } else if (S.screen === 'shop') {
    const sh = S.shop;
    body = `${hud()}<section class="panel"><h2>⚖ Salvage Market</h2><p>A lantern-lit raft of wreck-goods. Gold: ◉ ${S.gold}</p>
      <div class="choices">${sh.cards.map((it, i) => `<div class="choice"><div onclick="TB.buy(${i})">${cardHtml(it.id, -1, S.gold >= it.price)}</div><b class="price">◉ ${it.price}</b></div>`).join('')}
      ${sh.relic ? `<button class="option" onclick="TB.buyRelic()"><b>✦ ${esc(sh.relic.name)}</b><span>${esc(sh.relic.text)}</span><b class="price">◉ ${sh.relicPrice}</b></button>` : ''}</div>
      <button class="big" onclick="TB.toMap()">Leave — dive on</button></section>`;
  } else if (S.screen === 'event') {
    body = `${hud()}<section class="panel"><h2>? Strange Signal</h2>
      <p>A brass phonograph on the trench floor plays a hymn backwards. The needle points at your hull.</p>
      <div class="choices">
        <button class="option" onclick="TB.event('listen')"><b>Listen</b><span>Gain a random card, take 6 damage</span></button>
        <button class="option" onclick="TB.event('smash')"><b>Smash it</b><span>Gain 40 gold</span></button>
        <button class="option" onclick="TB.event('leave')"><b>Sail on</b><span>Heal 8</span></button>
      </div></section>`;
  } else if (S.screen === 'victory') {
    body = `<section class="title"><div class="titleart">${bathysphere()}</div><div class="titletext">
      <h1>THE BELL<br><span>RINGS</span></h1><p class="tag">The Leviathan sinks past the chapel window, and somewhere above,
      every harbour bell answers. You surfaced with ${S.hp} HP, ${S.gold} gold, ${S.kills} foes sunk and a deck of ${S.deck.length}.</p>
      <button class="big" onclick="TB.newRun()">⬇ Dive Again</button></div></section>`;
  } else if (S.screen === 'dead') {
    body = `<section class="title"><div class="titleart dim">${bathysphere()}</div><div class="titletext">
      <h1>THE HULL<br><span>GIVES</span></h1><p class="tag">At ${600 + Math.max(0, S.row) * 180} metres the rivets sing, then stop.
      The Reliquary keeps another chapel. Foes sunk: ${S.kills}.</p>
      <button class="big" onclick="TB.newRun()">⬇ Dive Again</button></div></section>`;
  } else if (S.screen === 'deck') {
    const counts = {}; S.deck.forEach(id => counts[id] = (counts[id] || 0) + 1);
    body = `${hud()}<section class="panel"><h2>⚓ Your Deck (${S.deck.length})</h2>
      <div class="deckgrid">${Object.entries(counts).map(([id, n]) => `<div class="choice">${cardHtml(id, -1, true)}<b class="price">×${n}</b></div>`).join('')}</div>
      <button class="big" onclick="TB.back()">Back</button></section>`;
  }
  app().innerHTML = backdrop(depth) + body;
}

let prevScreen = 'title';
window.TB = {
  newRun, toMap, endTurn,
  node: (r, col) => enterNode(S.map[r][col]),
  play: i => playCard(i),
  target: i => { const c = S.combat; if (c && c.selected !== null && !c.foes[i].dead) playCard(c.selected, i); },
  takeCard: id => { S.deck.push(id); if (S.reward.relic) S.relics.push(S.reward.relic); log(`Added ${CARDS[id].name} to the deck.`); toMap(); },
  skipReward: () => { if (S.reward.relic) S.relics.push(S.reward.relic); toMap(); },
  rest: what => {
    if (what === 'heal') S.hp = Math.min(S.maxHp, S.hp + 22);
    if (what === 'upgrade') { S.maxHp += 6; S.hp += 6; }
    if (what === 'thin') { const i = S.deck.indexOf('rivet'); if (i >= 0) S.deck.splice(i, 1); }
    toMap();
  },
  buy: i => { const it = S.shop.cards[i]; if (S.gold >= it.price) { S.gold -= it.price; S.deck.push(it.id); S.shop.cards.splice(i, 1); } render(); },
  buyRelic: () => { if (S.shop.relic && S.gold >= S.shop.relicPrice) { S.gold -= S.shop.relicPrice; S.relics.push(S.shop.relic); S.shop.relic = null; } render(); },
  event: what => {
    if (what === 'listen') { S.deck.push(pick(REWARD_POOL)); S.hp = Math.max(1, S.hp - 6); }
    if (what === 'smash') S.gold += 40;
    if (what === 'leave') S.hp = Math.min(S.maxHp, S.hp + 8);
    toMap();
  },
  deckView: () => { prevScreen = S.screen; S.screen = 'deck'; render(); },
  back: () => { S.screen = prevScreen === 'deck' ? 'map' : prevScreen; render(); },
};
document.addEventListener('keydown', e => {
  if (S.screen !== 'combat') return;
  if (e.code === 'Space') { e.preventDefault(); endTurn(); }
  const n = Number(e.key); if (n >= 1 && n <= 9 && S.combat.hand[n - 1]) playCard(n - 1);
});

// Screenshot staging: ?shot=title|battle|map|boss renders a rich fixed scene.
const shot = params.get('shot');
if (shot === 'battle' || shot === 'boss') {
  newRun(); S.row = shot === 'boss' ? 11 : 5; S.relics = [RELICS[0], RELICS[5]]; S.gold = 164;
  S.deck.push('crush', 'choir', 'torpedo');
  startCombat(shot === 'boss' ? 'boss' : 'elite');
  S.combat.hand = ['crush', 'rivet', 'vent', 'choir', 'torpedo'];
  S.combat.pressure = 8; S.combat.block = 11; S.hp = 58;
  log('Pressure climbing — Crush Depth is loaded.'); render();
} else if (shot === 'map') {
  newRun(); S.row = 4; S.map.forEach(r => r.forEach(n => n.done = n.row < 4));
  S.relics = [RELICS[1]]; render();
} else render();
