// Planechase Etappe 1 (Zweig nacht/2026-12-05): Ebenen-Deck, Planar-Würfel, Chaos, Planeswalk, Phänomene – Text aus oracle_planes.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const P = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_planes.json'), 'utf8')).map(([n, type, o]) => [n, {n, type, o, phen:/^Phenomenon/.test(type) || undefined}]));
const pl = n => { if(!P[n]) throw new Error('Ebene fehlt: ' + n); return P[n]; };
const open = () => !$('#modal').hidden;
const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = false');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const S = () => ev('S');
  const drain = async () => { for(let i = 0; i < 8 && open(); i++){ if(!(await click('Weiter')) && !(await click('Ja')) && !(await click('Abbrechen')) && !(await click('Kein')) && !(await click('Nein'))) break; await wait(60); } };
  ev('PC.quiet = true');
  const start = deck => { w.__d = deck; ev('S.bf = []; S.hand = []; S.life = 20; S.pool = emptyPoolObj(); S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); TURN = {active:me.id, n:5, starter:me.id, phase:2}; pcStart(window.__d)'); };
  const roll = async f => { ev(`PC.roll = () => ${f}`); const pr = ev('planarRoll()'); await wait(300); await drain(); const r = await pr; await wait(200); await drain(); return r; };

  // Prüfung: nur Ebenen mit lauter Auslösern gelten als automatisch
  w.__p = pl("Norn's Seedcore"); check(ev('planeAuto(window.__p)'), "Norn's Seedcore (zwei Ebenen gleichzeitig) seit 30.12.2026 automatisch"); // Celestine Reef ist seit 26.12.2026 automatisch, Tazeem seit Etappe 2, Sokenzan seit 27.12.2026
  w.__p = pl('The Fourth Sphere'); check(ev('planeAuto(window.__p)'), 'The Fourth Sphere automatisch');
  // Start: Phänomen oben kommt unter das Deck
  start([pl('Mutual Epiphany'), pl('The Fourth Sphere'), pl('Spectrox Mines')]);
  check(ev('S.pc.cur.n') === 'The Fourth Sphere' && ev('S.pc.deck.map(p => p.n).join()') === 'Spectrox Mines,Mutual Epiphany', `Start: erste Ebene The Fourth Sphere (${ev('S.pc.cur.n')}; ${ev('S.pc.deck.map(p => p.n).join()')})`);
  check(!ev('$("#bPlane").hidden') && /The Fourth Sphere/.test(ev('$("#bPlane").textContent')), 'Knopf «Ebene» zeigt die Ebene');
  // Chaos auf The Fourth Sphere: 2/2-Zombie
  { const r = await roll(0); check(r === 'chaos' && S().bf.some(c => /Zombie/.test(c.type || '')), `Chaos: Zombie-Token (${r}, ${S().bf.map(c => c.n)})`); }
  // zweiter Wurf kostet {1}: ohne Mana nichts
  { ev('S.pool = emptyPoolObj()'); check(ev('pcRollCost()') === 1, 'zweiter Wurf kostet {1}'); }
  // Planeswalk zu Spectrox Mines: 3 Leben verlieren, Schatz
  { ev('S.pool.C = 1'); const l0 = S().life; const r = await roll(1); await wait(200); await drain();
    check(r === 'walk' && ev('S.pc.cur.n') === 'Spectrox Mines' && S().life === l0 - 3 && S().bf.some(c => /Treasure/.test(c.type || c.n)), `Planeswalk: Spectrox Mines, −3 Leben, Schatz (${ev('S.pc.cur.n')}, ${S().life - l0})`);
    check(ev('S.pc.deck.map(p => p.n).join()') === 'Mutual Epiphany,The Fourth Sphere', 'alte Ebene liegt unter dem Deck'); }
  // leerer Wurf: nichts
  { ev('S.pool.C = 5'); const n0 = S().bf.length; const r = await roll(3); check(r === 'blank' && S().bf.length === n0 && ev('S.pc.cur.n') === 'Spectrox Mines', 'leerer Wurf: nichts passiert'); }
  // Phänomen: Mutual Epiphany – jeder zieht vier, danach sofort weiter zu The Fourth Sphere
  { const h0 = S().hand.length, b0 = ev('BOT.hand.length'); ev('S.pool.C = 5'); await roll(1); await wait(400); await drain(); await wait(300); await drain();
    check(S().hand.length === h0 + 4 && ev('S.pc.cur.n') === 'The Fourth Sphere', `Phänomen: ich ziehe vier, danach The Fourth Sphere (${S().hand.length - h0}, ${ev('S.pc.cur.n')})`);
    check(ev('BOT.hand.length') === b0 + 4, `Phänomen: die KI zieht auch vier (${ev('BOT.hand.length') - b0})`); }
  // «Whenever you roll the planar die»: Ten Wizards Mountain legt eine +1/+1-Marke
  start([pl('Ten Wizards Mountain'), pl('The Fourth Sphere')]); { w.__b = ev('newCard')({n:'Bär', type:'Creature — Bear', o:'', pw:2, tg:2, img:null}); ev('S.bf.push(window.__b); commit()');
    ev('PC.roll = () => 3'); const pr = ev('planarRoll()'); await wait(300); const card = [...d.querySelectorAll('#modalBox .card')].find(e => e.textContent.includes('Bär')); if(card){ card.click(); await wait(100); } await drain(); await pr; await wait(100);
    check((w.__b.c || 0) === 1, `Ten Wizards Mountain: Wurf → +1/+1-Marke auf den Bären (${w.__b.c || 0})`); }
  // nur in meinem Zug
  { ev('TURN.active = BOT_ID'); const n0 = ev('S.pc.rolls || 0'); await ev('planarRoll()'); check((ev('S.pc.rolls || 0')) === n0, 'im Zug der KI: kein Wurf'); ev('TURN.active = me.id'); }
  // Planechase beenden
  { ev('S.pc.on = false; commit()'); check(ev('$("#bPlane").hidden') && ev('planeActive().length') === 0, 'beendet: Knopf weg, keine Ebene'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
