"use strict";

// ── Extended Hyper-E Notation ─────────────────────────────────────
//
// Created by Sbiis Saibian as part of the Extensible-E System.
// Represents numbers using a base (default 10), a list of arguments,
// and hyperion marks (#) between them.
//
// E100       = 10^100 = googol
// E100#2     = 10^(10^100)  = googolplex
// E100#100   = grangol
// E100##100  = gugold  (double hyperions = repetition)
// E100###100 = throogol
// E100#^#100 = godgahlah (meta-hyperion)
//
// Sources:
//   https://googology.fandom.com/wiki/Hyper-E_notation
//   https://googology.fandom.com/wiki/Extensible-E_System

const GNumber = require("./Number");

class HyperEExpression {

  constructor(value) {
    this.base = 10;
    this.arguments = [];
    this.hyperionCounts = [];

    if (value instanceof HyperEExpression) {
      this.base = value.base;
      this.arguments = [...value.arguments];
      this.hyperionCounts = [...value.hyperionCounts];
      return;
    }

    if (typeof value === "string") {
      this.parseFromString(value);
      return;
    }

    if (typeof value === "number" || value instanceof GNumber) {
      const numberValue = GNumber.from(value);
      const n = numberValue.toNumber();
      // Never silently collapse huge/NaN to 0
      this.arguments = [Number.isFinite(n) ? n : numberValue.mag];
      this.hyperionCounts = [];
      return;
    }

    if (Array.isArray(value)) {
      if (value.length > 0) {
        this.arguments = value.map(
          item => typeof item === "number" ? item : GNumber.from(item).toNumber()
        );
        this.hyperionCounts = new Array(Math.max(0, value.length - 1)).fill(1);
      }
      return;
    }
  }


  // ── Parsing ─────────────────────────────────────────────────────

  parseFromString(text) {
    text = text.trim();
    let remaining = text;

    // Check for custom base: E(b)...
    if (remaining.startsWith("E(") || remaining.startsWith("e(")) {
      const closeParenIndex = remaining.indexOf(")");

      if (closeParenIndex > 0) {
        this.base = parseInt(remaining.substring(2, closeParenIndex));
        remaining = remaining.substring(closeParenIndex + 1);
      }
    } else if (remaining.startsWith("E") || remaining.startsWith("e")) {
      remaining = remaining.substring(1);
    }

    // Handle meta-hyperion notation: E100#^#100
    if (remaining.includes("#^#")) {
      const parts = remaining.split("#^#");

      if (parts.length === 2) {
        const L = parseFloat(parts[0]);
        const R = parseFloat(parts[1]);
        const leftValue  = Number.isFinite(L) ? L : 100;
        const rightValue = Number.isFinite(R) ? R : 100;
        this.expandMetaHyperion(leftValue, rightValue);
        return;
      }
    }

    // Tokenize and parse standard notation
    const tokens = this.tokenize(remaining);
    this.arguments = [];
    this.hyperionCounts = [];

    let position = 0;

    while (position < tokens.length) {
      if (tokens[position].type === "number") {
        this.arguments.push(tokens[position].value);
        position++;

        if (position < tokens.length && tokens[position].type === "hyperion") {
          this.hyperionCounts.push(tokens[position].count);
          position++;
        }
      } else if (tokens[position].type === "hyperion") {
        this.hyperionCounts.push(tokens[position].count);
        position++;
      } else {
        position++;
      }
    }

    // Enforce: (num (#... num)*) => separators must be args-1
    if (this.hyperionCounts.length !== Math.max(0, this.arguments.length - 1)) throw new Error("Malformed Hyper-E");
  }

  tokenize(text) {
    const tokens = [];
    let position = 0;

    while (position < text.length) {
      // Count consecutive hyperion marks
      if (text[position] === "#") {
        let count = 0;

        while (position < text.length && text[position] === "#") {
          count++;
          position++;
        }

        tokens.push({ type: "hyperion", count: count });
        continue;
      }

      // Parse a number
      const isNegativeSign = text[position] === "-"
        && position + 1 < text.length
        && /[0-9]/.test(text[position + 1]);

      if (/[0-9.]/.test(text[position]) || isNegativeSign) {
        let numberText = "";

        if (text[position] === "-") {
          numberText += text[position];
          position++;
        }

        while (position < text.length && /[0-9.eE+\-]/.test(text[position]) && text[position] !== "#") {
          numberText += text[position];
          position++;
        }

        const v = parseFloat(numberText);
        if (!Number.isFinite(v)) throw new Error("Invalid number in Hyper-E");
        tokens.push({ type: "number", value: v });
        continue;
      }

      // Skip unrecognized characters
      position++;
    }

    return tokens;
  }

  expandMetaHyperion(leftValue, rightValue) {
    // E100#^#100 means: E100 followed by (100 '#') then 100
    const h = Math.max(0, Math.trunc(rightValue)); // '#' count must be a nonnegative int
    this.arguments = [leftValue, rightValue];      // RHS is the final argument
    this.hyperionCounts = [h];
    this.isMetaHyperion = true;
    this.metaHyperionArg = leftValue;
    this.metaHyperionCount = h;
  }


  // ── Factory Methods ─────────────────────────────────────────────

  static create(base, ...args) {
    const expression = new HyperEExpression();

    if (typeof base === "number" && args.length > 0) {
      expression.base = 10;
      expression.arguments = [base, ...args];
      expression.hyperionCounts = new Array(args.length).fill(1);
    } else {
      expression.arguments = [base];
      expression.hyperionCounts = [];
    }

    return expression;
  }

  static withHyperions(args, hyperionCounts, base) {
    const expression = new HyperEExpression();
    expression.base = base || 10;
    expression.arguments = [...args];
    expression.hyperionCounts = [...hyperionCounts];
    return expression;
  }


