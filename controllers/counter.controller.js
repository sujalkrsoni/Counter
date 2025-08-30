import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { readCount, updateCount } from "../utils/fileHandler.js";

// __dirname replacement in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logFilePath = path.join(__dirname, "..", "logs", "logs.txt");

// Utility: append logs with timestamp
const logOperation = (operation, newCount) => {
  const logMessage = `[${new Date().toLocaleString()}] ${operation} -> ${newCount}\n`;
  fs.appendFile(logFilePath, logMessage, (err) => {
    if (err) console.error("Failed to write log:", err);
  });
};

export const getCount = async (req, res) => {
  try {
    const count = await readCount();
    res.json({ count });
  } catch (err) {
    res.status(500).json({ error: "Failed to read counter file." });
  }
};

export const increment = async (req, res, io) => {
  try {
    const newCount = await updateCount(1);
    logOperation("Increment", newCount);
    io.emit("count_updated", { count: newCount });
    res.json({ message: "Count incremented successfully.", count: newCount });
  } catch (err) {
    res.status(500).json({ error: "Failed to increment count." });
  }
};

export const decrement = async (req, res, io) => {
  try {
    const newCount = await updateCount(-1);
    logOperation("Decrement", newCount);
    io.emit("count_updated", { count: newCount });
    res.json({ message: "Count decremented successfully.", count: newCount });
  } catch (err) {
    res.status(500).json({ error: "Failed to decrement count." });
  }
};

export const reset = async (req, res, io) => {
  try {
    const newCount = await updateCount("reset");
    logOperation("Reset", newCount);
    io.emit("count_updated", { count: newCount });
    res.json({ message: "Count reset successfully.", count: newCount });
  } catch (err) {
    res.status(500).json({ error: "Failed to reset count." });
  }
};



export const logsFile = (req, res) => {
  const logPath = path.join(__dirname, "..", "logs", "logs.txt");

  res.download(logPath, "logs.txt", (err) => {
    if (err) {
      console.error("Error downloading log file:", err);
      res.status(500).json({ error: "Failed to download logs." });
    }
  });
};