const fs = require('fs');
const path = require('path');

const sampleData = require('./sampleData.json');
const dataDir = path.join(__dirname, '..', 'src', 'data');
const dataFile = path.join(dataDir, 'expenses.json');

beforeEach(() => {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  fs.writeFileSync(dataFile, JSON.stringify(sampleData, null, 2));
});

afterEach(() => {
  fs.writeFileSync(dataFile, '[]');
});
