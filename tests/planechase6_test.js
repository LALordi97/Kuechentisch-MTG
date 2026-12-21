// KI verbessern (21.12.2026, Paket A): weitere Chaos-Wirkungen der Ebenen für die KI (planeBotFx) – Murasa, New Argive, Esper, Bowie Base One, The Hippodrome, Kharasha Foothills, North Pole Research Base, Stormcage, Eloren Wilds, Izzet Steam Maze, TARDIS Bay, Pools of Becoming, Fertile Lands of Saulvinia
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const OD = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_decks.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.ex = []; BOT.life = 20; S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.life = 20; BOT.turn = 5; BOT.later = []; TURN = {active:BOT_ID, n:30, starter:BOT_ID, phase:2}; botChanged(); commit()'); };
  const lands = (k, type = 'Basic Land — Island') => { for(let i = 0; i < k; i++){ w.__l = ev('newCard')({n:'Land' + i, type, o:'', img:null}); ev('BOT.bf.push(window.__l)'); } };
  const mine = (n, type, o, mc, cmc, pw, tg) => { w.__m = ev('newCard')({n, type, o, mc, cmc, pw, tg, img:null}); ev('S.bf.push(window.__m); commit()'); return w.__m; };
  const W = e => ev(`withBot("bot", () => ${e})`);
  const realHand = n => { w.__h = ev('newCard')({...OD[n], img:null}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  const castIt = c => { w.__c = c; const plan = W('castPlan(window.__c)'); w.__p = plan; if(!plan) return false; W('castFromHand(window.__c, window.__p)'); W('heurResolve(window.__c)'); return true; };
  const B = n => ev(`BOT.bf.find(c => c.n === ${JSON.stringify(n)})`);
  const PL = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_planes.json'), 'utf8')).map(([n, type, o]) => [n, {n, type, o}]));
  const chaos = n => { w.__p = ev('newCard')({...PL[n], img:null}); const t = PL[n].o.split('\n').map(l => l.trim().replace(/^[^—]{1,40} — /, '')).find(l => /^Whenever chaos ensues, |^When chaos ensues, /i.test(l)).replace(/^(?:When|Whenever) chaos ensues, /i, '').replace(/ ?\([^)]*\)/g, ''); return W(`planeBotFx(window.__p, ${JSON.stringify(t)})`); };
  const kr = (n, pw, tg, type = 'Creature — Bear', o = '') => { w.__k = ev('newCard')({n, type, o, mc:'{2}', cmc:2, pw, tg, img:null}); ev('BOT.bf.push(window.__k)'); return w.__k; };

  reset(); mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 5); mine('Elfe', 'Creature — Elf', '{T}: Add {G}.', '{G}', 1, 1, 1);
  const pcSet = names => { w.__d = names.map(n => ({n, o:PL[n].o, type:PL[n].type, phen:/^Phenomenon/.test(PL[n].type) || undefined})); ev('PC.quiet = true; S.pc = {on:true, deck:window.__d, cur:planeCard({n:"Pools of Becoming", o:"", type:"Plane — Test"}), rollKey:null, rolls:0, walks:0}'); };
  const PHEN = Object.keys(PL).find(n => /^Phenomenon/.test(PL[n].type));

  reset(); lands(2); chaos('Murasa'); check(ev('BOT.bf.filter(c => isCreature(c) && /Land/.test(c.type) && c.pw === 4).length') === 1 && W('manaUnits().length') === 2, `Murasa: ein Land wird 4/4-Kreatur und gibt weiter Mana (${W('manaUnits().length')})`);
  reset(); ev('BOT.library = [newCard({n:"L1", type:"Basic Land — Forest", o:"", img:null}), newCard({n:"L2", type:"Basic Land — Forest", o:"", img:null}), newCard({n:"Ring", type:"Artifact", o:"", img:null}), newCard({n:"L3", type:"Basic Land — Forest", o:"", img:null})]');
  chaos('New Argive'); check(ev('BOT.hand.map(c => c.n).join()') === 'Ring' && ev('BOT.library.length') === 3 && ev('BOT.library[0].n') === 'L3', 'New Argive: Artefakt auf die Hand, Rest unter die Bibliothek');
  reset(); w.__x = ev('newCard')({n:'Ritter', type:'Creature — Knight', o:'', mc:'{1}{W}', cmc:2, pw:2, tg:2, img:null}); ev('BOT.bf.push(window.__x)'); w.__y = ev('newCard')({n:'Wolf', type:'Creature — Wolf', o:'', mc:'{1}{G}', cmc:2, pw:2, tg:2, img:null}); ev('BOT.bf.push(window.__y)');
  chaos('Esper'); check(W('kwHas(window.__x, "lifelink") && kwHas(window.__x, "menace")') && !W('kwHas(window.__y, "lifelink")'), 'Esper: weisse Kreatur erhält Lebensverknüpfung, grüne nicht');
  reset(); w.__x = kr('Bär', 2, 2); chaos('Bowie Base One'); check(!W('kwHas(window.__x, "islandwalk")'), 'Bowie Base One: ohne meine Insel nichts');
  mine('Insel', 'Basic Land — Island', '', '', 0); chaos('Bowie Base One'); check(W('kwHas(window.__x, "islandwalk")'), 'Bowie Base One: Inselwandeln, wenn ich eine Insel habe');
  reset(); mine('Mauer', 'Creature — Wall', 'Defender', '{1}', 1, 0, 4); mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 5); chaos('The Hippodrome'); check(ev('S.gy.map(c => c.n).join()') === 'Mauer', 'The Hippodrome: zerstört meine Kreatur mit Stärke 0');
  reset(); for(let i = 0; i < 3; i++){ w.__t = kr('Saproling', 1, 1, 'Token Creature — Saproling'); ev('window.__t.tok = true; window.__t.cmc = 0'); } mine('Riese', 'Creature — Giant', 'Trample', '{2}{G}{G}', 4, 4, 3);
  chaos('Kharasha Foothills'); check(ev('S.gy.some(c => c.n === "Riese")') && ev('BOT.bf.filter(isCreature).length') === 0, `Kharasha Foothills: drei Token opfern für meinen Riesen (${ev('BOT.bf.length')})`);
  reset(); kr('Bär', 2, 2); mine('Elfe', 'Creature — Elf', '', '{G}', 1, 1, 1); chaos('Kharasha Foothills'); check(ev('S.gy.length') === 0 && ev('BOT.bf.length') === 1, 'Kharasha Foothills: opfert keine wertvolle Kreatur für eine Elfe');
  reset(); const r1 = mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 5); chaos('North Pole Research Base'); check(r1.tap && r1.stun === 1 && ev('BOT.bf.some(c => c.tok && /Alien/.test(c.type))'), 'North Pole Research Base: Alien-Token, mein Riese getappt mit Betäubungsmarke');
  reset(); const r2 = mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 5); chaos('Stormcage Containment Facility'); w.__r = r2; check(r2.detainBy === ev('BOT_ID') && ev('auraNoAttack(window.__r)') && !ev('attackEligible().includes(window.__r)'), 'Stormcage: Riese festgehalten, kann nicht angreifen');
  check(!ev('canBlock(window.__r, newCard({n:"X", type:"Creature — Bear", o:"", pw:2, tg:2, img:null}))'), 'Stormcage: festgehaltener Riese blockt nicht');
  reset(); pcSet(['Naar Isle', 'Prahv']); chaos('Eloren Wilds'); check(ev('S.pc.noCast') === ev('me.id'), 'Eloren Wilds: ich darf keine Zauber wirken');
  await ev('planeswalk()'); check(!ev('S.pc.noCast'), 'Eloren Wilds: nach dem Ebenenwechsel wieder erlaubt');
  reset(); w.__h = ev('newCard')({n:'Blitz', type:'Instant', o:'', mc:'{3}{R}', cmc:4, img:null}); ev('BOT.hand.push(window.__h)'); check(W('costOf(window.__h)') === '{3}{R}', 'Izzet Steam Maze: vorher volle Kosten');
  chaos('Izzet Steam Maze'); check(W('costOf(window.__h)') === '{R}', `Izzet Steam Maze: kostet {3} weniger (${W('costOf(window.__h)')})`);
  reset(); pcSet(['Naar Isle', 'Prahv']); mine('Ring', 'Artifact', '{T}: Add {C}.', '{1}', 1); mine('Zepter', 'Artifact', '{2}, {T}: Draw a card.', '{3}', 3); chaos('TARDIS Bay'); await wait(20);
  check(ev('S.bf.filter(c => /Artifact/.test(c.type)).length') === 1 && ev('S.pc.cur.n') === 'Naar Isle', `TARDIS Bay: übernimmt ein Artefakt und wechselt die Ebene (${ev('S.pc.cur.n')})`);
  reset(); pcSet(['Naar Isle', 'Prahv', 'Akoum', 'Sea of Sand']); ev('BOT.hand = [newCard({n:"A", type:"Instant", o:"", img:null})]'); chaos('Pools of Becoming');
  check(ev('S.life') === 17 && ev('BOT.life') === 21 && ev('S.pc.deck.map(p => p.n).join()') === 'Sea of Sand,Naar Isle,Prahv,Akoum', `Pools of Becoming: drei Chaos-Wirkungen, Karten unter das Deck (${ev('S.life')}, ${ev('BOT.life')})`);
  reset(); pcSet([PHEN, 'Naar Isle', 'Prahv']); chaos('The Fertile Lands of Saulvinia'); check(ev('S.life') === 17 && ev('S.pc.deck.map(p => p.n).join()') === `Prahv,${PHEN},Naar Isle`, `Fertile Lands: Chaos auf Naar Isle (${ev('S.life')})`);
  reset(); pcSet(['Pools of Becoming', 'Naar Isle']); w.__d[0].o = PL['Pools of Becoming'].o; chaos('The Fertile Lands of Saulvinia'); check(ev('S.life') === 17, 'Fertile Lands → Pools of Becoming: keine Endlosschleife');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
