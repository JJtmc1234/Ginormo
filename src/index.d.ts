type NumberInput = GNumber | number | string;

declare class GNumber {
  sign: number;
  layer: number;
  mag: number;

  constructor(value?: NumberInput);

  static fromComponents(sign: number, layer: number, magnitude: number): GNumber;
  static from(value: NumberInput): GNumber;
  static zero(): GNumber;
  static one(): GNumber;
  static ten(): GNumber;
  static nan(): GNumber;
  static positiveInfinity(): GNumber;
  static negativeInfinity(): GNumber;
  static max(a: NumberInput, b: NumberInput): GNumber;
  static min(a: NumberInput, b: NumberInput): GNumber;

  normalize(): GNumber;
  clone(): GNumber;

  isNaN(): boolean;
  isFinite(): boolean;
  isInfinite(): boolean;
  isZero(): boolean;
  isPositive(): boolean;
  isNegative(): boolean;
  isInteger(): boolean;

  absoluteValue(): GNumber;
  abs(): GNumber;
  negate(): GNumber;

  toNumber(): number;
  toExponential(decimalPlaces?: number): string;
  toString(): string;

  compareTo(other: NumberInput): number;
  equals(other: NumberInput): boolean;
  notEquals(other: NumberInput): boolean;
  greaterThan(other: NumberInput): boolean;
  greaterThanOrEqual(other: NumberInput): boolean;
  lessThan(other: NumberInput): boolean;
  lessThanOrEqual(other: NumberInput): boolean;
  eq(other: NumberInput): boolean;
  neq(other: NumberInput): boolean;
  gt(other: NumberInput): boolean;
  gte(other: NumberInput): boolean;
  lt(other: NumberInput): boolean;
  lte(other: NumberInput): boolean;

  add(other: NumberInput): GNumber;
  subtract(other: NumberInput): GNumber;
  multiply(other: NumberInput): GNumber;
  divide(other: NumberInput): GNumber;
  modulo(other: NumberInput): GNumber;
  sub(other: NumberInput): GNumber;
  mul(other: NumberInput): GNumber;
  div(other: NumberInput): GNumber;
  mod(other: NumberInput): GNumber;

  power(exponent: NumberInput): GNumber;
  squareRoot(): GNumber;
  logarithm10(): GNumber;
  logarithm(base?: NumberInput): GNumber;
  naturalLog(): GNumber;
  exponential(): GNumber;
  pow(exponent: NumberInput): GNumber;
  sqrt(): GNumber;
  log10(): GNumber;
  log(base?: NumberInput): GNumber;
  ln(): GNumber;
  exp(): GNumber;

  floor(): GNumber;
  ceil(): GNumber;
  round(): GNumber;

  tetrate(height: number, payload?: NumberInput): GNumber;
  pentate(height: number): GNumber;
  hexate(height: number): GNumber;
  arrow(arrowCount: number, operand: NumberInput): GNumber;
  hyperOperation(level: number, operand: NumberInput): GNumber;
}

declare class HyperEExpression {
  base: number;
  arguments: number[];
  hyperionCounts: number[];

  constructor(value?: string | number | number[] | HyperEExpression | GNumber);

  static create(base: number, ...args: number[]): HyperEExpression;
  static withHyperions(args: number[], hyperionCounts: number[], base?: number): HyperEExpression;

  evaluate(maxSteps?: number): GNumber;
  applyOneStep(): HyperEExpression;
  toGinormoNumber(): GNumber;
  clone(): HyperEExpression;
  toString(): string;

  compareTo(other: HyperEExpression): number;
  equals(other: HyperEExpression): boolean;
  greaterThan(other: HyperEExpression): boolean;
  lessThan(other: HyperEExpression): boolean;
  greaterThanOrEqual(other: HyperEExpression): boolean;
  lessThanOrEqual(other: HyperEExpression): boolean;
  eq(other: HyperEExpression): boolean;
  gt(other: HyperEExpression): boolean;
  lt(other: HyperEExpression): boolean;
  gte(other: HyperEExpression): boolean;
  lte(other: HyperEExpression): boolean;
}

declare class ArrayNotation {
  entries: number[];

  constructor(entries?: number[] | string | ArrayNotation | number);

  static of(...args: number[]): ArrayNotation;

  length(): number;
  get(index: number): number;
  evaluate(maxSteps?: number): GNumber;
  applyOneStep(): ArrayNotation;
  toGinormoNumber(): GNumber;
  clone(): ArrayNotation;
  toString(): string;

  compareTo(other: ArrayNotation): number;
  equals(other: ArrayNotation): boolean;
  greaterThan(other: ArrayNotation): boolean;
  lessThan(other: ArrayNotation): boolean;
  greaterThanOrEqual(other: ArrayNotation): boolean;
  lessThanOrEqual(other: ArrayNotation): boolean;
  eq(other: ArrayNotation): boolean;
  gt(other: ArrayNotation): boolean;
  lt(other: ArrayNotation): boolean;
  gte(other: ArrayNotation): boolean;
  lte(other: ArrayNotation): boolean;
}

declare class Ordinal {
  type: string;
  value: number;
  children: Ordinal[];

  constructor(type: string, value?: number, children?: Ordinal[]);

  static zero(): Ordinal;
  static finite(n: number): Ordinal;
  static omega(): Ordinal;
  static omegaPower(exponent: number | Ordinal): Ordinal;
  static omegaTimesN(n: number): Ordinal;
  static omegaPlusN(n: number): Ordinal;
  static epsilonZero(): Ordinal;

  isZero(): boolean;
  isFiniteOrdinal(): boolean;
  isLimitOrdinal(): boolean;
  isSuccessorOrdinal(): boolean;
  predecessor(): Ordinal;
  fundamentalSequence(n: number): Ordinal;
  toString(): string;
}

declare class FGH {
  ordinal: Ordinal;
  n: number;

  constructor(ordinal: Ordinal | string | number, n?: number);

  static parseOrdinal(text: string): Ordinal;

  evaluate(maxDepth?: number): GNumber;
  toGinormoNumber(): GNumber;
  toString(): string;
  clone(): FGH;

  compareTo(other: FGH): number;
  equals(other: FGH): boolean;
  greaterThan(other: FGH): boolean;
  lessThan(other: FGH): boolean;
  eq(other: FGH): boolean;
  gt(other: FGH): boolean;
  lt(other: FGH): boolean;
}

interface ConstantEntry {
  value: string;
  description: string;
  notation?: string;
}

declare const CONSTANTS: Record<string, ConstantEntry>;

declare function a(name: string): GNumber | HyperEExpression;

export {
  GNumber as Number,
  HyperEExpression,
  ArrayNotation,
  FGH,
  Ordinal,
  CONSTANTS,
  a
};
