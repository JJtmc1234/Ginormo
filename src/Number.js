"use strict";

const MAX_SAFE_INTEGER = 9007199254740991;
const MAX_LOG10 = 308.25471555991675;
const MAX_FLOAT = 1e308;
const LAYER_THRESHOLD = Math.log10(9e15);
const MAX_LAYERS = 1000;
const MAX_RECURSION = 100;

class Number {

  constructor(value) {
    this.sign = 1;
    this.layer = 0;
    this.mag = 0;

    if (value instanceof Number) {
      this.sign = value.sign;
      this.layer = value.layer;
      this.mag = value.mag;
      return;
    }

    if (typeof value === "number") {
      this.initFromNumber(value);
      return;
    }

    if (typeof value === "string") {
      this.initFromString(value);
      return;
    }

    if (value === undefined || value === null) {
      this.sign = 0;
      this.layer = 0;
      this.mag = 0;
    }
  }


  // ── Initialization ──────────────────────────────────────────────

  initFromNumber(value) {
    if (isNaN(value)) {
      this.sign = NaN;
      this.layer = NaN;
      this.mag = NaN;
      return;
    }

    if (!isFinite(value)) {
      this.sign = value > 0 ? 1 : -1;
      this.layer = Infinity;
      this.mag = Infinity;
      return;
    }

    if (value === 0) {
      this.sign = 0;
      this.layer = 0;
      this.mag = 0;
      return;
    }

    this.sign = value < 0 ? -1 : 1;
    this.mag = Math.abs(value);
    this.layer = 0;
    this.normalize();
  }

  initFromString(text) {
    text = text.trim().toLowerCase();

    if (text === "nan") {
      this.sign = NaN;
      this.layer = NaN;
      this.mag = NaN;
      return;
    }

    if (text === "infinity" || text === "inf") {
      this.sign = 1;
      this.layer = Infinity;
      this.mag = Infinity;
      return;
    }

    if (text === "-infinity" || text === "-inf") {
      this.sign = -1;
      this.layer = Infinity;
      this.mag = Infinity;
      return;
    }

    if (text.startsWith("-")) {
      this.sign = -1;
      text = text.substring(1);
    } else {
      this.sign = 1;
    }

    if (text === "0") {
      this.sign = 0;
      this.layer = 0;
      this.mag = 0;
      return;
    }

    // Mantissa + tower notation like "5ee100", "2.5eee9", or leading-e tower like "ee100"
    // Also handles standard scientific notation like "5e3", "7.483e383"
    const towerMatch = text.match(/^(\d+\.?\d*)?(e+)(\d+\.?\d*)$/i);

    if (towerMatch) {
      const mantissa = towerMatch[1] ? parseFloat(towerMatch[1]) : 1;
      const eCount = towerMatch[2].length;
      const mag = parseFloat(towerMatch[3]);

      if (!isNaN(mag)) {
        if (mantissa === 0) {
          this.sign = 0;
          this.layer = 0;
          this.mag = 0;
          return;
        }

        if (mantissa < 0) {
          this.sign = -1;
        }

        if (eCount === 1) {
          const combinedLog = Math.log10(Math.abs(mantissa)) + mag;

          if (combinedLog < MAX_LOG10) {
            this.layer = 0;
            this.mag = Math.pow(10, combinedLog);
          } else {
            this.layer = 1;
            this.mag = combinedLog;
          }
        } else if (mantissa === 1) {
          this.layer = eCount;
          this.mag = mag;
        } else {
          const logMantissa = Math.log10(Math.abs(mantissa));

          if (eCount === 2 && mag < MAX_LOG10) {
            this.layer = 1;
            this.mag = Math.pow(10, mag) + logMantissa;
          } else {
            this.layer = eCount;
            this.mag = mag;
          }
        }

        this.normalize();
        return;
      }
    }

    // Plain number
    const plainValue = parseFloat(text);

    if (!isNaN(plainValue)) {
      this.initFromNumber(plainValue * this.sign);
      return;
    }

    // Unrecognized input
    this.sign = NaN;
    this.layer = NaN;
    this.mag = NaN;
  }


