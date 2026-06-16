import fs from "fs";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
const jdPath = path.join(dataDir, "jd.json");
const candidatesPath = path.join(dataDir, "candidates.json");

const ensureDataFiles = () => {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
  }

  if (!fs.existsSync(jdPath)) {
    fs.writeFileSync(jdPath, JSON.stringify(null, null, 2));
  }

  if (!fs.existsSync(candidatesPath)) {
    fs.writeFileSync(candidatesPath, JSON.stringify([], null, 2));
  }
};

export const saveJD = (jd) => {
  ensureDataFiles();
  fs.writeFileSync(jdPath, JSON.stringify(jd, null, 2));
};

export const readJD = () => {
  ensureDataFiles();
  return JSON.parse(fs.readFileSync(jdPath, "utf-8"));
};

export const saveCandidates = (candidates) => {
  ensureDataFiles();
  fs.writeFileSync(candidatesPath, JSON.stringify(candidates, null, 2));
};

export const readCandidates = () => {
  ensureDataFiles();
  return JSON.parse(fs.readFileSync(candidatesPath, "utf-8"));
};

export const clearData = () => {
  ensureDataFiles();
  fs.writeFileSync(jdPath, JSON.stringify(null, null, 2));
  fs.writeFileSync(candidatesPath, JSON.stringify([], null, 2));
};
