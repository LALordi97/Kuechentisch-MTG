// Planechase Etappe 3 (Zweig nacht/2026-12-18): die Ebene gilt auch bei menschlichen Mitspielern (Netz) – Dauereffekte, «you» im eigenen Zug, Planar-Würfel über den Besitzer
// Mehrspieler-Test: drei JSDOM-Fenster, verbunden über eine nachgebaute PeerJS-Schicht
const {JSDOM} = require('jsdom'); const fs = require('fs');
const FILE = process.argv[2] || require('path').join(__dirname, '..', 'index.html');
let html = fs.readFileSync(FILE, 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const REG = new Map();
class Conn { constructor(){ this.h = {}; this.open = false; } on(e, f){ (this.h[e] = this.h[e] || []).push(f); } emit(e, ...a){ (this.h[e] || []).forEach(f => { try{ f(...a); }catch(err){ console.log('HANDLER-ERR', e, err.message); } }); }
  send(d){ const o = this.other; if(!this.open || !o || !o.open) return; const copy = JSON.parse(JSON.stringify(d)); setTimeout(() => o.emit('data', copy), 2); }
  close(){ if(!this.open) return; this.open = false; this.emit('close'); if(this.other && this.other.open){ this.other.open = false; this.other.emit('close'); } } }
class Peer { constructor(id){ this.id = id || ('anon' + Math.random().toString(36).slice(2, 8)); this.h = {}; this.destroyed = false; this.conns = [];
    setTimeout(() => { if(this.destroyed) return; if(REG.has(this.id)){ this.emit('error', {type:'unavailable-id'}); return; } REG.set(this.id, this); this.emit('open', this.id); }, 5); }
  on(e, f){ (this.h[e] = this.h[e] || []).push(f); } emit(e, ...a){ (this.h[e] || []).forEach(f => f(...a)); }
  connect(rid){ const a = new Conn(); this.conns.push(a);
    setTimeout(() => { const t = REG.get(rid); if(!t || t.destroyed){ this.emit('error', {type:'peer-unavailable'}); return; }
      const b = new Conn(); t.conns.push(b); a.other = b; b.other = a; a.open = b.open = true; t.emit('connection', b); a.emit('open'); b.emit('open'); }, 5);
    return a; }
  destroy(){ if(this.destroyed) return; this.destroyed = true; if(REG.get(this.id) === this) REG.delete(this.id); this.conns.forEach(c => c.close()); }
  reconnect(){} }
const CARDS = {
  'Mountain': {type_line:'Basic Land — Mountain', produced_mana:['R'], oracle_text:'({T}: Add {R}.)', cmc:0},
  'Island': {type_line:'Basic Land — Island', produced_mana:['U'], oracle_text:'({T}: Add {U}.)', cmc:0},
  'Grizzly Bears': {type_line:'Creature — Bear', power:'2', toughness:'2', mana_cost:'{1}{G}', cmc:2},
  'Hill Giant': {type_line:'Creature — Giant', power:'3', toughness:'3', mana_cost:'{3}{R}', cmc:4},
  'Counterspell': {type_line:'Instant', mana_cost:'{U}{U}', cmc:2, oracle_text:'Counter target spell.'},
  'Lightning Bolt': {type_line:'Instant', mana_cost:'{R}', cmc:1, oracle_text:'Lightning Bolt deals 3 damage to any target.'},
  'Phyrexian Arena': {type_line:'Enchantment', mana_cost:'{1}{B}{B}', cmc:3, oracle_text:'At the beginning of your upkeep, you draw a card and you lose 1 life.'},
};
function mkFetch(){ return async (u, o) => {
  if(/version\.json/.test(u)) return {ok:false, json:async()=>({})};
  const ids = JSON.parse(o.body).identifiers;
  return {ok:true, json: async () => ({data: ids.map((x, i) => ({name:x.name, set:'t', collector_number:String(i), keywords:[], oracle_text:'', image_uris:{normal:'https://cards.scryfall.io/normal/x.jpg'}, ...(CARDS[x.name] || {type_line:'Creature', power:'1', toughness:'1', cmc:1})}))})};
}; }
const wait = ms => new Promise(r => setTimeout(r, ms));
function mkWin(name){
  const dom = new JSDOM(html, {url:`https://example.org/${name}/`, runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = mkFetch(); w.Peer = Peer; }});
  const w = dom.window; w.addEventListener('error', e => console.log(`[${name}] ERR`, e.message));
  w._name = name; return w;
}
const $ = (w, s) => w.document.querySelector(s);
const ev = (w, code) => w.eval(code);
const btnText = (w, t, scope = '#modalBox') => [...w.document.querySelectorAll(scope + ' button')].find(b => b.textContent.trim() === t);
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const C = (w, n, type, o, x = {}) => ev(w, 'newCard')({n, type, o, img:null, ...x});
const click = async (w, t) => { const b = [...w.document.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(30); } return !!b; };
let A, B;
(async () => {
  A = mkWin('anna'); B = mkWin('ben');
  $(A, '#lName').value = 'Anna'; $(A, '#lHost').click(); await wait(80);
  $(B, '#lName').value = 'Ben'; $(B, '#lCode').value = ev(A, 'net.code'); $(B, '#lJoin').click(); await wait(150);
  for(const w of [A, B]){ ev(w, 'closeModal(); LOOK.autoPay = false; PC.quiet = true'); }
  const aId = ev(A, 'me.id'), bId = ev(B, 'me.id');
  const PL = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_planes.json'), 'utf8')).map(([n, type, o]) => [n, {n, type, o, phen:/^Phenomenon/.test(type) || undefined}]));
  const start = (names, turn) => { A.__d = names.map(n => PL[n]); ev(A, `TURN = {active:${JSON.stringify(turn || aId)}, n:5, starter:${JSON.stringify(aId)}, phase:2}; pcStart(window.__d); commit()`); };
  const bear = (w, n, pw, tg) => { w.__x = C(w, n, 'Creature — Bear', '', {pw, tg, mc:'{1}{G}', cmc:2}); ev(w, 'S.bf.push(window.__x); commit()'); return w.__x; };
  const passAll = async () => { for(let i = 0; i < 12; i++){ let any = false; for(const w of [A, B]){ const b = btnText(w, 'OK, weiter', '#stackBox'); if(b){ b.click(); any = true; } } await wait(150); for(const w of [A, B]) for(let j = 0; j < 3 && !$(w, '#modal').hidden; j++){ if(!(await click(w, 'Weiter')) && !(await click(w, 'Ja'))) break; } if(!any && !ev(A, 'STACK.length') && !ev(B, 'STACK.length')) break; } };
  const pt = (w, c) => { w.__c = c; const b = ev(w, 'lordBoost(window.__c)'); return [(c.pw || 0) + b.p, (c.tg || 0) + b.t].join('/'); };
  const kw = (w, c, k) => { w.__c = c; return !!ev(w, `kwHas(window.__c, "${k}")`); };
  ev(A, 'S.bf = []; S.life = 20; commit()'); ev(B, 'S.bf = []; S.life = 20; commit()'); await wait(150);
  // Krosa: Ben sieht die Ebene, seine Kreaturen +2/+2
  start(['Krosa', 'Gavony']); await wait(250);
  { const b = bear(B, 'Bär', 2, 2); check(ev(B, 'othersPlane().map(x => x.n).join()') === 'Krosa', `Ben sieht Annas Ebene (${ev(B, 'othersPlane().map(x => x.n).join()')})`);
    check(pt(B, b) === '4/4', `Krosa: Bens Bär 4/4 (${pt(B, b)})`);
    check(!$(B, '#bPlane').hidden && /Krosa/.test($(B, '#bPlane').textContent), 'Ben hat den Knopf «Ebene: Krosa»'); }
  // Tazeem: Ben kann nicht blocken
  start(['Tazeem', 'Krosa']); await wait(250);
  { B.__a = B.S ? null : null; const b = ev(B, 'S.bf[0]'); B.__b = b; B.__o = C(B, 'Oger', 'Creature — Ogre', '', {pw:3, tg:3});
    check(!ev(B, 'canBlock(window.__b, window.__o)'), 'Tazeem: Bens Bär kann nicht blocken'); }
  // Samut's Training Grounds: «Creatures you control have haste» – in Bens Zug für Ben, nicht für Anna
  ev(A, 'S.bf = []; commit()'); const ab = bear(A, 'Annas Bär', 2, 2);
  start(["Samut's Training Grounds", 'Krosa'], bId); ev(B, `TURN = {active:${JSON.stringify(bId)}, n:5, starter:${JSON.stringify(aId)}, phase:2}`); await wait(250);
  { const b = ev(B, 'S.bf[0]'); check(kw(B, b, 'haste'), 'Samut im Zug von Ben: Bens Bär hat Eile');
    check(!kw(A, ab, 'haste'), 'Samut im Zug von Ben: Annas Bär hat keine Eile');
    check(ev(A, 'planeMine().length') === 0, 'im Zug von Ben gehören Anna keine Auslöser der Ebene');
    B.__g = C(B, 'Grizzly', 'Creature — Bear', '', {pw:2, tg:2, mc:'{1}{G}', cmc:2}); check(ev(B, 'costMods(window.__g).less') === 1, 'Samut: Bens Kreaturenzauber kosten {1} weniger'); }
  // Ben würfelt in seinem Zug: Chaos auf The Fourth Sphere → Ben erhält den Zombie
  start(['The Fourth Sphere', 'Spectrox Mines', 'Krosa'], bId); ev(B, `TURN = {active:${JSON.stringify(bId)}, n:6, starter:${JSON.stringify(aId)}, phase:2}; S.bf = []; commit()`); ev(A, 'S.bf = []; commit()'); await wait(250);
  { ev(A, 'PC.roll = () => 0'); const r = await ev(B, 'planarRollRemote()'); await wait(300); await passAll(); await wait(300);
    check(r === 'chaos' && ev(B, 'S.bf.some(c => /Zombie/.test(c.type || c.n))') && !ev(A, 'S.bf.some(c => /Zombie/.test(c.type || c.n))'), `Ben würfelt Chaos: Zombie bei Ben (${r}; ${ev(B, 'S.bf.map(c => c.n).join()')})`); }
  // zweiter Wurf kostet {1}
  { ev(B, 'S.pool = emptyPoolObj(); S.pool.C = 1'); ev(A, 'PC.roll = () => 1'); const l0 = ev(B, 'S.life'), a0 = ev(A, 'S.life'); const r = await ev(B, 'planarRollRemote()'); await wait(400); await passAll(); await wait(300); await passAll();
    check(r === 'walk' && ev(A, 'S.pc.cur.n') === 'Spectrox Mines', `Ben würfelt Planeswalk: Annas Ebene ist Spectrox Mines (${r}, ${ev(A, 'S.pc.cur.n')})`);
    check(ev(B, 'S.life') === l0 - 3 && ev(B, 'S.bf.some(c => /Treasure/.test(c.type || c.n))') && ev(A, 'S.life') === a0, `Spectrox Mines: Ben verliert 3 und erhält den Schatz, Anna nicht (Ben ${ev(B, 'S.life') - l0}, Anna ${ev(A, 'S.life') - a0})`);
    check(ev(B, 'S.pool.C || 0') === 0, 'der zweite Wurf hat {1} gekostet'); await wait(200);
    check(ev(B, 'othersPlane().map(x => x.n).join()') === 'Spectrox Mines', 'Ben sieht die neue Ebene'); }
  // nicht in Annas Zug
  { ev(A, `TURN = {active:${JSON.stringify(aId)}, n:7, starter:${JSON.stringify(aId)}, phase:2}`); ev(B, `TURN = {active:${JSON.stringify(aId)}, n:7, starter:${JSON.stringify(aId)}, phase:2}`);
    const r = await ev(B, 'planarRollRemote()'); check(r === undefined, 'Ben würfelt nicht in Annas Zug');
    const out = await ev(A, `pcRemoteRoll(${JSON.stringify(bId)})`); check(!!out.err, 'Anna weist einen Wurf ausserhalb von Bens Zug ab'); }
  // Planechase beendet: Ebene weg bei Ben
  ev(A, 'S.pc.on = false; commit()'); await wait(250);
  check(ev(B, 'othersPlane().length') === 0 && $(B, '#bPlane').hidden, 'Anna beendet Planechase: bei Ben keine Ebene mehr');
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
