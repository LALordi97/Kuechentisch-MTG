// KI verbessern (04.12.2026): Brettwischer – Wrath of God, Damnation, Pyroclasm, «All creatures get -N/-N» (wipeOf, botWrath)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; S.bf = []; S.hand = []; S.life = 20; botChanged(); commit()'); };
  const lands = (k, tap = false) => { for(let i = 0; i < k; i++){ w.__l = ev('newCard')({n:'Insel' + i, type:'Basic Land — Island', o:'', img:null, tap}); ev('BOT.bf.push(window.__l)'); } };
  const hand = (n, type, o, mc, cmc, x = {}) => { w.__h = ev('newCard')({n, type, o, mc, cmc, img:null, ...x}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  const mine = (n, pw, tg, x = {}) => { w.__b = ev('newCard')({n, type:'Creature — Beast', o:'', pw, tg, cmc:3, img:null, ...x}); ev('S.bf.push(window.__b); commit()'); return w.__b; };
  const own = (n, pw, tg, x = {}) => { w.__b = ev('newCard')({n, type:'Creature — Bear', o:'', pw, tg, cmc:2, img:null, ...x}); ev('BOT.bf.push(window.__b); botChanged()'); return w.__b; };
  const pre = () => ev('withBot("bot", () => heurPrecombat())');
  const myN = () => ev('S.bf.filter(c => isCreature(c)).length'), ownN = () => ev('BOT.bf.filter(c => isCreature(c)).length');

  // 1: drei Kreaturen bei mir, keine bei der KI → Wrath of God
  reset(); lands(4); mine('A', 3, 3); mine('B', 4, 4); mine('C', 2, 2); hand('Zorn', 'Sorcery', "Destroy all creatures. They can't be regenerated.", '{2}{U}{U}', 4);
  pre(); check(myN() === 0 && ev('BOT.gy.some(c => c.n === "Zorn")'), `Wrath: meine drei Kreaturen zerstört (${myN()})`);
  // 2: ausgeglichen → kein Wrath
  reset(); lands(4); mine('A', 3, 3); mine('B', 3, 3); own('X', 3, 3); own('Y', 3, 3); hand('Zorn', 'Sorcery', 'Destroy all creatures.', '{2}{U}{U}', 4);
  pre(); check(myN() === 2 && ownN() === 2 && ev('BOT.hand.length') === 1, 'ausgeglichen: kein Brettwischer');
  // 3: eine einzelne grosse Kreatur, KI nicht unter Druck → nicht verschwenden
  reset(); lands(4); mine('Riese', 5, 5); hand('Zorn', 'Sorcery', 'Destroy all creatures.', '{2}{U}{U}', 4);
  pre(); check(myN() === 1 && ev('BOT.hand.length') === 1, 'eine Kreatur, kein Druck: kein Wrath');
  // 4: unter tödlichem Druck → auch gegen eine Kreatur
  reset(); lands(4); ev('BOT.life = 5'); mine('Riese', 6, 6); hand('Zorn', 'Sorcery', 'Destroy all creatures.', '{2}{U}{U}', 4);
  pre(); check(myN() === 0, 'tödlicher Druck: Wrath gegen einen Riesen');
  // 5: Pyroclasm – nur Kreaturen mit Widerstand 2 oder weniger sterben; Unzerstörbare bleiben
  reset(); lands(2); mine('A', 2, 2); mine('B', 1, 1); mine('C', 2, 2, {kw:['Indestructible']}); mine('D', 4, 4); own('X', 5, 5); hand('Feuersturm', 'Sorcery', 'Feuersturm deals 2 damage to each creature.', '{1}{U}', 2);
  pre(); check(ev('S.bf.map(c => c.n).sort().join()') === 'C,D' && ownN() === 1, `Pyroclasm: A und B tot, C (unzerstörbar) und D bleiben (${ev('S.bf.map(c => c.n).join()')})`);
  // 6: Damnation-Variante «Destroy all non-Elf creatures»: eigene Elfen bleiben
  reset(); lands(4); mine('A', 3, 3); mine('B', 3, 3); own('Elfe', 2, 2, {type:'Creature — Elf'}); hand('Elfenzorn', 'Sorcery', 'Destroy all non-Elf creatures.', '{2}{U}{U}', 4);
  pre(); check(myN() === 0 && ownN() === 1, `non-Elf: meine weg, KI-Elfe bleibt (${myN()}, ${ownN()})`);
  // 7: -N/-N trifft auch Unzerstörbare
  reset(); lands(3); mine('A', 2, 2, {kw:['Indestructible']}); mine('B', 2, 2); hand('Fäulnis', 'Sorcery', 'All creatures get -2/-2 until end of turn.', '{2}{U}', 3);
  pre(); check(myN() === 0, `-2/-2: auch die Unzerstörbare stirbt (${myN()})`);
  // 8: zu wenig Mana → nichts
  reset(); lands(2); mine('A', 3, 3); mine('B', 4, 4); mine('C', 2, 2); hand('Zorn', 'Sorcery', 'Destroy all creatures.', '{2}{U}{U}', 4);
  pre(); check(myN() === 3, 'zu wenig Mana: kein Wrath');
  // 9: wipeOf erkennt keine einzelnen Ziele und keine Spontanzauber
  check(!ev('wipeOf(newCard({n:"M", type:"Sorcery", o:"Destroy target creature."}))') && !ev('wipeOf(newCard({n:"S", type:"Instant", o:"Destroy all creatures."}))'), 'wipeOf: kein Einzelziel, kein Spontanzauber');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
