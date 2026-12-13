// Trench fauna of the Reliquary dive. Each foe telegraphs an intent;
// `moves` is its weighted pattern, `art` picks its hand-drawn SVG body.
export const ENEMIES = {
  lanternfish: { name:'Lanternfish', hp:34, art:'angler', moves:[['bite',8],['bite',8],['lure',0],['bite',11]] },
  hullcrab:    { name:'Hull Crab', hp:52, art:'crab', moves:[['claw',10],['shell',12],['claw',10],['double',6]] },
  choirEel:    { name:'Choir Eel', hp:40, art:'eel', moves:[['shock',7],['sing',0],['shock',9],['bite',12]] },
  drowned:     { name:'Drowned Diver', hp:46, art:'diver', moves:[['harpoon',12],['patch',0],['harpoon',9],['flood',0]] },
  jelly:       { name:'Cathedral Jelly', hp:38, art:'jelly', moves:[['sting',6],['sting',6],['bloom',0],['sting',13]] },
  isopod:      { name:'Giant Isopod', hp:64, art:'isopod', moves:[['ram',13],['curl',16],['ram',13],['double',7]] },
  siren:       { name:'Wreck Siren', hp:58, art:'siren', moves:[['scream',11],['sing',0],['scream',11],['drown',16]] },
  leviathan:   { name:'THE BELL LEVIATHAN', hp:150, art:'leviathan', moves:[['bite',16],['toll',0],['double',9],['crush',20],['toll',0],['bite',18]] },
};
export const ENCOUNTERS = [
  ['lanternfish'], ['lanternfish','jelly'], ['hullcrab'], ['choirEel','lanternfish'],
  ['drowned'], ['jelly','jelly'], ['isopod'], ['choirEel','hullcrab'],
];
export const ELITES = [['siren'], ['isopod','choirEel'], ['drowned','siren']];
export const INTENT_LABEL = {
  bite:'⚔ Attack', claw:'⚔ Attack', shock:'⚡ Shock', harpoon:'🪝 Harpoon', sting:'✦ Sting',
  ram:'⚔ Ram', scream:'♫ Scream', drown:'≈ Drown', crush:'✦ Crush', double:'⚔×2 Double',
  shell:'▦ Shell Up', curl:'▦ Curl', patch:'✚ Patch Hull', lure:'✧ Lure (+Str)',
  sing:'♫ Sing (+Str)', bloom:'✿ Bloom (+Str)', flood:'≈ Flood (+Pressure)', toll:'♱ Bell Toll',
};
