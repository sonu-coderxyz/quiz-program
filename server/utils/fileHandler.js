const fs = require('fs');
const path = require('path');

/**
 * Reads and parses a JSON file.
 * @param {string} filePath - Absolute path to the JSON file.
 * @returns {any} Parsed JSON content (or an empty array if the file is missing/empty).
 */
function readJSON(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      return [];
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    if (!raw.trim()) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Error reading JSON file at ${filePath}:`, err.message);
    return [];
  }
}

/**
 * Stringifies and writes data to a JSON file.
 * @param {string} filePath - Absolute path to the JSON file.
 * @param {any} data - Data to persist.
 */
function writeJSON(filePath, data) {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error(`Error writing JSON file at ${filePath}:`, err.message);
    throw err;
  }
}

module.exports = { readJSON, writeJSON };
