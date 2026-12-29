const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync('report32_cards.json', 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
const C = (n, x = {}) => ev('newCard')({...T[n], img:null, ...x});
const N = (n, type, o = '', x = {}) => ev('newCard')({n, type, o, img:null, ...x});
const title = () => ($('#modalBox h2') || {}).textContent || '';
const open = () => !$('#modal').hidden;
const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
const clickCard = async name => { const el = [...d.querySelectorAll('#modalBox .card')].find(e => !name || e.textContent.includes(name)); if(el){ el.click(); await wait(40); } return !!el; };
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = false');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const S = () => ev('S'), B = () => ev('BOT.life');
  const drain = async () => { for(let i = 0; i < 6 && open(); i++){ if(!(await click('Abbrechen')) && !(await click('Kein')) && !(await click('Nein')) && !(await click('Erledigt'))) break; await wait(40); } };
  const reset0 = () => ev('S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.library = []; S.pool = emptyPoolObj(); S.lifeLock = null; S.protect = null; BOT.bf = []; botChanged(); TURN = {active:me.id, n:20, starter:me.id, phase:2}; commit()');
  const reset = async () => { await wait(80); await drain(); reset0(); await wait(20); };
  const lib = (...c) => { S().library.push(...c); ev('commit()'); };
  const btns = () => [...d.querySelectorAll('#modalBox button')].map(b => b.textContent.trim());
  const M = n => ev('cardMenu')(n.c, n.z);
  const cast = async c => { S().hand.push(c); ev('commit()'); ev('playAuto')(c.u); await wait(80); };
  const opt = {mc:''};
  // Demonic Consultation
  const settle = async () => { for(let i = 0; i < 20; i++){ await wait(60); if(!open()) break; } };
  const inZ = (z, n) => S()[z].some(c => c.n === n);
  // Ancestral Statue: nimmt eine nichtland-Karte zurück
  const sol = N('Sol Ring', 'Artifact', '{T}: Add {C}{C}.'); const land = N('Forest', 'Basic Land — Forest');
  S().bf.push(sol, land); ev('commit()');
  await cast(C('Ancestral Statue', opt)); await wait(150);
  check(open() && /bleibende Karte \(kein Land\)/.test(title()), 'Statue fragt nach bleibender Karte (kein Land): ' + title());
  const names = [...d.querySelectorAll('#modalBox .card')].map(e => e.textContent);
  check(!names.some(t => /Forest/.test(t)), 'Land wird nicht angeboten');
  await clickCard('Sol Ring'); await settle();
  check(inZ('hand', 'Sol Ring') && inZ('bf', 'Ancestral Statue'), 'Sol Ring auf der Hand, Statue bleibt');
  await reset();
  // Ancestral Statue alleine: geht selbst zurück
  await cast(C('Ancestral Statue', opt)); await settle();
  check(inZ('hand', 'Ancestral Statue') && !inZ('bf', 'Ancestral Statue'), 'Statue allein nimmt sich selbst zurück');
  await reset();
  // Cloudstone Curio
  const curio = C('Cloudstone Curio'); const bear = N('Grizzly Bears', 'Creature — Bear', '', {p:2, t:2}); const sol2 = N('Sol Ring', 'Artifact', '{T}: Add {C}{C}.');
  S().bf.push(curio, bear, sol2); ev('commit()');
  await cast(N('Elvish Mystic', 'Creature — Elf Druid', '{T}: Add {G}.', {mc:'', p:1, t:1})); await wait(200);
  check(open() && /Kreatur/.test(title()), 'Curio fragt bei Kreatur: ' + title());
  const offered = [...d.querySelectorAll('#modalBox .card')].map(e => e.textContent);
  check(offered.some(t => /Grizzly/.test(t)) && !offered.some(t => /Sol Ring|Elvish/.test(t)), 'nur andere Kreaturen angeboten');
  await clickCard('Grizzly'); await settle();
  check(inZ('hand', 'Grizzly Bears') && inZ('bf', 'Elvish Mystic'), 'Grizzly Bears geht zurück');
  // Artefakt löst nicht aus
  await cast(N('Mana Vault', 'Artifact', '{T}: Add {C}{C}{C}.', {mc:''})); await wait(200);
  check(!open() || !/Cloudstone/.test(title()), 'Nichtartefakt-Bedingung: Artefakt löst nicht aus');
  await reset();
  // Skullwinder gegen KI
  ev('BOT.gy = [newCard({n:"Llanowar Elves", type:"Creature — Elf Druid", o:"{T}: Add {G}.", cmc:1}), newCard({n:"Forest", type:"Basic Land — Forest", o:""})]; BOT.hand = []; botChanged()');
  S().gy.push(N('Lightning Bolt', 'Instant', 'Lightning Bolt deals 3 damage to any target.')); ev('commit()');
  await cast(C('Skullwinder', opt)); await wait(150);
  for(let i = 0; i < 10 && open(); i++){ if(!(await clickCard('Lightning Bolt'))) await click('Erste'); await wait(60); }
  await wait(300);
  check(inZ('hand', 'Lightning Bolt'), 'Skullwinder: Bolt zurück auf die Hand');
  check(ev('BOT.hand.some(c => c.n === "Llanowar Elves") && BOT.gy.length === 1'), 'KI-Gegner nimmt Llanowar Elves (nicht das Land) zurück');
  await reset();
  // KI spielt Skullwinder: der Spieler wählt aus seinem Friedhof
  S().gy.push(N('Counterspell', 'Instant', 'Counter target spell.'), N('Opt', 'Instant', 'Scry 1. Draw a card.')); ev('commit()');
  ev('BOT.hand = []; BOT.gy = [newCard({n:"Sol Ring", type:"Artifact", o:"{T}: Add {C}{C}.", cmc:1})]; botChanged()');
  ev(`withBot("bot", () => { const c = newCard(${JSON.stringify({...JSON.parse(fs.readFileSync('report32_cards.json','utf8')).map(([n,type,o,mc,cmc])=>({n,type,o,mc,cmc}))[2], img:null})}); BOT.bf.push(c); botEtb(c); botChanged(); })`);
  await wait(300);;
  check(open() && /Friedhof/.test(title()), 'Spieler wird gefragt: ' + title());
  await clickCard('Counterspell'); await settle();
  check(inZ('hand', 'Counterspell') && inZ('gy', 'Opt'), 'Spieler nimmt Counterspell zurück');
  check(ev('BOT.hand.some(c => c.n === "Sol Ring")'), 'KI nimmt eigene Karte (Sol Ring) zurück');
  await reset();
  // KI spielt Ancestral Statue
  ev('BOT.hand = []; BOT.bf = [newCard({n:"Mulldrifter", type:"Creature — Elemental", o:"When this creature enters, draw two cards.", cmc:5}), newCard({n:"Forest", type:"Basic Land — Forest", o:""})]; botChanged()');
  ev(`withBot("bot", () => { const c = newCard(${JSON.stringify({...JSON.parse(fs.readFileSync('report32_cards.json','utf8')).map(([n,type,o,mc,cmc])=>({n,type,o,mc,cmc}))[0], img:null})}); BOT.bf.push(c); botEtb(c); botChanged(); })`);
  await wait(200);
  check(ev('BOT.hand.some(c => c.n === "Mulldrifter") && BOT.bf.some(c => c.n === "Forest")'), 'KI-Statue nimmt Mulldrifter zurück, Land bleibt: ' + ev('BOT.hand.map(c => c.n).join()'));
  console.log(fails ? `${fails} FEHLER` : 'ALLE OK'); process.exit(fails ? 1 : 0);
})();
