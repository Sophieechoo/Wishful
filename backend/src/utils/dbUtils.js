/**
 * @fileoverview Database utilities for reading and writing data (DynamoDB or local JSON mock)
 */

import fs from 'fs';

/**
 * Reads and parses JSON file
 * @param {string} path - File path to read
 * @returns {Object} Parsed JSON data
 */
const readJSON = (path) => {
  try {
    return JSON.parse(fs.readFileSync(path, 'utf8'));
  } catch (error) {
    console.error(`Failed to read file ${path}:`, error);
    throw new Error(`Database read error: ${path}`);
  }
};

/**
 * Writes data to JSON file
 * @param {string} path - File path to write
 * @param {Object} data - Data to write
 */
const writeJSON = (path, data) => {
  try {
    fs.writeFileSync(path, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`Failed to write file ${path}:`, error);
    throw new Error(`Database write error: ${path}`);
  }
};

/**
 * Gets data from mock JSON file
 * @param {string} file - File name without extension
 * @returns {Object} Data from the specified file
 */
export const getData = (file) => {
  const allowedFiles = ['users', 'chores', 'wishlist', 'transactions'];
  if (!allowedFiles.includes(file)) {
    throw new Error('Invalid file name');
  }
  return readJSON(`src/mockData/${file}.json`);
};

/**
 * Saves data to mock JSON file
 * @param {string} file - File name without extension
 * @param {Object} data - Data to save
 */
export const saveData = (file, data) => {
  const allowedFiles = ['users', 'chores', 'wishlist', 'transactions'];
  if (!allowedFiles.includes(file)) {
    throw new Error('Invalid file name');
  }
  writeJSON(`src/mockData/${file}.json`, data);
};
