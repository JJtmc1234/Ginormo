"use strict";

// ── Fast-Growing Hierarchy (FGH) ──────────────────────────────────
//
// A mathematical framework mapping ordinal numbers to rapidly
// growing functions f_α : N → N.
//
// Definition:
//   f_0(n)     = n + 1                    (successor)
//   f_{α+1}(n) = f_α^n(n)                (apply f_α n times)
//   f_α(n)     = f_{α[n]}(n)             (for limit ordinals)
//
// Where α[n] is the n-th element of the fundamental sequence for α.
//
// Growth rates:
//   f_0(n) = n + 1
//   f_1(n) = 2n
//   f_2(n) = n · 2^n
//   f_3(n) ≈ tetration level
//   f_ω(n) = f_n(n)   (diagonal jump)
//
// Sources:
//   https://googology.fandom.com/wiki/Fast-growing_hierarchy
//   https://googology.fandom.com/wiki/Introduction_to_the_fast-growing_hierarchy

const GNumber = require("./Number");


// ── Ordinal ───────────────────────────────────────────────────────

class Ordinal {

  constructor(type, value, children) {
    this.type = type;
    this.value = value || 0;
    this.children = children || [];
  }


  // ── Factory Methods ───────────────────────────────────────────

  static zero() {
    return new Ordinal("finite", 0);
  }

  static finite(n) {
    return new Ordinal("finite", n);
  }

  static omega() {
    return new Ordinal("omega", 0);
  }

  static omegaPower(exponent) {
    if (typeof exponent === "number") {
      exponent = Ordinal.finite(exponent);
    }
    return new Ordinal("omega_power", 0, [exponent]);
  }

  static omegaTimesN(n) {
    return new Ordinal("omega_times_n", n);
  }

  static omegaPlusN(n) {
    return new Ordinal("omega_plus_n", n);
  }

  static epsilonZero() {
    return new Ordinal("epsilon_zero", 0);
  }


  // ── Classification ────────────────────────────────────────────

  isZero() {
    return this.type === "finite" && this.value === 0;
  }

  isFiniteOrdinal() {
    return this.type === "finite";
  }

  isLimitOrdinal() {
    if (this.type === "finite") return false;

    // ω, ω·n, ω^α, and ε₀ are all limit ordinals
    if (this.type === "omega") return true;
    if (this.type === "omega_times_n") return true;
    if (this.type === "omega_power") return true;
    if (this.type === "epsilon_zero") return true;

    return false;
  }

  isSuccessorOrdinal() {
    if (this.type === "finite" && this.value > 0) return true;
    if (this.type === "omega_plus_n") return true;
    return false;
  }


  // ── Predecessor (for successor ordinals) ──────────────────────

  predecessor() {
    if (this.type === "finite" && this.value > 0) {
      return Ordinal.finite(this.value - 1);
    }

    if (this.type === "omega_plus_n" && this.value > 0) {
      if (this.value === 1) return Ordinal.omega();
      return Ordinal.omegaPlusN(this.value - 1);
    }

    return Ordinal.zero();
  }


  // ── Fundamental Sequences ─────────────────────────────────────
  //
  // For limit ordinals, the fundamental sequence α[n] defines
  // a strictly increasing sequence approaching α.
  //
  // Standard (Wainer) fundamental sequences:
  //   ω[n]       = n
  //   (ω·k)[n]   = ω·(k-1) + n
  //   (ω^2)[n]   = ω·n
  //   (ω^α)[n]   = ω^(α[n])   for limit α
  //   (ω^(α+1))[n] = ω^α · n
  //   ε₀[n]      = ω, ω^ω, ω^ω^ω, ... (n-fold ω tower)

