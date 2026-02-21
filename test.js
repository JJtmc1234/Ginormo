"use strict";

const { Number, HyperEExpression, ArrayNotation, FGH, Ordinal, CONSTANTS, a } = require("./src/index");

let passed = 0;
let failed = 0;

function test(label, fn) {
  try {
    fn();
    console.log("  PASS: " + label);
    passed++;
  } catch (error) {
    console.log("  FAIL: " + label + " — " + error.message);
    failed++;
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || "Assertion failed");
}


// ── Number Class ──────────────────────────────────────────────────

console.log("\n── Number Class ──────────────────────────────────────");

test("Create from integer", () => {
  const n = new Number(42);
  assert(n.toNumber() === 42, "Expected 42, got " + n.toNumber());
});

test("Create from float", () => {
  const n = new Number(3.14);
  assert(Math.abs(n.toNumber() - 3.14) < 0.001, "Expected ~3.14");
});

test("Create from string", () => {
  const n = new Number("1e100");
  assert(n.toNumber() === 1e100, "Should parse 1e100");
});

test("Create from negative", () => {
  const n = new Number(-5);
  assert(n.isNegative(), "Should be negative");
  assert(n.toNumber() === -5, "Expected -5");
});

test("Zero detection", () => {
  const n = new Number(0);
  assert(n.isZero(), "Should be zero");
});

test("Infinity detection", () => {
  const n = Number.positiveInfinity();
  assert(n.isInfinite(), "Should be infinite");
});

test("NaN detection", () => {
  const n = Number.nan();
  assert(n.isNaN(), "Should be NaN");
});

test("Addition of small numbers", () => {
  const result = new Number(10).add(new Number(20));
  assert(result.toNumber() === 30, "10 + 20 = 30");
});

test("Subtraction", () => {
  const result = new Number(50).subtract(new Number(20));
  assert(result.toNumber() === 30, "50 - 20 = 30");
});

test("Multiplication", () => {
  const result = new Number(6).multiply(new Number(7));
  assert(result.toNumber() === 42, "6 * 7 = 42");
});

test("Division", () => {
  const result = new Number(100).divide(new Number(4));
  assert(result.toNumber() === 25, "100 / 4 = 25");
});

test("Power", () => {
  const result = new Number(2).power(new Number(10));
  assert(result.toNumber() === 1024, "2^10 = 1024");
});

test("Comparisons", () => {
  const big = new Number(1000);
  const small = new Number(10);
  assert(big.greaterThan(small), "1000 > 10");
  assert(small.lessThan(big), "10 < 1000");
  assert(big.equals(new Number(1000)), "1000 == 1000");
});

test("Large number (ee3 = 10^1000)", () => {
  const n = new Number("ee3");
  assert(n.layer >= 1 || n.mag >= 1000, "Should be a large number");
  assert(n.toString().length > 0, "Should have a string form");
});

test("Mantissa in scientific notation (5e3 = 5000)", () => {
  const n = new Number("5e3");
  assert(Math.abs(n.toNumber() - 5000) < 1, "5e3 = 5000, got " + n.toNumber());
});

test("Mantissa in scientific notation (7.483e383)", () => {
  const n = new Number("7.483e383");
  assert(n.layer === 1, "7.483e383 should be layer 1, got " + n.layer);
  assert(Math.abs(n.mag - 383.874) < 0.001, "mag should be ~383.874, got " + n.mag);
});

test("Mantissa in tower notation (5ee100)", () => {
  const n = new Number("5ee100");
  const plain = new Number("ee100");
  assert(n.greaterThanOrEqual(plain), "5ee100 >= ee100");
});

test("e-notation layers: e100 = 10^100, ee100 = 10^(10^100)", () => {
  const e = new Number("e100");
  const googol = new Number("1e100");
  assert(e.layer === googol.layer && e.mag === googol.mag, "e100 should equal 1e100");

  const ee = new Number("ee100");
  assert(ee.layer === 2 && ee.mag === 100, "ee100 = layer 2, mag 100");
});

test("toString for various magnitudes", () => {
  assert(new Number(0).toString() === "0", "0");
  assert(new Number(42).toString() === "42", "42");
  assert(new Number(-7).toString() === "-7", "-7");
});

test("Absolute value", () => {
  const n = new Number(-42).absoluteValue();
  assert(n.toNumber() === 42, "|-42| = 42");
});

test("Logarithm base 10", () => {
  const n = new Number(1000).logarithm10();
  assert(Math.abs(n.toNumber() - 3) < 0.001, "log10(1000) = 3");
});

test("Square root", () => {
  const n = new Number(144).squareRoot();
  assert(Math.abs(n.toNumber() - 12) < 0.001, "sqrt(144) = 12");
});


// ── Hyperoperators ────────────────────────────────────────────────

console.log("\n── Hyperoperators ────────────────────────────────────");

test("Tetration: 2 ↑↑ 3 = 16", () => {
  const result = new Number(2).tetrate(new Number(3));
  assert(result.toNumber() === 16, "2↑↑3 = 2^(2^2) = 2^4 = 16");
});