  // ── Normalization ───────────────────────────────────────────────

  normalize() {
    if (this.sign === 0 || (this.mag === 0 && this.layer === 0)) {
      this.sign = 0;
      this.layer = 0;
      this.mag = 0;
      return this;
    }

    // Flip sign if magnitude is negative at layer 0
    if (this.layer === 0 && this.mag < 0) {
      this.mag = -this.mag;
      this.sign = -this.sign;
    }

    // Very small numbers stay as-is
    if (this.layer === 0 && this.mag < 1e-300) {
      return this;
    }

    // If layer 0 and representable as JS float, keep it
    if (this.layer === 0 && this.mag < MAX_FLOAT) return this;

    if (this.layer === 0) {
      this.layer = 1;
      this.mag = Math.log10(this.mag);
    }

    // For layer>=1, mag is log10-space; compare against MAX_LOG10 (not MAX_FLOAT)
    while (this.mag >= MAX_LOG10 && this.layer < MAX_LAYERS) {
      this.layer++;
      this.mag = Math.log10(this.mag);
    }

    // Pull back down if magnitude is small enough for a lower layer
    if (this.layer > 0 && this.mag < LAYER_THRESHOLD) {
      while (this.mag < LAYER_THRESHOLD && this.layer > 0) {
        this.layer--;
        this.mag = Math.pow(10, this.mag);
      }

      if (this.layer === 0 && this.mag < 0) {
        this.sign = -this.sign;
        this.mag = -this.mag;
      }
    }

    // Detect NaN contamination
    if (isNaN(this.mag) || isNaN(this.layer) || isNaN(this.sign)) {
      this.sign = NaN;
      this.layer = NaN;
      this.mag = NaN;
    }

    return this;
  }


  // ── Factory Methods ─────────────────────────────────────────────

  static fromComponents(sign, layer, magnitude) {
    const result = new Number();
    result.sign = sign;
    result.layer = layer;
    result.mag = magnitude;
    return result.normalize();
  }

  // Safe 10^x for layered x (minimal, required by power() fix)
  static pow10(x) {
    x = Number.from(x);
    if (x.isNaN()) return Number.nan();
    if (!x.isFinite()) return x.sign > 0 ? Number.positiveInfinity() : Number.zero();

    if (x.layer === 0) {
      const v = x.sign * x.mag;
      if (v <= MAX_LOG10) return new Number(Math.pow(10, v));
      return Number.fromComponents(1, 1, v);
    }
    // 10^( (layer>=1) ) => increment layer
    return Number.fromComponents(1, x.layer + 1, x.mag);
  }

  static from(value) {
    if (value instanceof Number) {
      return value;
    }
    return new Number(value);
  }

  static zero() {
    return new Number(0);
  }

  static one() {
    return new Number(1);
  }

  static ten() {
    return new Number(10);
  }

  static nan() {
    const result = new Number();
    result.sign = NaN;
    result.layer = NaN;
    result.mag = NaN;
    return result;
  }

  static positiveInfinity() {
    return Number.fromComponents(1, Infinity, Infinity);
  }

  static negativeInfinity() {
    return Number.fromComponents(-1, Infinity, Infinity);
  }


  // ── Type Checks ─────────────────────────────────────────────────

  isNaN()       { return isNaN(this.sign); }
  isFinite()    { return isFinite(this.layer); }
  isInfinite()  { return this.layer === Infinity; }
  isZero()      { return this.sign === 0; }
  isPositive()  { return this.sign > 0; }
  isNegative()  { return this.sign < 0; }

  isInteger() {
    if (this.layer > 0) {
      return true;
    }
    return globalThis.Number.isInteger(this.mag);
  }


  // ── Unary Operations ───────────────────────────────────────────

  absoluteValue() {
    const result = new Number(this);
    result.sign = result.sign === 0 ? 0 : 1;
    return result;
  }

  negate() {
    const result = new Number(this);
    result.sign = -result.sign;
    return result;
  }

  clone() {
    return new Number(this);
  }


  // ── Conversion ──────────────────────────────────────────────────

