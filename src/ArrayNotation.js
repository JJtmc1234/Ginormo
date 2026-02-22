"use strict";

// ── Linear Array Notation ─────────────────────────────────────────
//
// Based on Bowers' Exploding Array Function (BEAF) for up to
// 5-entry linear arrays.
//
// {a, b}       = a^b                     (exponentiation)
// {a, b, c}    = a ↑^c b                 (c arrows)
// {a, b, c, d} = beyond chained arrows
// {a, b, c, d, e} = far beyond
//
// Evaluation rules (simplified linear array):
//   1. Trailing 1s can be removed
//   2. {a, 1, ...} = a
//   3. {a, b, 1} = {a, b} = a^b
//   4. {a, b, c} with c > 1: expand using {a, {a, b-1, c}, c-1}
//   5. Higher entries follow similar recursive expansion
//
// Sources:
//   https://googology.fandom.com/wiki/Array_notation
//   https://googology.fandom.com/wiki/BEAF

const GNumber = require("./Number");

class ArrayNotation {

  constructor(entries) {
    this.entries = [];

    if (entries instanceof ArrayNotation) {
      this.entries = [...entries.entries];
      return;
    }

    if (typeof entries === "string") {
      this.parseFromString(entries);
      return;
    }

    if (Array.isArray(entries)) {
      this.entries = entries.map(
        entry => {
          if (typeof entry === "number") return entry;
          const n = GNumber.from(entry).toNumber();
          if (!Number.isFinite(n)) throw new Error("ArrayNotation entry too large for JS number (store GNumber instead)");
          return n;
        }
      );
      return;
    }

    if (typeof entries === "number") {
      this.entries = [entries];
      return;
    }
  }


  // ── Parsing ─────────────────────────────────────────────────────

  parseFromString(text) {
    text = text.trim();

    // Remove surrounding braces if present
    if (text.startsWith("{") && text.endsWith("}")) {
      text = text.substring(1, text.length - 1);
    }

    this.entries = text
      .split(",")
      .map(piece => {
        const trimmed = piece.trim();
        const value = parseFloat(trimmed);
        if (!Number.isFinite(value)) {
          throw new Error("Invalid ArrayNotation entry: " + trimmed);
        }
        return value;
      });
  }


  // ── Factory ─────────────────────────────────────────────────────

  static of(...args) {
    return new ArrayNotation(args);
  }


  // ── Accessors ───────────────────────────────────────────────────

  length() {
    return this.entries.length;
  }

  get(index) {
    return this.entries[index];
  }


  // ── Evaluation ──────────────────────────────────────────────────

  evaluate(maxSteps) {
    maxSteps = maxSteps || 1000;
    let current = this.clone();
    let stepsUsed = 0;

    while (current.entries.length > 2 && stepsUsed < maxSteps) {
      current = current.applyOneStep();
      stepsUsed++;
    }

    if (current.entries.length === 0) return GNumber.one();
    if (current.entries.length === 1) return new GNumber(current.entries[0]);

    if (current.entries.length === 2) {
      return new GNumber(current.entries[0]).power(new GNumber(current.entries[1]));
    }

    return current.toGinormoNumber();
  }

  applyOneStep() {
    const values = [...this.entries];
    const length = values.length;

    if (length <= 2) {
      return new ArrayNotation(values);
    }

    // Rule: remove trailing 1
    if (values[length - 1] === 1) {
      values.pop();
      return new ArrayNotation(values);
    }

    // Rule: {a, 1, ...} = a
    if (values[1] === 1) {
      return new ArrayNotation([values[0]]);
    }

    // 3-entry array: {a, b, c}
    if (length === 3) {
      return this.evaluateThreeEntry(values[0], values[1], values[2]);
    }

    // 4-entry array: {a, b, c, d}
    if (length === 4) {
      return this.evaluateFourEntry(values[0], values[1], values[2], values[3]);
    }

    // 5-entry array: {a, b, c, d, e}
    if (length === 5) {
      return this.evaluateFiveEntry(values[0], values[1], values[2], values[3], values[4]);
    }

    // Fallback for longer arrays: decrease last entry
    values[length - 1]--;
    return new ArrayNotation(values);
  }

