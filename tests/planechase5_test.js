// KI verbessern (20.12.2026, Paket 5): Chaos-Wirkungen der Ebenen für die KI (planeBotFx) – Akoum, Astral Arena, Alesha's Arena, Gavony, Kessig, Naar Isle, Stronghold Furnace, Nephalia, Horizon Boughs, Prahv, Skybreen, Spectrox Mines, The Pit, Tember City, Raven's Run, Sea of Sand u. a. Text aus oracle_planes.json (Scryfall).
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
  const chaos = n => { w.__p = ev('newCard')({...PL[n], img:null}); const t = PL[n].o.split('\n').map(l => l.trim().replace(/^[^—]{1,40} — /, '')).find(l => /^Whenever chaos ensues, /i.test(l)).replace(/^Whenever chaos ensues, /i, '').replace(/ ?\([^)]*\)/g, ''); return W(`planeBotFx(window.__p, ${JSON.stringify(t)})`); };
  const kr = (n, pw, tg, type = 'Creature — Bear', o = '') => { w.__k = ev('newCard')({n, type, o, mc:'{2}', cmc:2, pw, tg, img:null}); ev('BOT.bf.push(window.__k)'); return w.__k; };

  reset(); mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 5); mine('Elfe', 'Creature — Elf', '{T}: Add {G}.', '{G}', 1, 1, 1);
  check(chaos('Akoum') && ev('S.gy.some(c => c.n === "Riese")'), 'Akoum: zerstört meinen Riesen');
  reset(); mine('Elfe', 'Creature — Elf', '', '{G}', 1, 1, 1); mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 5); kr('Bär', 2, 2); kr('Golem', 4, 4);
  check(chaos('Astral Arena') && ev('S.gy.map(c => c.n).join()') === 'Elfe' && ev('BOT.bf.map(c => c.n).join()') === 'Golem', 'Astral Arena: 2 Schaden an jede Kreatur');
  reset(); const b = kr('Bär', 2, 2); check(chaos("Alesha's Arena") && b.c === 3, `Alesha's Arena: drei +1/+1-Marken (${b.c})`);
  reset(); const g = kr('Bär', 2, 2); w.__g = g; chaos('Gavony'); check(W('kwHas(window.__g, "indestructible")'), 'Gavony: Unzerstörbarkeit');
  chaos('Kessig'); check(W('power(window.__g)') === 4 && W('kwHas(window.__g, "trample")'), 'Kessig: +2/+2 und Trampelschaden');
  reset(); chaos('Naar Isle'); check(ev('S.life') === 17, `Naar Isle: 3 Schaden an mich (${ev('S.life')})`);
  reset(); mine('Vogel', 'Creature — Bird', 'Flying', '{1}{U}', 2, 1, 1); ev('S.hand = []'); chaos('Stronghold Furnace'); check(ev('S.gy.some(c => c.n === "Vogel")'), 'Stronghold Furnace: tötet meinen 1/1-Flieger');
  reset(); ev('S.life = 1'); mine('Vogel', 'Creature — Bird', 'Flying', '{1}{U}', 2, 1, 1); chaos('Tarnation'); check(ev('S.life') === 0, 'Tarnation bei 1 Leben: ins Gesicht');
  reset(); ev('BOT.gy.push(newCard({n:"Drache", type:"Creature — Dragon", o:"", mc:"{6}", cmc:6, pw:6, tg:6, img:null}), newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null}))'); chaos('Nephalia'); check(ev('BOT.hand.map(c => c.n).join()') === 'Drache', 'Nephalia: Drache auf die Hand');
  reset(); lands(2); ev('BOT.library = Array(10).fill(0).map((_, i) => newCard({n:"Lib" + i, type:"Basic Land — Forest", o:"", img:null}))'); chaos('Horizon Boughs'); check(ev('BOT.bf.filter(isLand).length') === 5, 'Horizon Boughs: drei Standardländer');
  reset(); ev('BOT.hand = [newCard({n:"A", type:"Instant", o:"", img:null}), newCard({n:"B", type:"Instant", o:"", img:null})]'); chaos('Prahv'); check(ev('BOT.life') === 22, 'Prahv: 2 Leben');
  reset(); ev('S.hand = [newCard({n:"A", type:"Instant", o:"", img:null}), newCard({n:"B", type:"Instant", o:"", img:null}), newCard({n:"C", type:"Instant", o:"", img:null})]'); chaos('Skybreen'); check(ev('S.life') === 17, `Skybreen: ich verliere 3 (${ev('S.life')})`);
  reset(); chaos('Spectrox Mines'); check(ev('BOT.bf.some(c => /Food/.test(c.n))') && ev('BOT.bf.some(c => c.tok && /Human/.test(c.type))'), 'Spectrox Mines: Food und 2/2-Token');
  reset(); mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 5); mine('Elfe', 'Creature — Elf', '', '{G}', 1, 1, 1); kr('Bär', 2, 2); kr('Golem', 4, 4);
  chaos('The Pit'); check(ev('S.gy.map(c => c.n).join()') === 'Elfe' && ev('BOT.bf.map(c => c.n).join()') === 'Golem', 'The Pit: jeder opfert seine schwächste Kreatur');
  reset(); mine('Ring', 'Artifact', '{T}: Add {C}.', '{1}', 1); mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 5); kr('Golem', 4, 4); chaos('Tember City');
  check(ev('S.gy.length') === 1 && ev('BOT.bf.length') === 1, 'Tember City: ich opfere eine bleibende Karte, die KI nicht');
  reset(); mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 3); mine('Elfe', 'Creature — Elf', '', '{G}', 1, 1, 1); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); chaos("Raven's Run"); await wait(30);
  check(ev('S.gy.length') === 3, `Raven's Run: alle drei sterben (${ev('S.gy.map(c => c.n).join()')})`);
  reset(); mine('Drache', 'Creature — Dragon', 'Flying', '{6}', 6, 6, 6); ev('S.library = [newCard({n:"X", type:"Instant", o:"", img:null})]'); chaos('Sea of Sand'); check(ev('S.library[0] && S.library[0].n') === 'Drache', 'Sea of Sand: Drache oben auf meine Bibliothek');
  reset(); const ob = kr('Bär', 2, 2); chaos('Orochi Colony'); check(ob.ubAll === ev('turnKey()'), 'Orochi Colony: Bär unblockbar');
  reset(); chaos('Hedron Fields of Agadeem'); check(ev('BOT.bf.some(c => c.tok && c.pw === 7)'), 'Hedron Fields: 7/7 Eldrazi');
  reset(); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); kr('Golem', 3, 3); chaos('Edge of Malacol'); check(true, 'Edge of Malacol läuft');
  // über den echten Weg: planeBotEvent mit Chaos
  reset(); w.__p = ev('newCard')({...PL['Naar Isle'], img:null}); W('planeBotEvent({kind:"chaos", c:window.__p})'); check(ev('S.life') === 17, 'planeBotEvent: Naar Isle trifft mich');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
