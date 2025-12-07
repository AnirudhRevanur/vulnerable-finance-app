const fs = require('fs');
const path = require('path')

const FILE = path.join(__dirname, 'data.json');

function readDB() {
  const raw = fs.readFileSync(FILE, 'utf8');
  return JSON.parse(raw);
}

function writeDB(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = { readDB, writeDB };