  evaluateThreeEntry(a, b, c) {
    if (c === 1) return new ArrayNotation([a, b]);
    if (b === 1) return new ArrayNotation([a]);

    // {a, b, c} = {a, {a, b-1, c}, c-1}
    const innerArray = new ArrayNotation([a, b - 1, c]);
    const innerResult = innerArray.evaluate();
    const innerValue = (innerResult.layer === 0) ? innerResult.toNumber() : Infinity;

    if (isFinite(innerValue)) {
      return new ArrayNotation([a, innerValue, c - 1]);
    }
    return new ArrayNotation([a, a, c - 1]);
  }

  evaluateFourEntry(a, b, c, d) {
    if (d === 1) return new ArrayNotation([a, b, c]);
    if (c === 1) return new ArrayNotation([a, b]);

    // {a, b, c, d} = {a, {a, b-1, c, d}, c, d-1}
    const innerArray = new ArrayNotation([a, b - 1, c, d]);
    const innerResult = innerArray.evaluate();
    const innerValue = (innerResult.layer === 0) ? innerResult.toNumber() : Infinity;

    if (isFinite(innerValue)) {
      return new ArrayNotation([a, innerValue, c, d - 1]);
    }
    return new ArrayNotation([a, a, c, d - 1]);
  }

  evaluateFiveEntry(a, b, c, d, e) {
    if (e === 1) return new ArrayNotation([a, b, c, d]);

    // {a, b, c, d, e} = {a, {a, b-1, c, d, e}, c, d, e-1}
    const innerArray = new ArrayNotation([a, b - 1, c, d, e]);
    const innerResult = innerArray.evaluate();
    const innerValue = (innerResult.layer === 0) ? innerResult.toNumber() : Infinity;

    if (isFinite(innerValue)) {
      return new ArrayNotation([a, innerValue, c, d, e - 1]);
    }
    return new ArrayNotation([a, a, c, d, e - 1]);
  }

  toGinormoNumber() {
    if (this.entries.length === 0) return GNumber.one();
    if (this.entries.length === 1) return new GNumber(this.entries[0]);

    const a = this.entries[0];
    const b = this.entries[1];

    if (this.entries.length === 2) {
      return new GNumber(a).power(new GNumber(b));
    }

    // 3-entry: equivalent to Knuth arrows
    if (this.entries.length === 3) {
      const arrowCount = this.entries[2];
      return new GNumber(a).arrow(arrowCount, new GNumber(b));
    }

    // Higher entries: estimate layer from array dimensions
    const largestEntry = Math.max(...this.entries);
    const estimatedLayer = Math.min(
      this.entries.length + largestEntry,
      GNumber.MAX_LAYERS
    );

    return GNumber.fromComponents(1, estimatedLayer, largestEntry);
  }


  // ── Utility ─────────────────────────────────────────────────────

  clone() {
    return new ArrayNotation([...this.entries]);
  }

  toString() {
    return "{" + this.entries.join(", ") + "}";
  }


  // ── Comparison ──────────────────────────────────────────────────

  compareTo(other) {
    if (!(other instanceof ArrayNotation)) {
      other = new ArrayNotation(other);
    }

    // More entries = bigger
    if (this.entries.length !== other.entries.length) {
      return Math.sign(this.entries.length - other.entries.length);
    }

    // Compare from rightmost entry (most significant)
    for (let i = this.entries.length - 1; i >= 0; i--) {
      if (this.entries[i] !== other.entries[i]) {
        return Math.sign(this.entries[i] - other.entries[i]);
      }
    }

    return 0;
  }

  equals(other)              { return this.compareTo(other) === 0; }
  greaterThan(other)         { return this.compareTo(other) > 0; }
  lessThan(other)            { return this.compareTo(other) < 0; }
  greaterThanOrEqual(other)  { return this.compareTo(other) >= 0; }
  lessThanOrEqual(other)     { return this.compareTo(other) <= 0; }

  eq(other)  { return this.equals(other); }
  gt(other)  { return this.greaterThan(other); }
  lt(other)  { return this.lessThan(other); }
  gte(other) { return this.greaterThanOrEqual(other); }
  lte(other) { return this.lessThanOrEqual(other); }
}

module.exports = ArrayNotation;
