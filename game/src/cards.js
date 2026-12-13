// Card pool for Tidebound Reliquary. Every card is a piece of diving gear,
// a prayer to the drowned bell, or a trick of ballast and pressure.
// Fields: cost (steam), kind, text, and an `fx` verb list the engine reads.
export const CARDS = {
  rivet:      { name:'Rivet Punch', cost:1, kind:'attack', icon:'⚙', text:'Deal 7. If Pressure ≥ 6, deal 11 instead.', fx:[['hit',7],['hitHiP',11]] },
  harpoon:    { name:'Bell Harpoon', cost:2, kind:'attack', icon:'🪝', text:'Deal 14. Apply 2 Leak.', fx:[['hit',14],['leak',2]] },
  vent:       { name:'Vent Steam', cost:0, kind:'skill', icon:'♨', text:'Gain 6 Block. Vent 3 Pressure.', fx:[['block',6],['vent',3]] },
  bulkhead:   { name:'Bulkhead', cost:1, kind:'skill', icon:'▦', text:'Gain 11 Block.', fx:[['block',11]] },
  ballast:    { name:'Drop Ballast', cost:1, kind:'skill', icon:'⬇', text:'Gain 2 Steam. Sink this card (exhaust).', fx:[['steam',2],['sink']] },
  sonar:      { name:'Sonar Ping', cost:0, kind:'skill', icon:'◎', text:'Draw 2. Enemies lose 2 Strength this turn.', fx:[['draw',2],['weaken',2]] },
  choir:      { name:'Drowned Choir', cost:2, kind:'power', icon:'♫', text:'Power: at turn start, gain 4 Block per 5 Pressure.', fx:[['power','choir']] },
  crush:      { name:'Crush Depth', cost:2, kind:'attack', icon:'✦', text:'Deal damage equal to Pressure × 2 to ALL.', fx:[['crushAll',2]] },
  lantern:    { name:'Angler Lantern', cost:1, kind:'skill', icon:'✧', text:'Apply 3 Leak to ALL. Draw 1.', fx:[['leakAll',3],['draw',1]] },
  patch:      { name:'Hull Patch', cost:1, kind:'skill', icon:'✚', text:'Heal 5. Gain 5 Block.', fx:[['heal',5],['block',5]] },
  turbine:    { name:'Turbine Heart', cost:2, kind:'power', icon:'❋', text:'Power: +1 Steam each turn. +1 Pressure each turn.', fx:[['power','turbine']] },
  torpedo:    { name:'Chapel Torpedo', cost:3, kind:'attack', icon:'➤', text:'Deal 26. Vent 4 Pressure.', fx:[['hit',26],['vent',4]] },
  keel:       { name:'Iron Keel', cost:1, kind:'attack', icon:'⚓', text:'Deal 5. Gain Block equal to damage dealt.', fx:[['keel',5]] },
  brine:      { name:'Brine Baptism', cost:1, kind:'skill', icon:'≈', text:'Gain 8 Block. Raise Pressure by 3.', fx:[['block',8],['raise',3]] },
  echo:       { name:'Echo Chamber', cost:1, kind:'skill', icon:'◉', text:'Copy the last card you played this combat.', fx:[['echo']] },
  reliquary:  { name:'Open the Reliquary', cost:2, kind:'skill', icon:'♱', text:'Draw 3. Gain 1 Steam. Raise Pressure by 2.', fx:[['draw',3],['steam',1],['raise',2]] },
  anchorfall: { name:'Anchorfall', cost:2, kind:'attack', icon:'⚓', text:'Deal 9 to ALL. They gain 1 Leak.', fx:[['hitAll',9],['leakAll',1]] },
  glasslung:  { name:'Glass Lung', cost:0, kind:'skill', icon:'○', text:'Vent ALL Pressure. Gain Block = Pressure vented.', fx:[['glasslung']] },
  saint:      { name:'Saint of Wrecks', cost:3, kind:'power', icon:'♰', text:'Power: Leak ticks twice. Heal 2 when an enemy sinks.', fx:[['power','saint']] },
  grapple:    { name:'Grapple Winch', cost:1, kind:'attack', icon:'⌁', text:'Deal 6. Pull: enemy intent becomes Block.', fx:[['hit',6],['pull']] },
};
export const STARTER_DECK = ['rivet','rivet','rivet','rivet','bulkhead','bulkhead','bulkhead','vent','vent','harpoon','ballast','sonar'];
export const REWARD_POOL = Object.keys(CARDS).filter(k => !['rivet','bulkhead'].includes(k));
export const RELICS = [
  { id:'bell', name:'Sunken Bell', text:'Start each combat with 4 Pressure.' },
  { id:'gauge', name:'Brass Gauge', text:'Max Steam +1.' },
  { id:'candle', name:'Pressure Candle', text:'Vent effects also deal 2 to a random enemy.' },
  { id:'net', name:'Salvage Net', text:'Gain 25 extra gold after elites.' },
  { id:'lung', name:'Second Lung', text:'Heal 6 after each combat.' },
  { id:'keelrelic', name:'Saint’s Keel', text:'Start each combat with 8 Block.' },
];
