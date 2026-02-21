"use strict";

// ── Ginormo.js ────────────────────────────────────────────────────
//
// A surpassing big number library for JavaScript.
//
// Supports:
//   - Standard numbers and scientific notation
//   - Tetration, pentation, hexation (hyperoperators)
//   - Knuth up-arrow notation (↑, ↑↑, ↑↑↑, ...)
//   - Linear array notation (up to 5-entry arrays)
//   - Fast-growing hierarchy with ordinal notation
//   - Hyper-E and Extended Hyper-E notation (up to E100#^#100)
//   - 1000+ named constants from zero to godgahlah
//
// Sources:
//   https://googology.fandom.com/wiki/Hyper-E_notation
//   https://googology.fandom.com/wiki/Fast-growing_hierarchy
//   https://googology.fandom.com/wiki/Array_notation
//   https://googology.fandom.com/wiki/Hyper_operator

const Number = require("./Number");
const HyperEExpression = require("./HyperEExpression");
const ArrayNotation = require("./ArrayNotation");
const FGH = require("./FGH");
const { CONSTANTS, a } = require("./constants");

module.exports = {
  Number,
  HyperEExpression,
  ArrayNotation,
  FGH,
  Ordinal: FGH.Ordinal,
  CONSTANTS,
  a
};
