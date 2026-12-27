// Belastungstest mit Planechase: wie ki_soak.js (3 KI mit echten Top-Decks), dazu ein Ebenen-Deck aus allen automatischen Ebenen (oracle_planes.json);
// ich würfle in jedem Zug einmal (Chaos/Planeswalk/leer zufällig, Chaos häufiger), die KI ebenso. Sucht Abstürze in den Ebenen-Wirkungen. (27.12.2026)
// (LOG=1 zeigt das ganze Protokoll)
// Aufruf: cd tests && node pc_soak.js ../index.html <Format, z. B. cEDH|Modern|"Bracket 4"> <Runden> <Seed>  (dauert einige Minuten; meldet «KEINE FEHLER» oder die Fehler mit Anzahl)
const {JSDOM} = require('jsdom'); const fs = require('fs');
const [,, file, fmt = 'cEDH', rounds = '12', seed = '1'] = process.argv;
let html = fs.readFileSync(file, 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
const errs = new Map(); const note = m => { const k = String(m).split('\n').slice(0, 3).join(' | ').slice(0, 400); errs.set(k, (errs.get(k) || 0) + 1); };
w.addEventListener('error', e => note('ERR ' + (e.error && e.error.stack || e.message)));
w.addEventListener('unhandledrejection', e => note('REJ ' + (e.reason && e.reason.stack || e.reason)));
const oc = w.console.error; w.console.error = (...a) => { note('CONSOLE ' + a.map(x => x && x.stack || x).join(' ')); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const OD = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_decks.json'), 'utf8'));
let s = +seed; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = true');
  w.__OD = Object.fromEntries(OD.map(([n, type, o, mc, cmc]) => [n.toLowerCase(), {n, type, o, mc, cmc}]));
  for(const [b, t] of [["Plains","Plains"],["Island","Island"],["Swamp","Swamp"],["Mountain","Mountain"],["Forest","Forest"]]){ w.__OD[b.toLowerCase()] = {n:b, type:"Basic Land — " + t, o:"", mc:"", cmc:0}; w.__OD[("snow-covered " + b).toLowerCase()] = {n:"Snow-Covered " + b, type:"Basic Snow Land — " + t, o:"", mc:"", cmc:0}; }
  w.__OD["wastes"] = {n:"Wastes", type:"Basic Land", o:"{T}: Add {C}.", mc:"", cmc:0};
  const decks = ev(`META_DECKS[${JSON.stringify(fmt)}].length`); const picks = [0, 1, 2].map(() => Math.floor(rnd() * decks));
  ev('S.deck = Array(40).fill(0).map(() => ({n:"Plains", type:"Basic Land — Plains", o:""})); startGame()'); await wait(30);
  for(const [i, k] of picks.entries()){
    const id = i ? 'bot' + (i + 1) : 'bot';
    ev(`(() => { const dd = META_DECKS[${JSON.stringify(fmt)}][${k}]; const ents = parseDeck(dd.l, ""); const deck = [];
      ents.forEach(e => { const t = window.__OD[e.name.toLowerCase()] || window.__OD[e.name.split(" // ")[0].toLowerCase()]; if(!t) return; const cr = /Creature/.test(t.type);
        for(let q = 0; q < e.qty; q++) deck.push({...t, pw: cr ? 2 + (t.cmc || 0) % 3 : undefined, tg: cr ? 2 + (t.cmc || 0) % 3 : undefined, cmdr: !!e.cmdr, sb: !!e.sb, img:null}); });
      startBot(dd.n, ${JSON.stringify(fmt)}, deck, "${id}"); })()`);
  }
  ev('useBot("bot"); saveBot(); TURN.active = null; botChanged(); applyTurn({active:me.id, n:1, starter:me.id})'); await wait(100);
  w.__PL = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_planes.json'), 'utf8')).map(([n, type, o]) => ({n, type, o, img:null, phen:/Phenomenon/.test(type)}));
  ev('window.__rr = () => { s2 = (s2 * 1103515245 + 12345) % 2147483648; return s2 / 2147483648; }; var s2 = ' + (+seed) + '; PC.quiet = true; PC.roll = () => { const r = window.__rr(); return r < 0.4 ? 0 : r < 0.75 ? 1 : 2; }; PC.coin = () => window.__rr() < 0.5 ? 1 : 0');
  ev('pcStart(window.__PL.filter(planeAuto).sort(() => window.__rr() - 0.5).slice(0, 60))');
  console.log('Ebenen-Deck:', ev('S.pc.deck.length + 1'), 'Karten, erste Ebene', ev('S.pc.cur && S.pc.cur.n'));
  let rolledK = '', rollDone = true; const walked = new Set();
  console.log('Decks:', ev('botIds().map(id => BOTS[id].deckName + " (" + (BOTS[id].library.length + BOTS[id].hand.length + BOTS[id].cz.length) + ")").join(", ")'));
  let myTurns = 0; const TT = new Map();
  let lastT = '', lastAt = Date.now();
  for(let i = 0; i < 4000 && myTurns < +rounds; i++){
    { const t = ev('JSON.stringify(TURN) + document.querySelectorAll("#log > div").length'); if(t !== lastT){ lastT = t; lastAt = Date.now(); } else if(Date.now() - lastAt > 5000 && /gewinnt das Spiel, Lukas|Lukas hat -?\d+ Leben und verliert/.test([...d.querySelectorAll('#log > div')].slice(-60).map(x => x.textContent).join('\n'))){ console.log('Ich bin ausgeschieden – Partie zu Ende'); break; } else if(Date.now() - lastAt > 40000){ note('STILLSTAND: 40 Sekunden ohne Änderung, ' + ev('JSON.stringify(TURN)') + ' Leben ' + ev('[S.life, ...botIds().map(id => id + ":" + BOTS[id].life)].join("/")') + ' busy ' + ev('botBusy') + ' modal ' + (($('#modalBox h2') || {}).textContent || '-')); console.log('Letzte Protokollzeilen:\n' + [...d.querySelectorAll('#log > div')].slice(-25).map(x => '  ' + x.textContent.slice(0, 200)).join('\n')); break; /* Protokoll beim Stillstand: 20.12.2026 */ } } // Spiel steht (17.12.2026)
    ev('if(S.life < 500) S.life = 999');
    if(!$('#modal').hidden){ const bs = [...d.querySelectorAll('#modalBox button')]; const b = bs.find(b => /Blocker bestätigen|Nicht blocken|Keine Blocker|^Später$|^OK$|^Nein|^Abbrechen|^Erledigt|^Weiter|^Fertig|^Kein|^Überspringen|nicht zahlen|^Bestätigen/.test(b.textContent.trim())) || bs[bs.length - 1];
      const h = (d.querySelector('#modalBox h2') || {}).textContent || '?'; const kk = h.slice(0, 60) + ' → ' + (b ? b.textContent.trim().slice(0, 30) : '-'); TT.set(kk, (TT.get(kk) || 0) + 1);
      if(b){ b.click(); await wait(30); continue; } }
    if(ev('S.pc && S.pc.cur') ) walked.add(ev('S.pc.cur.n'));
    if(ev('TURN.active === me.id') && rolledK !== ev('turnKey()')){ rolledK = ev('turnKey()'); rollDone = false; ev('S.pc.rolls = 0; window.__prd = false; Promise.resolve(planarRoll()).then(() => { window.__prd = true; }, e => { window.__prd = true; console.error(e); })'); await wait(60); continue; }
    if(ev('TURN.active === me.id') && !ev('window.__prd') ){ await wait(60); continue; }
    if(ev('TURN.active === me.id')){ myTurns++; ev('S.life = Math.max(S.life, 20)'); ev('passTurn()'); await wait(50); continue; }
    if(ev('botIds().filter(id => BOTS[id].active !== false && BOTS[id].life > 0).length') === 0) break;
    await wait(60);
  }
  console.log('Runden:', myTurns, '| Leben:', ev('botIds().map(id => BOTS[id].life).join("/")'), '| Länder:', ev('botIds().map(id => BOTS[id].bf.filter(isLand).length).join("/")'), '| bleibende Karten:', ev('botIds().map(id => BOTS[id].bf.length).join("/")'));
  console.log('Dialoge:', [...TT].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => n + '× ' + k).join(' | ')); console.log('Iterationen-Ende, TURN:', ev('JSON.stringify(TURN)'));
  console.log('Log:\n  ' + [...d.querySelectorAll('#log > div')].slice(process.env.LOG ? 0 : -14).map(x => x.textContent).join('\n  '));
  console.log('Status:', ev('JSON.stringify({botBusy: typeof botBusy !== "undefined" ? botBusy : null, q: typeof BOTQ_N !== "undefined" ? BOTQ_N : null, modal: !document.querySelector("#modal").hidden})'));
  console.log('Ebenen besucht:', walked.size, [...walked].slice(0, 40).join(', '));
  { const hand = [...d.querySelectorAll('#log > div')].map(x => x.textContent).filter(t => /von Hand/.test(t)); console.log('Von Hand:', hand.length); [...new Set(hand.map(t => t.slice(0, 170)))].slice(0, 15).forEach(t => console.log('  ' + t)); }
  if(!errs.size) console.log('KEINE FEHLER'); else for(const [k, n] of errs) console.log(`${n}× ${k}`);
  process.exit(0);
})();