  fundamentalSequence(n) {
    if (this.type === "omega") {
      return Ordinal.finite(n);
    }

    if (this.type === "omega_times_n") {
      if (this.value <= 1) return Ordinal.finite(n);

      const previousMultiple = Ordinal.omegaTimesN(this.value - 1);
      return new Ordinal("sum", 0, [previousMultiple, Ordinal.finite(n)]);
    }

    if (this.type === "omega_power") {
      const exponent = this.children[0];

      if (exponent.isFiniteOrdinal()) {
        if (exponent.value === 1) return Ordinal.finite(n);
        if (exponent.value === 2) return Ordinal.omegaTimesN(n);

        // ω^(k+1)[n] = ω^k · n
        const lowerPower = Ordinal.omegaPower(Ordinal.finite(exponent.value - 1));
        return new Ordinal("product", n, [lowerPower]);
      }

      if (exponent.type === "omega") {
        // ω^ω[n] = ω^n
        return Ordinal.omegaPower(Ordinal.finite(n));
      }

      // ω^α[n] = ω^(α[n]) for other limit ordinals
      return Ordinal.omegaPower(exponent.fundamentalSequence(n));
    }

    if (this.type === "epsilon_zero") {
      // ε₀[0] = 1, ε₀[1] = ω, ε₀[2] = ω^ω, ε₀[3] = ω^ω^ω, ...
      if (n === 0) return Ordinal.finite(1);

      let result = Ordinal.omega();
      for (let step = 1; step < n; step++) {
        result = Ordinal.omegaPower(result);
      }
      return result;
    }

    if (this.type === "sum") {
      const lastChild = this.children[this.children.length - 1];

      if (lastChild.isLimitOrdinal()) {
        const updatedChildren = [...this.children];
        updatedChildren[updatedChildren.length - 1] = lastChild.fundamentalSequence(n);
        return new Ordinal("sum", 0, updatedChildren);
      }
    }

    if (this.type === "product") {
      // (α · k)[n] = α · (k-1) + α[n]
      const baseOrdinal = this.children[0];
      return new Ordinal("sum", 0, [
        new Ordinal("product", this.value - 1, [baseOrdinal]),
        Ordinal.finite(n)
      ]);
    }

    return Ordinal.finite(n);
  }


  // ── Display ───────────────────────────────────────────────────

  toString() {
    switch (this.type) {
      case "finite":
        return String(this.value);

      case "omega":
        return "ω";

      case "omega_times_n":
        return "ω·" + this.value;

      case "omega_plus_n":
        return "ω+" + this.value;

      case "omega_power":
        return "ω^" + this.children[0].toString();

      case "epsilon_zero":
        return "ε₀";

      case "sum":
        return this.children.map(child => child.toString()).join("+");

      case "product":
        return this.children[0].toString() + "·" + this.value;

      default:
        return "?";
    }
  }
}


// ── FGH (Fast-Growing Hierarchy) ──────────────────────────────────

class FGH {

  constructor(ordinal, n) {
    // Accept ordinals as Ordinal objects, numbers, or strings
    if (typeof ordinal === "number") {
      this.ordinal = Ordinal.finite(ordinal);
    } else if (typeof ordinal === "string") {
      this.ordinal = FGH.parseOrdinal(ordinal);
    } else if (ordinal instanceof Ordinal) {
      this.ordinal = ordinal;
    } else {
      this.ordinal = Ordinal.zero();
    }

    this.n = typeof n === "number" ? n : 2;
  }


  // ── Ordinal Parsing ───────────────────────────────────────────

  static parseOrdinal(text) {
    text = text.trim();

    // Finite ordinals: "0", "1", "42"
    if (/^\d+$/.test(text)) {
      return Ordinal.finite(parseInt(text));
    }

    // Omega: "w", "ω", "omega"
    if (text === "w" || text === "ω" || text === "omega") {
      return Ordinal.omega();
    }

    // Epsilon zero: "e0", "ε₀", "epsilon0"
    if (text === "e0" || text === "ε₀" || text === "epsilon0") {
      return Ordinal.epsilonZero();
    }

    // Omega power: "w^2", "ω^ω", "omega^3"
    const powerMatch = text.match(/^(?:w|ω|omega)\^(.+)$/);
    if (powerMatch) {
      return Ordinal.omegaPower(FGH.parseOrdinal(powerMatch[1]));
    }

    // Omega times n: "w*3", "ω·5"
    const multiplyMatch = text.match(/^(?:w|ω|omega)[*·](\d+)$/);
    if (multiplyMatch) {
      return Ordinal.omegaTimesN(parseInt(multiplyMatch[1]));
    }

    // Omega plus n: "w+1", "ω+7"
    const addMatch = text.match(/^(?:w|ω|omega)\+(\d+)$/);
    if (addMatch) {
      return Ordinal.omegaPlusN(parseInt(addMatch[1]));
    }

    return Ordinal.finite(0);
  }