test("Tetration: 2 ↑↑ 4 = 65536", () => {
  const result = new Number(2).tetrate(new Number(4));
  assert(result.toNumber() === 65536, "2↑↑4 = 65536");
});

test("Tetration: 3 ↑↑ 2 = 27", () => {
  const result = new Number(3).tetrate(new Number(2));
  assert(result.toNumber() === 27, "3↑↑2 = 3^3 = 27");
});

test("Pentation: 2 ↑↑↑ 2 = 4", () => {
  const result = new Number(2).pentate(new Number(2));
  assert(result.toNumber() === 4, "2↑↑↑2 = 2↑↑2 = 4");
});

test("Pentation: 2 ↑↑↑ 3 = 65536", () => {
  const result = new Number(2).pentate(new Number(3));
  assert(result.toNumber() === 65536, "2↑↑↑3 = 2↑↑4 = 65536");
});

test("Hexation: 2 ↑↑↑↑ 2 = 4", () => {
  const result = new Number(2).hexate(new Number(2));
  assert(result.toNumber() === 4, "2↑↑↑↑2 = 2↑↑↑2 = 4");
});

test("Arrow notation: 2 ↑^1 10 = 1024", () => {
  const result = new Number(2).arrow(1, new Number(10));
  assert(result.toNumber() === 1024, "2↑10 = 2^10 = 1024");
});

test("Hyperoperation level 3 (power)", () => {
  const result = new Number(2).hyperOperation(3, new Number(8));
  assert(result.toNumber() === 256, "H_3(2, 8) = 2^8 = 256");
});


// ── HyperEExpression ──────────────────────────────────────────────

console.log("\n── HyperEExpression ──────────────────────────────────");

test("E100 = 10^100 = googol", () => {
  const expr = new HyperEExpression("E100");
  assert(expr.arguments.length === 1, "Single argument");
  assert(expr.arguments[0] === 100, "Argument is 100");
});

test("Parse E100#2", () => {
  const expr = new HyperEExpression("E100#2");
  assert(expr.arguments.length === 2, "Two arguments");
  assert(expr.arguments[0] === 100, "First arg is 100");
  assert(expr.arguments[1] === 2, "Second arg is 2");
});

test("Parse E100##100 (gugold)", () => {
  const expr = new HyperEExpression("E100##100");
  assert(expr.arguments.length === 2, "Two arguments");
  assert(expr.hyperionCounts[0] === 2, "Double hyperion");
});

test("Parse E100###100 (throogol)", () => {
  const expr = new HyperEExpression("E100###100");
  assert(expr.hyperionCounts[0] === 3, "Triple hyperion");
});

test("toString round-trip", () => {
  const original = "E100##100";
  const expr = new HyperEExpression(original);
  assert(expr.toString() === original, "Should round-trip: " + expr.toString());
});

test("Comparison: E100#2 < E100#3", () => {
  const a = new HyperEExpression("E100#2");
  const b = new HyperEExpression("E100#3");
  assert(a.lessThan(b), "E100#2 < E100#3");
});

test("Comparison: E100##100 > E100#100", () => {
  const a = new HyperEExpression("E100##100");
  const b = new HyperEExpression("E100#100");
  assert(a.greaterThan(b), "E100##100 > E100#100");
});

test("Evaluate E6 = 10^6 = 1000000", () => {
  const expr = new HyperEExpression("E6");
  const result = expr.evaluate();
  assert(result.toNumber() === 1000000, "E6 = 10^6 = 1000000");
});


// ── ArrayNotation ─────────────────────────────────────────────────

console.log("\n── ArrayNotation ────────────────────────────────────");

test("Parse {3, 3, 2}", () => {
  const arr = new ArrayNotation("{3, 3, 2}");
  assert(arr.entries.length === 3, "3 entries");
  assert(arr.entries[0] === 3, "First entry is 3");
});

test("Parse from array", () => {
  const arr = ArrayNotation.of(10, 100, 2);
  assert(arr.entries.length === 3, "3 entries");
  assert(arr.entries[2] === 2, "Third entry is 2");
});

test("toString", () => {
  const arr = ArrayNotation.of(3, 3, 2);
  assert(arr.toString() === "{3, 3, 2}", "Should format as {3, 3, 2}");
});

test("Comparison: {3,3,2} < {3,3,3}", () => {
  const a = ArrayNotation.of(3, 3, 2);
  const b = ArrayNotation.of(3, 3, 3);
  assert(a.lessThan(b), "{3,3,2} < {3,3,3}");
});

test("Comparison: {3,3,3,3} > {3,3,3}", () => {
  const a = ArrayNotation.of(3, 3, 3, 3);
  const b = ArrayNotation.of(3, 3, 3);
  assert(a.greaterThan(b), "4 entries > 3 entries");
});

test("{2, 3} = 2^3 = 8", () => {
  const arr = ArrayNotation.of(2, 3);
  const result = arr.evaluate();
  assert(result.toNumber() === 8, "{2,3} = 8");
});