  toNumber() {
    if (this.isNaN()) return NaN;
    if (!this.isFinite()) return this.sign * Infinity;
    if (this.layer === 0) return this.sign * this.mag;

    if (this.layer === 1) {
      if (this.mag > 308) return this.sign * Infinity;
      return this.sign * Math.pow(10, this.mag);
    }

    return this.sign * Infinity;
  }

  toExponential(decimalPlaces) {
    if (this.isNaN()) return "NaN";
    if (!this.isFinite()) return (this.sign < 0 ? "-" : "") + "Infinity";
    if (this.isZero()) return "0e+0";

    if (this.layer === 0) {
      const raw = this.sign * this.mag;
      if (decimalPlaces !== undefined) return raw.toExponential(decimalPlaces);
      return raw.toExponential();
    }

    if (this.layer === 1) {
      const exponent = Math.floor(this.mag);
      const mantissa = Math.pow(10, this.mag - exponent);
      const prefix = this.sign < 0 ? "-" : "";

      if (decimalPlaces !== undefined) {
        return prefix + mantissa.toFixed(decimalPlaces) + "e+" + exponent;
      }
      return prefix + mantissa + "e+" + exponent;
    }

    return this.toString();
  }

  toString() {
    if (this.isNaN()) return "NaN";
    if (!this.isFinite()) return (this.sign < 0 ? "-" : "") + "Infinity";
    if (this.isZero()) return "0";

    const prefix = this.sign < 0 ? "-" : "";

    if (this.layer === 0) {
      const value = this.sign * this.mag;
      if (Math.abs(value) < 1e21 && Math.abs(value) >= 1e-7) {
        return value.toString();
      }
      return value.toExponential();
    }

    if (this.layer === 1) {
      const logValue = this.mag;
      if (logValue < 21) {
        return prefix + Math.pow(10, logValue).toString();
      }
      const exponent = Math.floor(logValue);
      const mantissa = Math.pow(10, logValue - exponent);
      return prefix + mantissa.toFixed(6) + "e" + exponent;
    }

    if (this.layer <= 5) {
      return prefix + "e".repeat(this.layer) + this.mag.toFixed(6);
    }

    return prefix + "(e^" + this.layer + ")" + this.mag.toFixed(6);
  }


  // ── Comparison ──────────────────────────────────────────────────

  compareTo(other) {
    other = Number.from(other);

    if (this.isNaN() || other.isNaN()) return NaN;
    if (this.sign !== other.sign) return this.sign - other.sign;
    if (this.sign === 0) return 0;

    const layerDifference = this.layer - other.layer;

    if (layerDifference === 0) {
      return this.sign * Math.sign(this.mag - other.mag);
    }

    if (Math.abs(layerDifference) === 1) {
      let higherLayer, lowerLayer;

      if (layerDifference > 0) {
        higherLayer = this;
        lowerLayer = other;
      } else {
        higherLayer = other;
        lowerLayer = this;
      }

      const higherMagExpanded = Math.pow(10, higherLayer.mag);

      if (isFinite(higherMagExpanded)) {
        const diff = lowerLayer.mag - higherMagExpanded;
        const result = this.sign * Math.sign(layerDifference > 0 ? -diff : diff);
        return result === 0 ? 0 : result;
      }
    }

    return this.sign * Math.sign(layerDifference);
  }

  equals(other)              { return this.compareTo(other) === 0; }
  notEquals(other)           { return this.compareTo(other) !== 0; }
  greaterThan(other)         { return this.compareTo(other) > 0; }
  greaterThanOrEqual(other)  { return this.compareTo(other) >= 0; }
  lessThan(other)            { return this.compareTo(other) < 0; }
  lessThanOrEqual(other)     { return this.compareTo(other) <= 0; }

  // Short aliases
  eq(other)  { return this.equals(other); }
  neq(other) { return this.notEquals(other); }
  gt(other)  { return this.greaterThan(other); }
  gte(other) { return this.greaterThanOrEqual(other); }
  lt(other)  { return this.lessThan(other); }
  lte(other) { return this.lessThanOrEqual(other); }

