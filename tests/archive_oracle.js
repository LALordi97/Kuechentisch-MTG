// Karten, die beim Erneuern von oracle_decks.json weggefallen sind, in oracle_archive.json übernehmen (Tests brauchen ihren Text weiter).
// Aufruf: node tests/archive_oracle.js <Commit mit dem alten Stand>, z. B. den Commit vor «Kartentext der Top-Decks aktualisiert (Scryfall)»
const fs = require('fs'), path = require('path'), {execSync} = require('child_process');
const rev = process.argv[2]; if(!rev){ console.log('Aufruf: node archive_oracle.js <Commit>'); process.exit(1); }
const old = JSON.parse(execSync(`git show ${rev}:tests/oracle_decks.json`, {cwd:__dirname, maxBuffer:1 << 26}).toString());
const cur = JSON.parse(fs.readFileSync(path.join(__dirname, 'oracle_decks.json'), 'utf8'));
const af = path.join(__dirname, 'oracle_archive.json'); const arch = fs.existsSync(af) ? JSON.parse(fs.readFileSync(af, 'utf8')) : [];
const have = new Set([...cur, ...arch].map(x => x[0])); const add = old.filter(x => !have.has(x[0]));
const all = [...arch, ...add].sort((a, b) => a[0].localeCompare(b[0]));
fs.writeFileSync(af, '[\n' + all.map(x => JSON.stringify(x)).join(',\n') + '\n]\n');
console.log(`${add.length} Karten ins Archiv übernommen (jetzt ${all.length})`);
