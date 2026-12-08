import { LogicValue } from '../types/circuit';

export const isHigh = (v: LogicValue | undefined): boolean => v === '1';
export const isLow = (v: LogicValue | undefined): boolean => v === '0';
export const isFloating = (v: LogicValue | undefined): boolean => v === 'Z' || v === undefined;
export const isUnknown = (v: LogicValue | undefined): boolean => v === 'X';

// Resolves multiple drivers on a single wire/net
export const resolveNet = (drivers: LogicValue[]): LogicValue => {
  if (drivers.length === 0) return 'Z';
  
  let has0 = false;
  let has1 = false;
  let hasX = false;
  let hasZ = false;

  for (const d of drivers) {
    if (d === '0') has0 = true;
    else if (d === '1') has1 = true;
    else if (d === 'X') hasX = true;
    else if (d === 'Z') hasZ = true;
  }

  // Conflict if both 0 and 1 are driving the net (e.g., short circuit / bus contention)
  if (has0 && has1) return 'X';
  if (hasX) return 'X';
  if (has1) return '1';
  if (has0) return '0';
  return 'Z';
};

// Standard Gate Logic Functions supporting 4-state logic
export const logicNot = (a: LogicValue): LogicValue => {
  if (a === '1') return '0';
  if (a === '0') return '1';
  return 'X';
};

export const logicAnd = (a: LogicValue, b: LogicValue): LogicValue => {
  if (a === '0' || b === '0') return '0';
  if (a === '1' && b === '1') return '1';
  return 'X';
};

export const logicAndMultiple = (...inputs: LogicValue[]): LogicValue => {
  if (inputs.some(x => x === '0')) return '0';
  if (inputs.every(x => x === '1')) return '1';
  return 'X';
};

export const logicOr = (a: LogicValue, b: LogicValue): LogicValue => {
  if (a === '1' || b === '1') return '1';
  if (a === '0' && b === '0') return '0';
  return 'X';
};

export const logicOrMultiple = (...inputs: LogicValue[]): LogicValue => {
  if (inputs.some(x => x === '1')) return '1';
  if (inputs.every(x => x === '0')) return '0';
  return 'X';
};

export const logicNand = (a: LogicValue, b: LogicValue): LogicValue => {
  return logicNot(logicAnd(a, b));
};

export const logicNandMultiple = (...inputs: LogicValue[]): LogicValue => {
  return logicNot(logicAndMultiple(...inputs));
};

export const logicNor = (a: LogicValue, b: LogicValue): LogicValue => {
  return logicNot(logicOr(a, b));
};

export const logicNorMultiple = (...inputs: LogicValue[]): LogicValue => {
  return logicNot(logicOrMultiple(...inputs));
};

export const logicXor = (a: LogicValue, b: LogicValue): LogicValue => {
  if ((a === '0' && b === '1') || (a === '1' && b === '0')) return '1';
  if ((a === '0' && b === '0') || (a === '1' && b === '1')) return '0';
  return 'X';
};

export const logicXnor = (a: LogicValue, b: LogicValue): LogicValue => {
  return logicNot(logicXor(a, b));
};

// Edge detection helpers
export const isRisingEdge = (prev: LogicValue | undefined, curr: LogicValue | undefined): boolean => {
  return prev === '0' && curr === '1';
};

export const isFallingEdge = (prev: LogicValue | undefined, curr: LogicValue | undefined): boolean => {
  return prev === '1' && curr === '0';
};