  static max(a, b) {
    a = Number.from(a);
    b = Number.from(b);
    return a.greaterThan(b) ? a : b;
  }

  static min(a, b) {
    a = Number.from(a);
    b = Number.from(b);
    return a.lessThan(b) ? a : b;
  }


  // ── Arithmetic ──────────────────────────────────────────────────

  add(other) {
    other = Number.from(other);

    if (this.isNaN() || other.isNaN()) return Number.nan();
    if (!this.isFinite()) return new Number(this);
    if (!other.isFinite()) return new Number(other);
    if (this.isZero()) return new Number(other);
    if (other.isZero()) return new Number(this);

    // For very large numbers, the smaller one is insignificant
    if (this.layer >= 2 || other.layer >= 2) {
      return this.absoluteValue().greaterThan(other.absoluteValue())
        ? new Number(this)
        : new Number(other);
    }

    // Try direct numeric addition
    const valueA = this.toNumber();
    const valueB = other.toNumber();

    if (isFinite(valueA) && isFinite(valueB)) {
      return new Number(valueA + valueB);
    }

    // At layer 1, check if magnitudes are close enough to matter
    if (this.layer === 1 && other.layer === 1) {
      const maxMagnitude = Math.max(this.mag, other.mag);
      const minMagnitude = Math.min(this.mag, other.mag);

      if (maxMagnitude - minMagnitude > 17) {
        return this.mag > other.mag ? new Number(this) : new Number(other);
      }
    }

    // Default: larger absorbs smaller
    return this.absoluteValue().greaterThan(other.absoluteValue())
      ? new Number(this)
      : new Number(other);
  }

  subtract(other) {
    other = Number.from(other);
    return this.add(other.negate());
  }

  multiply(other) {
    other = Number.from(other);

    if (this.isNaN() || other.isNaN()) return Number.nan();
    if (this.isZero() || other.isZero()) return Number.zero();

    if (!this.isFinite() || !other.isFinite()) {
      return Number.fromComponents(this.sign * other.sign, Infinity, Infinity);
    }

    // Only use absorption shortcut for truly huge layers (>=2), not layer-1 logs
    if (this.layer >= 2 || other.layer >= 2) {
      const absA = this.absoluteValue();
      const absB = other.absoluteValue();
      const bigger = absA.greaterThan(absB) ? absA : absB;
      const result = new Number(bigger);
      result.sign = this.sign * other.sign;
      return result;
    }

    // Try direct numeric multiplication
    const valueA = this.toNumber();
    const valueB = other.toNumber();

    if (isFinite(valueA) && isFinite(valueB) && valueA !== 0 && valueB !== 0) {
      const product = valueA * valueB;
      if (isFinite(product) && product !== 0) {
        return new Number(product);
      }
    }

    // Use logarithmic multiplication: log(a*b) = log(a) + log(b)
    const resultSign = this.sign * other.sign;
    const logA = this.layer === 0 ? Math.log10(this.mag) : this.mag;
    const logB = other.layer === 0 ? Math.log10(other.mag) : other.mag;
    const logProduct = logA + logB;

    return Number.fromComponents(resultSign, 1, logProduct);
  }

  divide(other) {
    other = Number.from(other);

    if (this.isNaN() || other.isNaN() || other.isZero()) return Number.nan();
    if (this.isZero()) return Number.zero();
    if (!this.isFinite()) return Number.fromComponents(this.sign * other.sign, Infinity, Infinity);
    if (!other.isFinite()) return Number.zero();

    // For very large numbers, division barely changes the result
    // Only use absorption shortcut for truly huge layers (>=2), not layer-1 logs
    if (this.layer >= 2 || other.layer >= 2) {
      const absA = this.absoluteValue();
      const absB = other.absoluteValue();

      if (absA.greaterThan(absB)) {
        const result = new Number(this);
        result.sign = this.sign * other.sign;
        return result;
      }
      return Number.zero();
    }

    // Try direct numeric division
    const valueA = this.toNumber();
    const valueB = other.toNumber();

    if (isFinite(valueA) && isFinite(valueB)) {
      return new Number(valueA / valueB);
    }

    // Use logarithmic division: log(a/b) = log(a) - log(b)
    const resultSign = this.sign * other.sign;
    const logA = this.layer === 0 ? Math.log10(this.mag) : this.mag;
    const logB = other.layer === 0 ? Math.log10(other.mag) : other.mag;
    const logQuotient = logA - logB;

    if (logQuotient < 0) {
      return Number.fromComponents(resultSign, 0, Math.pow(10, logQuotient));
    }
    return Number.fromComponents(resultSign, 1, logQuotient);
  }

