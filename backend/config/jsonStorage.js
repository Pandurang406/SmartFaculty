// config/jsonStorage.js
// Simple JSON file-based storage. Used when USE_JSON_STORAGE=true.
// Think of this as a tiny database stored in .json files on disk.

const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

// Where the "database" files are stored
const DATA_DIR = path.join(__dirname, "../data");

// Make sure the data folder exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper: read a JSON file and return its array content
function readFile(filename) {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([])); // create empty file
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
}

// Helper: write data array back to file
function writeFile(filename, data) {
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// ─── Faculty Storage ────────────────────────────────────────────────────────

const facultyStorage = {
  getAll: () => readFile("faculty.json"),

  getById: (id) => {
    const all = readFile("faculty.json");
    return all.find((f) => f._id === id) || null;
  },

  create: (data) => {
    const all = readFile("faculty.json");
    const newFaculty = {
      _id: uuidv4(),
      current_load: 0, // starts at 0
      ...data,
    };
    all.push(newFaculty);
    writeFile("faculty.json", all);
    return newFaculty;
  },

  updateAll: (updatedList) => {
    writeFile("faculty.json", updatedList);
  },

  deleteAll: () => {
    writeFile("faculty.json", []);
  },
};

// ─── Subject Storage ────────────────────────────────────────────────────────

const subjectStorage = {
  getAll: () => readFile("subjects.json"),

  create: (data) => {
    const all = readFile("subjects.json");
    const newSubject = {
      _id: uuidv4(),
      assigned_faculty: null,
      is_assigned: false,
      ...data,
    };
    all.push(newSubject);
    writeFile("subjects.json", all);
    return newSubject;
  },

  updateAll: (updatedList) => {
    writeFile("subjects.json", updatedList);
  },

  deleteAll: () => {
    writeFile("subjects.json", []);
  },
};

// ─── Allocation Storage ─────────────────────────────────────────────────────

const allocationStorage = {
  get: () => {
    const filePath = path.join(DATA_DIR, "allocation.json");
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  },

  save: (data) => {
    const filePath = path.join(DATA_DIR, "allocation.json");
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  },
};

module.exports = { facultyStorage, subjectStorage, allocationStorage };
