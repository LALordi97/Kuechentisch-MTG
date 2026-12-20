// Belastungstest: 3 KI mit echten Top-Decks (Text aus oracle_decks.json), ich passe nur. Sucht Abstürze.
// (LOG=1 zeigt das ganze Protokoll)
// Aufruf: cd tests && node ki_soak.js ../index.html <Format, z. B. cEDH|Modern|"Bracket 4"> <Runden> <Seed>  (dauert einige Minuten; meldet «KEINE FEHLER» oder die Fehler mit Anzahl)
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
  console.log('Decks:', ev('botIds().map(id => BOTS[id].deckName + " (" + (BOTS[id].library.length + BOTS[id].hand.length + BOTS[id].cz.length) + ")").join(", ")'));
  let myTurns = 0; const TT = new Map();
  let lastT = '', lastAt = Date.now();
  for(let i = 0; i < 4000 && myTurns < +rounds; i++){
    { const t = ev('JSON.stringify(TURN) + document.querySelectorAll("#log > div").length'); if(t !== lastT){ lastT = t; lastAt = Date.now(); } else if(Date.now() - lastAt > 5000 && /gewinnt das Spiel, Lukas|Lukas hat -?\d+ Leben und verliert/.test([...d.querySelectorAll('#log > div')].slice(-60).map(x => x.textContent).join('\n'))){ console.log('Ich bin ausgeschieden – Partie zu Ende'); break; } else if(Date.now() - lastAt > 40000){ note('STILLSTAND: 40 Sekunden ohne Änderung, ' + ev('JSON.stringify(TURN)') + ' Leben ' + ev('[S.life, ...botIds().map(id => id + ":" + BOTS[id].life)].join("/")') + ' busy ' + ev('botBusy') + ' modal ' + (($('#modalBox h2') || {}).textContent || '-')); console.log('Letzte Protokollzeilen:\n' + [...d.querySelectorAll('#log > div')].slice(-25).map(x => '  ' + x.textContent.slice(0, 200)).join('\n')); break; /* Protokoll beim Stillstand: 20.12.2026 */ } } // Spiel steht (17.12.2026)
    ev('if(S.life < 500) S.life = 999');
    if(!$('#modal').hidden){ const bs = [...d.querySelectorAll('#modalBox button')]; const b = bs.find(b => /Blocker bestätigen|Nicht blocken|Keine Blocker|^Später$|^OK$|^Nein|^Abbrechen|^Erledigt|^Weiter|^Fertig|^Kein|^Überspringen|nicht zahlen|^Bestätigen/.test(b.textContent.trim())) || bs[bs.length - 1];
      const h = (d.querySelector('#modalBox h2') || {}).textContent || '?'; const kk = h.slice(0, 60) + ' → ' + (b ? b.textContent.trim().slice(0, 30) : '-'); TT.set(kk, (TT.get(kk) || 0) + 1);
      if(b){ b.click(); await wait(30); continue; } }
    if(ev('TURN.active === me.id')){ myTurns++; ev('S.life = Math.max(S.life, 20)'); ev('passTurn()'); await wait(50); continue; }
    if(ev('botIds().filter(id => BOTS[id].active !== false && BOTS[id].life > 0).length') === 0) break;
    await wait(60);
  }
  console.log('Runden:', myTurns, '| Leben:', ev('botIds().map(id => BOTS[id].life).join("/")'), '| Länder:', ev('botIds().map(id => BOTS[id].bf.filter(isLand).length).join("/")'), '| bleibende Karten:', ev('botIds().map(id => BOTS[id].bf.length).join("/")'));
  console.log('Dialoge:', [...TT].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => n + '× ' + k).join(' | ')); console.log('Iterationen-Ende, TURN:', ev('JSON.stringify(TURN)'));
  console.log('Log:\n  ' + [...d.querySelectorAll('#log > div')].slice(process.env.LOG ? 0 : -14).map(x => x.textContent).join('\n  '));
  console.log('Status:', ev('JSON.stringify({botBusy: typeof botBusy !== "undefined" ? botBusy : null, q: typeof BOTQ_N !== "undefined" ? BOTQ_N : null, modal: !document.querySelector("#modal").hidden})'));
  if(!errs.size) console.log('KEINE FEHLER'); else for(const [k, n] of errs) console.log(`${n}× ${k}`);
  process.exit(0);
})();