  modulo(other) {
    other = Number.from(other);
    if (other.isZero()) return Number.nan();
    if (this.layer >= 2 || other.layer >= 2) return new Number(this);

    const valueA = this.toNumber();
    const valueB = other.toNumber();

    if (isFinite(valueA) && isFinite(valueB)) {
      return new Number(valueA % valueB);
    }
    return new Number(this);
  }

  abs() { return this.absoluteValue(); }

  // Short aliases for arithmetic
  sub(other) { return this.subtract(other); }
  mul(other) { return this.multiply(other); }
  div(other) { return this.divide(other); }
  mod(other) { return this.modulo(other); }


  // ── Powers & Logarithms ─────────────────────────────────────────

  power(exponent) {
    exponent = Number.from(exponent);

    if (this.isNaN() || exponent.isNaN()) return Number.nan();
    if (exponent.isZero()) return Number.one();
    if (this.isZero()) return Number.zero();
    if (this.equals(1)) return Number.one();
    if (!this.isFinite()) return new Number(this);

    if (!exponent.isFinite()) {
      if (this.absoluteValue().greaterThan(1)) {
        return Number.positiveInfinity();
      }
      return Number.zero();
    }

    // Only use JS number exponent when exponent is truly small/finite at layer 0
    const exponentValue = (exponent.layer === 0) ? exponent.toNumber() : NaN;

    // Try direct computation for small values
    if (this.layer === 0 && exponent.layer === 0) {
      const result = Math.pow(this.sign * this.mag, exponentValue);
      if (isFinite(result) && !isNaN(result)) {
        return new Number(result);
      }
    }

    // General case: a^b = 10^( b * log10(a) ) without collapsing b to JS number
    const logBase = this.logarithm10();               // Number
    const logResult = logBase.multiply(exponent);     // Number

    return Number.pow10(logResult);
  }

  squareRoot() {
    return this.power(new Number(0.5));
  }

  logarithm10() {
    if (this.sign <= 0) return Number.nan();
    if (this.layer === 0) return new Number(Math.log10(this.mag));
    if (this.layer === 1) return new Number(this.mag);

    const result = new Number(this);
    result.layer--;
    return result;
  }

  logarithm(base) {
    base = Number.from(base || 10);
    if (this.sign <= 0 || base.sign <= 0) return Number.nan();
    if (base.equals(10)) return this.logarithm10();
    return this.logarithm10().divide(base.logarithm10());
  }

  naturalLog() {
    return this.logarithm10().multiply(new Number(Math.LN10));
  }

  exponential() {
    // e^x = 10^(x * log10(e)); preserve sign so x<0 returns (0,1)
    const logResult = this.multiply(new Number(Math.LOG10E));
    return Number.pow10(logResult);
  }

  // Short aliases
  pow(exponent)  { return this.power(exponent); }
  sqrt()         { return this.squareRoot(); }
  log10()        { return this.logarithm10(); }
  log(base)      { return this.logarithm(base); }
  ln()           { return this.naturalLog(); }
  exp()          { return this.exponential(); }


  // ── Rounding ────────────────────────────────────────────────────

  floor() {
    if (this.layer >= 1) return new Number(this);
    return new Number(Math.floor(this.sign * this.mag));
  }

  ceil() {
    if (this.layer >= 1) return new Number(this);
    return new Number(Math.ceil(this.sign * this.mag));
  }

  round() {
    if (this.layer >= 1) return new Number(this);
    return new Number(Math.round(this.sign * this.mag));
  }


