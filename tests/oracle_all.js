// Kartentext für Tests: oracle_decks.json (jede Nacht vom GitHub-Ablauf neu aus den Top-Decks) plus oracle_archive.json
// (Karten, die aus den Top-Decks gefallen sind – Text aus einem früheren Stand von oracle_decks.json, also Scryfall).
// Fallen wieder Karten heraus: node archive_oracle.js <alter Commit>, z. B. node archive_oracle.js HEAD~1
const fs = require('fs'), path = require('path');
module.exports = () => {
  const rd = f => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8')); } catch(e){ return []; } };
  const cur = rd('oracle_decks.json'), have = new Set(cur.map(x => x[0]));
  return [...cur, ...rd('oracle_archive.json').filter(x => !have.has(x[0]))];
};