  // ── Evaluation ──────────────────────────────────────────────────
  //
  // Follows the Extended Hyper-E rules:
  //   Rule 1: E(b)x = b^x (single argument)
  //   Rule 2: ...#1 = ... (remove trailing 1)
  //   Rule 3: If last hyperion set has h > 1, expand by repetition
  //   Rule 4: If last hyperion is single, iterate

  evaluate(maxSteps) {
    maxSteps = maxSteps || 1000;
    let current = this.clone();
    let stepsUsed = 0;

    while (current.arguments.length > 1 && stepsUsed < maxSteps) {
      current = current.applyOneStep();
      stepsUsed++;
    }

    // Rule 1: single argument means b^x
    if (current.arguments.length === 1) {
      return new GNumber(current.base).power(new GNumber(current.arguments[0]));
    }

    return current.toGinormoNumber();
  }

  applyOneStep() {
    const result = this.clone();

    if (result.arguments.length <= 1) {
      return result;
    }

    // Rule 2: if the last argument is 1, remove it
    const lastArgument = result.arguments[result.arguments.length - 1];

    if (lastArgument === 1) {
      result.arguments.pop();
      if (result.hyperionCounts.length > 0) {
        result.hyperionCounts.pop();
      }
      return result;
    }

    const lastHyperionIndex = result.hyperionCounts.length - 1;
    if (lastHyperionIndex < 0) return result;

    const hyperionLength = result.hyperionCounts[lastHyperionIndex];

    // Rule 3: multiple hyperions → expand by repetition
    if (hyperionLength > 1) {
      const removedArgument = result.arguments.pop();
      result.hyperionCounts.pop();
      const repeatedValue = result.arguments[result.arguments.length - 1];

      for (let i = 0; i < removedArgument - 1; i++) {
        result.hyperionCounts.push(hyperionLength - 1);
        result.arguments.push(repeatedValue);
      }

      return result;
    }

    // Rule 4: single hyperion → iterate
    const innerExpression = result.clone();
    innerExpression.arguments[innerExpression.arguments.length - 1]--;
    const evaluatedInner = innerExpression.evaluate(100);

    result.arguments.pop();
    result.arguments.pop();
    result.hyperionCounts.pop();

    const numericValue = evaluatedInner.toNumber();

    if (isFinite(numericValue)) {
      result.arguments.push(numericValue);
    } else {
      result.arguments.push(
        evaluatedInner.layer > 0 ? evaluatedInner.mag : evaluatedInner.toNumber()
      );
    }

    return result;
  }

  toGinormoNumber() {
    if (this.arguments.length === 0) return GNumber.zero();

    if (this.arguments.length === 1) {
      return new GNumber(this.base).power(new GNumber(this.arguments[0]));
    }

    // For 2-entry expressions with single hyperion: iterate base^x
    const totalHyperions = this.hyperionCounts.reduce((sum, count) => sum + count, 0);
    const largestArgument = Math.max(...this.arguments);

    if (totalHyperions <= 1 && this.arguments.length === 2) {
      let result = new GNumber(this.arguments[0]);
      const iterations = this.arguments[1];

      for (let step = 0; step < iterations; step++) {
        result = new GNumber(this.base).power(result);
        if (!result.isFinite()) break;
      }

      return result;
    }

    // For larger expressions, estimate the layer
    const maxHyperion = Math.max(...this.hyperionCounts, 0);
    const estimatedLayer = Math.max(this.arguments.length + maxHyperion - 1, 2);

    return GNumber.fromComponents(
      1,
      Math.min(estimatedLayer, GNumber.MAX_LAYERS),
      largestArgument
    );
  }


  // ── Utility ─────────────────────────────────────────────────────

  clone() {
    const copy = new HyperEExpression();
    copy.base = this.base;
    copy.arguments = [...this.arguments];
    copy.hyperionCounts = [...this.hyperionCounts];
    copy.isMetaHyperion = this.isMetaHyperion;
    copy.metaHyperionArg = this.metaHyperionArg;
    copy.metaHyperionCount = this.metaHyperionCount;
    return copy;
  }

  toString() {
    if (this.arguments.length === 0) return "E0";
    if (this.arguments.length === 1) return "E" + this.arguments[0];

    if (this.isMetaHyperion) {
      return "E" + this.metaHyperionArg + "#^#" + this.metaHyperionCount;
    }

    let text = "E";

    for (let i = 0; i < this.arguments.length; i++) {
      text += this.arguments[i];

      if (i < this.hyperionCounts.length) {
        text += "#".repeat(Math.max(0, Math.trunc(this.hyperionCounts[i] || 0)));
      }
    }

    return text;
  }


  // ── Comparison ──────────────────────────────────────────────────

  compareTo(other) {
    if (!(other instanceof HyperEExpression)) {
      other = new HyperEExpression(other);
    }

    // More arguments = bigger
    if (this.arguments.length !== other.arguments.length) {
      return Math.sign(this.arguments.length - other.arguments.length);
    }

    // Higher hyperion counts = bigger
    const maxHyperionSelf = this.hyperionCounts.length > 0
      ? Math.max(...this.hyperionCounts) : 0;
    const maxHyperionOther = other.hyperionCounts.length > 0
      ? Math.max(...other.hyperionCounts) : 0;

    if (maxHyperionSelf !== maxHyperionOther) {
      return Math.sign(maxHyperionSelf - maxHyperionOther);
    }

    // Compare arguments from right to left (rightmost matters most)
    for (let i = this.arguments.length - 1; i >= 0; i--) {
      if (this.arguments[i] !== other.arguments[i]) {
        return Math.sign(this.arguments[i] - other.arguments[i]);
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

module.exports = HyperEExpression;