  // ── Evaluation ────────────────────────────────────────────────

  evaluate(maxDepth) {
    maxDepth = maxDepth || 200;
    return this.compute(this.ordinal, this.n, maxDepth);
  }

  compute(alpha, n, remainingDepth) {
    if (remainingDepth <= 0) {
      return GNumber.fromComponents(
        1,
        Math.min(n * 2, GNumber.MAX_LAYERS),
        n
      );
    }

    // f_0(n) = n + 1
    if (alpha.isZero()) {
      return new GNumber(n + 1);
    }

    // f_k(n) for small finite k
    if (alpha.isFiniteOrdinal()) {
      if (alpha.value === 1) return new GNumber(n * 2);
      if (alpha.value === 2) return new GNumber(n).mul(new GNumber(2).power(new GNumber(n)));
      if (alpha.value === 3) return new GNumber(2).tetrate(new GNumber(n));

      if (alpha.value >= 4) {
        const base = new GNumber(2);
        return base.arrow(alpha.value - 1, new GNumber(n));
      }
    }

    // f_{α+1}(n) = f_α^n(n) — apply f_α n times
    if (alpha.isSuccessorOrdinal()) {
      const predecessorOrdinal = alpha.predecessor();
      let result = new GNumber(n);

      for (let iteration = 0; iteration < n; iteration++) {
        const innerValue = Math.min(result.toNumber(), 1e15);
        const innerFGH = new FGH(predecessorOrdinal, innerValue);
        result = innerFGH.compute(predecessorOrdinal, innerValue, remainingDepth - 1);

        if (!result.isFinite()) return result;
      }

      return result;
    }

    // f_α(n) = f_{α[n]}(n) — for limit ordinals
    if (alpha.isLimitOrdinal()) {
      const sequenceElement = alpha.fundamentalSequence(n);
      return this.compute(sequenceElement, n, remainingDepth - 1);
    }

    return new GNumber(n + 1);
  }

  toGinormoNumber() {
    return this.evaluate();
  }


  // ── Utility ───────────────────────────────────────────────────

  toString() {
    return "f_" + this.ordinal.toString() + "(" + this.n + ")";
  }

  clone() {
    return new FGH(this.ordinal, this.n);
  }


  // ── Comparison ────────────────────────────────────────────────

  compareTo(other) {
    if (!(other instanceof FGH)) return NaN;

    const ordinalA = this.ordinal.toString();
    const ordinalB = other.ordinal.toString();

    if (ordinalA !== ordinalB) {
      const ordinalRanking = [
        "0", "1", "2", "3",
        "ω", "ω+1", "ω·2",
        "ω^2", "ω^ω",
        "ε₀"
      ];

      const rankA = ordinalRanking.indexOf(ordinalA);
      const rankB = ordinalRanking.indexOf(ordinalB);

      if (rankA >= 0 && rankB >= 0) return Math.sign(rankA - rankB);
      if (rankA >= 0) return -1;
      if (rankB >= 0) return 1;

      return ordinalA < ordinalB ? -1 : 1;
    }

    return Math.sign(this.n - other.n);
  }

  equals(other)      { return this.compareTo(other) === 0; }
  greaterThan(other) { return this.compareTo(other) > 0; }
  lessThan(other)    { return this.compareTo(other) < 0; }

  eq(other) { return this.equals(other); }
  gt(other) { return this.greaterThan(other); }
  lt(other) { return this.lessThan(other); }
}

FGH.Ordinal = Ordinal;

module.exports = FGH;