// ── FGH (Fast-Growing Hierarchy) ──────────────────────────────────

console.log("\n── Fast-Growing Hierarchy ────────────────────────────");

test("f_0(5) = 6", () => {
  const fgh = new FGH(0, 5);
  const result = fgh.evaluate();
  assert(result.toNumber() === 6, "f_0(5) = 5 + 1 = 6");
});

test("f_1(5) = 10", () => {
  const fgh = new FGH(1, 5);
  const result = fgh.evaluate();
  assert(result.toNumber() === 10, "f_1(5) = 2*5 = 10");
});

test("f_2(3) = 24", () => {
  const fgh = new FGH(2, 3);
  const result = fgh.evaluate();
  assert(result.toNumber() === 24, "f_2(3) = 3 * 2^3 = 24");
});

test("Parse ordinal string 'w' = omega", () => {
  const fgh = new FGH("w", 3);
  assert(fgh.ordinal.type === "omega", "Should parse to omega");
});

test("Parse ordinal 'w^2'", () => {
  const fgh = new FGH("w^2", 3);
  assert(fgh.ordinal.type === "omega_power", "Should parse to omega power");
});

test("Parse ordinal 'e0' = epsilon zero", () => {
  const fgh = new FGH("e0", 3);
  assert(fgh.ordinal.type === "epsilon_zero", "Should parse to epsilon zero");
});

test("toString: f_ω(3)", () => {
  const fgh = new FGH("w", 3);
  assert(fgh.toString() === "f_ω(3)", "Should display as f_ω(3)");
});

test("Comparison: f_1(3) < f_2(3)", () => {
  const a = new FGH(1, 3);
  const b = new FGH(2, 3);
  assert(a.lessThan(b), "f_1 < f_2");
});

test("Ordinal fundamental sequence: ω[3] = 3", () => {
  const omega = Ordinal.omega();
  const result = omega.fundamentalSequence(3);
  assert(result.value === 3, "ω[3] = 3");
});


// ── Constants Library ─────────────────────────────────────────────

console.log("\n── Constants Library ─────────────────────────────────");

test("Lookup 'zero' = 0", () => {
  const result = a("zero");
  assert(result.toNumber() === 0, "zero = 0");
});

test("Lookup 'one' = 1", () => {
  const result = a("one");
  assert(result.toNumber() === 1, "one = 1");
});

test("Lookup 'googol' = 1e100", () => {
  const result = a("googol");
  assert(result.layer >= 1 || result.mag >= 1e100, "googol should be 1e100");
});

test("Lookup 'pi'", () => {
  const result = a("pi");
  assert(Math.abs(result.toNumber() - 3.14159) < 0.001, "pi ≈ 3.14159");
});

test("Lookup 'avogadro'", () => {
  const result = a("avogadro");
  assert(result.toNumber() > 6e23, "avogadro > 6e23");
});

test("Lookup is case-insensitive", () => {
  const result = a("GOOGOL");
  assert(result.layer >= 1 || result.mag >= 1e100, "GOOGOL should work too");
});

test("Unknown constant throws error", () => {
  let threw = false;
  try {
    a("not-a-real-constant");
  } catch (e) {
    threw = true;
  }
  assert(threw, "Should throw for unknown constants");
});

test("Constants count >= 1000", () => {
  const count = Object.keys(CONSTANTS).length;
  assert(count >= 1000, "Expected 1000+ constants, got " + count);
});

test("Lookup 'million'", () => {
  const result = a("million");
  assert(result.toNumber() === 1e6, "million = 1e6");
});

test("Lookup 'billion'", () => {
  const result = a("billion");
  assert(result.toNumber() === 1e9, "billion = 1e9");
});

test("Lookup 'trillion'", () => {
  const result = a("trillion");
  assert(result.toNumber() === 1e12, "trillion = 1e12");
});

test("Lookup 'godgahlah'", () => {
  const result = a("godgahlah");
  assert(result !== undefined && result !== null, "godgahlah should exist");
  assert(result instanceof HyperEExpression, "godgahlah should be a HyperEExpression");
});

test("Lookup 'greagol' returns HyperEExpression with correct notation", () => {
  const result = a("greagol");
  assert(result instanceof HyperEExpression, "greagol should be a HyperEExpression");
  assert(result.toString() === "E100#100#100", "greagol = E100#100#100, got " + result.toString());
});

test("Lookup 'gugold' returns HyperEExpression", () => {
  const result = a("gugold");
  assert(result instanceof HyperEExpression, "gugold should be a HyperEExpression");
  assert(result.toString() === "E100##100", "gugold = E100##100, got " + result.toString());
});


// ── Summary ───────────────────────────────────────────────────────

console.log("\n══════════════════════════════════════════════════════");
console.log("  Results: " + passed + " passed, " + failed + " failed");
console.log("  Constants: " + Object.keys(CONSTANTS).length + " named numbers");
console.log("══════════════════════════════════════════════════════\n");

if (failed > 0) {
  process.exit(1);
}
