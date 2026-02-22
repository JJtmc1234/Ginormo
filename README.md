# Ginormo.js

A surpassing big number library for JavaScript. Supports numbers from standard floats all the way up to Extended Hyper-E notation (E100#^#100 = Godgahlah).

Zero dependencies.

## Installation

```bash
npm install ginormo
```

## Quick Start

```javascript
const { Number, HyperEExpression, ArrayNotation, FGH, a } = require("ginormo");

// Standard numbers
const x = new Number(42);
const y = new Number("5e3");       // 5000
const z = new Number("7.483e383"); // 7.483 × 10^383

// Tower notation with mantissa
const big = new Number("ee100");   // 10^(10^100) = googolplex
const huge = new Number("5ee100"); // 5 × 10^(10^100)
const tower = new Number("eee1");  // 10^(10^10) = 10^^3

// Named constants (1000+)
const googol = a("googol");       // 10^100
const godgahlah = a("godgahlah"); // E100#^#100
```

## E-Notation

Each leading `e` represents one level of 10^:

| Notation | Meaning | Value |
|----------|---------|-------|
| `e100` | 10^100 | googol |
| `ee100` | 10^(10^100) | googolplex |
| `eee100` | 10^(10^(10^100)) | googolduplex |
| `5e3` | 5 × 10^3 | 5000 |
| `7.483e383` | 7.483 × 10^383 | large scientific |
| `5ee100` | 5 × 10^(10^100) | just above googolplex |

## Number Class

The core class stores numbers as sign/layer/magnitude:

- **Layer 0**: raw float (e.g. 42, 5000, 1e100)
- **Layer 1**: log10 of the value (e.g. 10^383)
- **Layer 2+**: iterated log10 (e.g. 10^(10^100))

### Creating Numbers

```javascript
new Number(42)
new Number("1e100")
new Number("ee100")
new Number("5ee100")
Number.fromComponents(1, 2, 100) // sign=1, layer=2, mag=100
```

### Arithmetic

```javascript
const a = new Number(100);
const b = new Number(50);

a.add(b)          // 150       (also: a.add(50))
a.subtract(b)     // 50        (alias: a.sub(b))
a.multiply(b)     // 5000      (alias: a.mul(b))
a.divide(b)       // 2         (alias: a.div(b))
a.modulo(b)       // 0         (alias: a.mod(b))
a.power(3)        // 1000000   (alias: a.pow(3))
```

### Comparison

```javascript
a.equals(b)              // false   (alias: a.eq(b))
a.greaterThan(b)         // true    (alias: a.gt(b))
a.lessThan(b)            // false   (alias: a.lt(b))
a.greaterThanOrEqual(b)  // true    (alias: a.gte(b))
a.lessThanOrEqual(b)     // false   (alias: a.lte(b))
a.compareTo(b)           // 1 (positive = a > b)
Number.max(a, b)         // a
Number.min(a, b)         // b
```

### Math Functions

```javascript
a.squareRoot()     // 10        (alias: a.sqrt())
a.logarithm10()    // 2         (alias: a.log10())
a.logarithm(2)     // ~6.644    (alias: a.log(2))
a.naturalLog()     // ~4.605    (alias: a.ln())
a.exponential()    // e^100     (alias: a.exp())
a.floor()
a.ceil()
a.round()
a.absoluteValue()  // |a|       (alias: a.abs())
a.negate()         // -a
```

### Hyperoperators

```javascript
const n = new Number(2);

n.tetrate(3)          // 2^^3 = 2^(2^2) = 16
n.tetrate(4)          // 2^^4 = 2^(2^(2^2)) = 65536
n.pentate(2)          // 2^^^2 = 2^^2 = 4
n.pentate(3)          // 2^^^3 = 2^^(2^^2) = 65536
n.hexate(2)           // 2^^^^2 = 4
n.arrow(1, 10)        // 2↑10 = 1024
n.arrow(2, 3)         // 2↑↑3 = 16
n.hyperOperation(3, 3) // H_3(2,3) = 2^3 = 8
```

### Checks

```javascript
a.isZero()
a.isPositive()
a.isNegative()
a.isFinite()
a.isInfinite()
a.isNaN()
a.isInteger()
```

### Output

```javascript
a.toNumber()              // JavaScript number (may lose precision)
a.toString()              // human-readable string
a.toExponential(3)        // "1.000e+2"
```

## HyperEExpression

Extended Hyper-E notation for numbers beyond what e-towers can represent:

```javascript
const googol = new HyperEExpression("E100");         // 10^100
const gplex  = new HyperEExpression("E100#2");       // 10^(10^100)
const grangol = new HyperEExpression("E100#100");    // E100#100
const gugold = new HyperEExpression("E100##100");    // E100##100
const throogol = new HyperEExpression("E100###100"); // E100###100
const godgahlah = new HyperEExpression("E100#^#100"); // E100#^#100

gugold.evaluate()       // Evaluate to a GNumber (with step limit)
gugold.toGinormoNumber() // Convert to Number
gugold.toString()       // "E100##100"
gugold.compareTo(grangol) // 1 (gugold > grangol)
```

### Notation Guide

| Notation | Name | Meaning |
|----------|------|---------|
| `E100` | googol | 10^100 |
| `E100#2` | googolplex | E(E100) = 10^(10^100) |
| `E100#n` | - | n iterations of E |
| `E100##n` | (double hyperion) | E100#(E100#(...n times)) |
| `E100###n` | (triple hyperion) | nested double hyperions |
| `E100#^#n` | (meta-hyperion) | the limit — n-fold hyperion nesting |

## ArrayNotation

Bowers-style linear array notation for up to 5 entries:

```javascript
const arr = new ArrayNotation([3, 3, 2]);  // {3, 3, 2} = 3↑↑3 = 7625597484987
const arr2 = ArrayNotation.of(3, 3, 3);   // {3, 3, 3} = 3↑↑↑3

arr.evaluate()        // Evaluate to a GNumber
arr.toGinormoNumber() // Convert to Number
arr.toString()        // "{3, 3, 2}"
arr.length()          // 3
arr.get(0)            // 3
```

### Array Rules

| Array | Operation | Example |
|-------|-----------|---------|
| `{a, b}` | a^b | {2, 10} = 1024 |
| `{a, b, c}` | a ↑^c b | {3, 3, 2} = 3↑↑3 |
| `{a, b, c, d}` | beyond chained arrows | {3, 3, 3, 3} |
| `{a, b, c, d, e}` | far beyond | {3, 3, 3, 3, 3} |

## Fast-Growing Hierarchy

Map ordinals to rapidly growing functions:

```javascript
const { Ordinal } = require("ginormo");

const f0 = new FGH(Ordinal.zero(), 5);      // f_0(5) = 6
const f1 = new FGH(Ordinal.finite(1), 5);   // f_1(5) = 10
const f2 = new FGH(Ordinal.finite(2), 3);   // f_2(3) = 24
const fw = new FGH(Ordinal.omega(), 3);     // f_ω(3) = f_3(3)

f2.evaluate()        // Evaluate to a Number
f2.toGinormoNumber() // Convert to Number
f2.toString()        // "f_2(3)"
```

### Ordinals

```javascript
Ordinal.zero()          // 0
Ordinal.finite(5)       // 5
Ordinal.omega()         // ω
Ordinal.omegaPlusN(1)   // ω + 1
Ordinal.omegaTimesN(2)  // ω·2
Ordinal.omegaPower(2)   // ω^2
Ordinal.epsilonZero()   // ε₀

// Parse from strings
FGH.parseOrdinal("w")    // ω
FGH.parseOrdinal("w^2")  // ω^2
FGH.parseOrdinal("e0")   // ε₀
```

## Named Constants

Access 1000+ named numbers via the `a()` function:

```javascript
const { a } = require("ginormo");

a("zero")          // 0
a("one")           // 1
a("googol")        // 10^100
a("googolplex")    // 10^(10^100)
a("million")       // 1000000
a("pi")            // 3.14159...
a("avogadro")      // 6.022e23
a("godgahlah")     // E100#^#100
```

Constants span from everyday numbers to the incomprehensibly large:

- SI prefixes (yocto to quetta)
- Small integers, primes, factorials
- Powers of 2, 3, 5, 7, 10
- Named -illions (million through centillion)
- -illion plex/duplex/triplex variants
- Tetration series (10^^2 through 10^^10)
- Googological numbers (googol, googolplex, giggol, etc.)
- Hyper-E numbers (greagol, gugold, throogol, godgahlah)
- Physical constants (speed of light, Planck's constant, etc.)

## License

MIT