  // ── Hyperoperators ──────────────────────────────────────────────
  //
  // These implement Knuth up-arrow notation:
  //   tetration   = a ↑↑ b    (repeated exponentiation)
  //   pentation   = a ↑↑↑ b   (repeated tetration)
  //   hexation    = a ↑↑↑↑ b  (repeated pentation)
  //   arrow(n, b) = a ↑^n b   (generalized)
  //
  // Sources:
  //   https://googology.fandom.com/wiki/Tetration
  //   https://googology.fandom.com/wiki/Pentation
  //   https://googology.fandom.com/wiki/Hexation
  //   https://googology.fandom.com/wiki/Hyper_operator

  tetrate(height, payload) {
    height = Number.from(height || 2);
    payload = Number.from(payload || 1);

    if (this.isNaN() || height.isNaN()) return Number.nan();

    const heightValue = height.toNumber();

    if (!isFinite(heightValue) || heightValue > MAX_RECURSION) {
      return Number.positiveInfinity();
    }
    if (heightValue <= 0) return payload;
    if (heightValue === 1) return this.power(payload);

    let result = payload;

    for (let step = 0; step < Math.floor(heightValue); step++) {
      result = this.power(result);
      if (!result.isFinite()) return result;
    }

    return result;
  }

  pentate(height) {
    height = Number.from(height || 2);
    const heightValue = height.toNumber();

    if (!isFinite(heightValue) || heightValue > MAX_RECURSION) {
      return Number.positiveInfinity();
    }
    if (heightValue <= 0) return Number.one();
    if (heightValue === 1) return new Number(this);

    let result = new Number(this);

    for (let step = 1; step < Math.floor(heightValue); step++) {
      result = this.tetrate(result);
      if (!result.isFinite()) return result;
    }

    return result;
  }

  hexate(height) {
    height = Number.from(height || 2);
    const heightValue = height.toNumber();

    if (!isFinite(heightValue) || heightValue > MAX_RECURSION) {
      return Number.positiveInfinity();
    }
    if (heightValue <= 0) return Number.one();
    if (heightValue === 1) return new Number(this);

    let result = new Number(this);

    for (let step = 1; step < Math.floor(heightValue); step++) {
      result = this.pentate(result);
      if (!result.isFinite()) return result;
    }

    return result;
  }

  arrow(arrowCount, operand) {
    operand = Number.from(operand);
    arrowCount = typeof arrowCount === "number"
      ? arrowCount
      : Number.from(arrowCount).toNumber();

    if (arrowCount <= 0) return this.multiply(operand);
    if (arrowCount === 1) return this.power(operand);
    if (arrowCount === 2) return this.tetrate(operand);
    if (arrowCount === 3) return this.pentate(operand);
    if (arrowCount === 4) return this.hexate(operand);

    const operandValue = operand.toNumber();

    if (!isFinite(operandValue) || operandValue > MAX_RECURSION) {
      return Number.positiveInfinity();
    }
    if (operandValue <= 0) return Number.one();
    if (operandValue === 1) return new Number(this);

    let result = new Number(this);

    for (let step = 1; step < Math.floor(operandValue); step++) {
      result = this.arrow(arrowCount - 1, result);
      if (!result.isFinite()) return result;
    }

    return result;
  }

  hyperOperation(level, operand) {
    level = typeof level === "number" ? level : Number.from(level).toNumber();
    operand = Number.from(operand);

    if (level === 0) return operand.add(1);
    if (level === 1) return this.add(operand);
    if (level === 2) return this.multiply(operand);
    if (level === 3) return this.power(operand);
    return this.arrow(level - 2, operand);
  }
}


// ── Static Constants ────────────────────────────────────────────

Number.ZERO         = Number.zero();
Number.ONE          = Number.one();
Number.TEN          = Number.ten();
Number.NAN          = Number.nan();
Number.INFINITY     = Number.positiveInfinity();
Number.NEG_INFINITY = Number.negativeInfinity();
Number.MAX_LAYERS   = MAX_LAYERS;
Number.MAX_RECURSION = MAX_RECURSION;

module.exports = Number;
