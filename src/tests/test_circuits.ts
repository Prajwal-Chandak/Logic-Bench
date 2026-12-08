import { runSimulation } from '../simulation/engine';
import { getICDefinition } from '../simulation/icRegistry';
import { ICInstance, Wire } from '../types/circuit';

declare const process: { exit: (code: number) => void };

console.log('================================================================');
console.log('LOGICBENCH AUTOMATED VERIFICATION TEST SUITE (12 Mandatory Tests)');
console.log('================================================================\n');

let passCount = 0;
let failCount = 0;

function assert(condition: boolean, testName: string, details?: string) {
  if (condition) {
    console.log(`✅ [PASS] ${testName}`);
    passCount++;
  } else {
    console.error(`❌ [FAIL] ${testName}`);
    if (details) console.error(`   Details: ${details}`);
    failCount++;
  }
}

// -------------------------------------------------------------
// Test 1: AND gate using IC 7408
// -------------------------------------------------------------
console.log('--- Test 1: IC 7408 Quad 2-Input AND Gate ---');
const ic7408 = getICDefinition('7408');
assert(!!ic7408, 'IC 7408 registered');

const testCases7408 = [
  { a: '0', b: '0', expected: '0' },
  { a: '0', b: '1', expected: '0' },
  { a: '1', b: '0', expected: '0' },
  { a: '1', b: '1', expected: '1' },
];

for (const tc of testCases7408) {
  const res = ic7408!.evaluate({ 1: tc.a as any, 2: tc.b as any }, {}, {}, true);
  assert(
    res.outputs[3] === tc.expected,
    `7408 Gate 1: ${tc.a} AND ${tc.b} -> ${res.outputs[3]} (expected ${tc.expected})`
  );
}

// -------------------------------------------------------------
// Test 2: NAND gate using IC 7400
// -------------------------------------------------------------
console.log('\n--- Test 2: IC 7400 Quad 2-Input NAND Gate ---');
const ic7400 = getICDefinition('7400');
assert(!!ic7400, 'IC 7400 registered');

const testCases7400 = [
  { a: '0', b: '0', expected: '1' },
  { a: '0', b: '1', expected: '1' },
  { a: '1', b: '0', expected: '1' },
  { a: '1', b: '1', expected: '0' },
];

for (const tc of testCases7400) {
  const res = ic7400!.evaluate({ 1: tc.a as any, 2: tc.b as any }, {}, {}, true);
  assert(
    res.outputs[3] === tc.expected,
    `7400 Gate 1: ${tc.a} NAND ${tc.b} -> ${res.outputs[3]} (expected ${tc.expected})`
  );
}

// -------------------------------------------------------------
// Test 3: Full Adder using Multiple ICs (7486 XOR + 7408 AND + 7432 OR)
// -------------------------------------------------------------
console.log('\n--- Test 3: Multi-IC Full Adder (7486 + 7408 + 7432) ---');
const fullAdderBases: (ICInstance | null)[] = [
  { id: 'ic0', baseIndex: 0, icType: '7486', state: {} },
  { id: 'ic1', baseIndex: 1, icType: '7408', state: {} },
  { id: 'ic2', baseIndex: 2, icType: '7432', state: {} }
];

const fullAdderWires: Wire[] = [
  // VCC and GND connections
  { id: 'w1', from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 14 }, color: 'red' },
  { id: 'w2', from: { type: 'VCC', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 14 }, color: 'red' },
  { id: 'w3', from: { type: 'VCC', terminalIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 2, pinNumber: 14 }, color: 'red' },
  { id: 'w4', from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 7 }, color: 'black' },
  { id: 'w5', from: { type: 'GND', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 7 }, color: 'black' },
  { id: 'w6', from: { type: 'GND', terminalIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 2, pinNumber: 7 }, color: 'black' },
  // A to 7486 pin 1 & 7408 pin 1
  { id: 'w7', from: { type: 'INPUT_PORT', portIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 1 }, color: 'blue' },
  { id: 'w8', from: { type: 'INPUT_PORT', portIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 1 }, color: 'blue' },
  // B to 7486 pin 2 & 7408 pin 2
  { id: 'w9', from: { type: 'INPUT_PORT', portIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 2 }, color: 'blue' },
  { id: 'w10', from: { type: 'INPUT_PORT', portIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 2 }, color: 'blue' },
  // (A XOR B) from 7486 pin 3 to 7486 pin 4 & 7408 pin 4
  { id: 'w11', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 4 }, color: 'yellow' },
  { id: 'w12', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, to: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 4 }, color: 'yellow' },
  // Cin to 7486 pin 5 & 7408 pin 5
  { id: 'w13', from: { type: 'INPUT_PORT', portIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 5 }, color: 'purple' },
  { id: 'w14', from: { type: 'INPUT_PORT', portIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 5 }, color: 'purple' },
  // Sum out from 7486 pin 6 to OUT0
  { id: 'w15', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 6 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: 'green' },
  // Carry outputs: 7408 pin 3 to 7432 pin 1, 7408 pin 6 to 7432 pin 2
  { id: 'w16', from: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 3 }, to: { type: 'IC_PIN', icBaseIndex: 2, pinNumber: 1 }, color: 'orange' },
  { id: 'w17', from: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 6 }, to: { type: 'IC_PIN', icBaseIndex: 2, pinNumber: 2 }, color: 'orange' },
  // Carry out from 7432 pin 3 to OUT1
  { id: 'w18', from: { type: 'IC_PIN', icBaseIndex: 2, pinNumber: 3 }, to: { type: 'OUTPUT_PORT', portIndex: 1 }, color: 'green' },
];

for (let a = 0; a <= 1; a++) {
  for (let b = 0; b <= 1; b++) {
    for (let cin = 0; cin <= 1; cin++) {
      const expectedSum = (a ^ b ^ cin) ? '1' : '0';
      const expectedCout = ((a & b) | (cin & (a ^ b))) ? '1' : '0';

      const inSwitches = Array(16).fill(false);
      inSwitches[0] = Boolean(a);
      inSwitches[1] = Boolean(b);
      inSwitches[2] = Boolean(cin);

      const simRes = runSimulation({
        powerOn: true,
        inputSwitches: inSwitches,
        clockSignal: '0',
        manualPulseSignal: '0',
        icBases: fullAdderBases,
        wires: fullAdderWires
      });

      const actualSum = simRes.outputPortStates[0];
      const actualCout = simRes.outputPortStates[1];

      assert(
        actualSum === expectedSum && actualCout === expectedCout,
        `Full Adder [A=${a}, B=${b}, Cin=${cin}]: Sum=${actualSum} (exp ${expectedSum}), Cout=${actualCout} (exp ${expectedCout})`
      );
    }
  }
}

// -------------------------------------------------------------
// Test 4: Multiplexer using IC 74151
// -------------------------------------------------------------
console.log('\n--- Test 4: IC 74151 8-to-1 Multiplexer ---');
const ic74151 = getICDefinition('74151');
assert(!!ic74151, 'IC 74151 registered');

// Test selecting each channel D0 to D7
for (let ch = 0; ch < 8; ch++) {
  const inputs: Record<number, any> = {
    7: '0', // G strobe = 0 (enabled)
    11: (ch & 1) ? '1' : '0', // A
    10: (ch & 2) ? '1' : '0', // B
    9: (ch & 4) ? '1' : '0',  // C
  };
  const dataPins = [4, 3, 2, 1, 15, 14, 13, 12];
  // Set all channels to 0 except the target channel = 1
  for (let i = 0; i < 8; i++) {
    inputs[dataPins[i]] = i === ch ? '1' : '0';
  }

  const res = ic74151!.evaluate(inputs, {}, {}, true);
  assert(
    res.outputs[5] === '1' && res.outputs[6] === '0',
    `74151 Channel D${ch} Selected -> Y=1, W=0`
  );
}

// -------------------------------------------------------------
// Test 5: Decoder using IC 74138
// -------------------------------------------------------------
console.log('\n--- Test 5: IC 74138 3-to-8 Decoder ---');
const ic74138 = getICDefinition('74138');
assert(!!ic74138, 'IC 74138 registered');

const outPins138 = [15, 14, 13, 12, 11, 10, 9, 7]; // Y0..Y7 (Active LOW)
for (let addr = 0; addr < 8; addr++) {
  const inputs: Record<number, any> = {
    6: '1', // G1 = 1
    4: '0', // G2A = 0
    5: '0', // G2B = 0
    1: (addr & 1) ? '1' : '0', // A
    2: (addr & 2) ? '1' : '0', // B
    3: (addr & 4) ? '1' : '0', // C
  };

  const res = ic74138!.evaluate(inputs, {}, {}, true);
  const targetPin = outPins138[addr];
  const targetVal = res.outputs[targetPin];
  // All other pins should be '1'
  let otherPinsHigh = true;
  for (const p of outPins138) {
    if (p !== targetPin && res.outputs[p] !== '1') {
      otherPinsHigh = false;
    }
  }

  assert(
    targetVal === '0' && otherPinsHigh,
    `74138 Address ${addr}: Output Y${addr} (Pin ${targetPin}) is LOW (0), others HIGH (1)`
  );
}

// -------------------------------------------------------------
// Test 6: D Flip-Flop using IC 7474
// -------------------------------------------------------------
console.log('\n--- Test 6: IC 7474 Dual D Flip-Flop (Edge-Triggered) ---');
const ic7474 = getICDefinition('7474');
assert(!!ic7474, 'IC 7474 registered');

// Test clock rising edge: D=1 on clock 0->1
let dffState = ic7474!.createInitialState!();
const dffRes1 = ic7474!.evaluate(
  { 1: '1', 4: '1', 2: '1', 3: '1' }, // PRE=1, CLR=1, D=1, CLK=1
  dffState,
  { 3: '0' }, // Previous CLK was 0 (Rising edge)
  true
);
assert(
  dffRes1.outputs[5] === '1' && dffRes1.outputs[6] === '0',
  `7474 Rising edge with D=1 -> Q=1, Q_BAR=0`
);

// Test clock rising edge: D=0 on clock 0->1
dffState = dffRes1.nextState;
const dffRes2 = ic7474!.evaluate(
  { 1: '1', 4: '1', 2: '0', 3: '1' },
  dffState,
  { 3: '0' },
  true
);
assert(
  dffRes2.outputs[5] === '0' && dffRes2.outputs[6] === '1',
  `7474 Rising edge with D=0 -> Q=0, Q_BAR=1`
);

// Test asynchronous CLEAR (pin 1 = 0)
const dffClear = ic7474!.evaluate(
  { 1: '0', 4: '1', 2: '1', 3: '0' },
  dffRes1.nextState,
  {},
  true
);
assert(
  dffClear.outputs[5] === '0' && dffClear.outputs[6] === '1',
  `7474 Asynchronous CLEAR overrides clock -> Q=0, Q_BAR=1`
);

// -------------------------------------------------------------
// Test 7: J-K Flip-Flop using IC 7476
// -------------------------------------------------------------
console.log('\n--- Test 7: IC 7476 Dual J-K Flip-Flop (Falling-Edge Triggered) ---');
const ic7476 = getICDefinition('7476');
assert(!!ic7476, 'IC 7476 registered');

// Set: J=1, K=0 on falling clock edge (1->0)
let jkState = ic7476!.createInitialState!();
const jkResSet = ic7476!.evaluate(
  { 2: '1', 3: '1', 4: '1', 16: '0', 1: '0' }, // PRE=1, CLR=1, J=1, K=0, CLK=0
  jkState,
  { 1: '1' }, // Previous clock was 1 (Falling edge)
  true
);
assert(
  jkResSet.outputs[15] === '1',
  `7476 J=1, K=0 on falling edge -> Q=1`
);

// Toggle: J=1, K=1 on next falling clock edge
const jkResToggle = ic7476!.evaluate(
  { 2: '1', 3: '1', 4: '1', 16: '1', 1: '0' },
  jkResSet.nextState,
  { 1: '1' },
  true
);
assert(
  jkResToggle.outputs[15] === '0',
  `7476 J=1, K=1 on falling edge -> Q toggled from 1 to 0`
);

// -------------------------------------------------------------
// Test 8: 4-Bit Binary Counter using IC 7493
// -------------------------------------------------------------
console.log('\n--- Test 8: IC 7493 4-Bit Binary Ripple Counter ---');
const ic7493 = getICDefinition('7493');
assert(!!ic7493, 'IC 7493 registered');

let counterBases: (ICInstance | null)[] = [
  { id: 'cnt0', baseIndex: 0, icType: '7493', state: ic7493!.createInitialState!() }
];

let counterWires: Wire[] = [
  { id: 'cw1', from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 5 }, color: 'red' },
  { id: 'cw2', from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 10 }, color: 'black' },
  { id: 'cw3', from: { type: 'GND', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 2 }, color: 'black' },
  { id: 'cw4', from: { type: 'GND', terminalIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, color: 'black' },
  // Cascade QA (pin 12) to CKB (pin 1)
  { id: 'cw5', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 12 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 1 }, color: 'purple' },
  // Clock to CKA (pin 14)
  { id: 'cw6', from: { type: 'CLOCK_GEN', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 14 }, color: 'yellow' },
  // Outputs QA..QD to OUT0..OUT3
  { id: 'cw7', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 12 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: 'green' },
  { id: 'cw8', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 9 }, to: { type: 'OUTPUT_PORT', portIndex: 1 }, color: 'green' },
  { id: 'cw9', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 8 }, to: { type: 'OUTPUT_PORT', portIndex: 2 }, color: 'green' },
  { id: 'cw10', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 11 }, to: { type: 'OUTPUT_PORT', portIndex: 3 }, color: 'green' },
];

// Run 16 clock cycles (each cycle is 1 -> 0 falling transition)
let binaryCountCorrect = true;
for (let cycle = 1; cycle <= 16; cycle++) {
  // Rising phase
  runSimulation({
    powerOn: true,
    inputSwitches: Array(16).fill(false),
    clockSignal: '1',
    manualPulseSignal: '0',
    icBases: counterBases,
    wires: counterWires
  });

  // Falling phase (active clock edge)
  const simFalling = runSimulation({
    powerOn: true,
    inputSwitches: Array(16).fill(false),
    clockSignal: '0',
    manualPulseSignal: '0',
    icBases: counterBases,
    wires: counterWires
  });

  const expectedVal = cycle % 16;
  const qa = simFalling.outputPortStates[0] === '1' ? 1 : 0;
  const qb = simFalling.outputPortStates[1] === '1' ? 1 : 0;
  const qc = simFalling.outputPortStates[2] === '1' ? 1 : 0;
  const qd = simFalling.outputPortStates[3] === '1' ? 1 : 0;
  const actualVal = qa + (qb << 1) + (qc << 2) + (qd << 3);

  if (actualVal !== expectedVal) {
    binaryCountCorrect = false;
    console.error(`Cycle ${cycle}: Expected ${expectedVal}, got ${actualVal}`);
  }
}
assert(binaryCountCorrect, '7493 4-Bit Binary Counter counts accurately from 0 to 15');

// -------------------------------------------------------------
// Test 9: BCD Decade Counter using IC 7490
// -------------------------------------------------------------
console.log('\n--- Test 9: IC 7490 BCD Decade Counter ---');
const ic7490 = getICDefinition('7490');
assert(!!ic7490, 'IC 7490 registered');

let decadeBases: (ICInstance | null)[] = [
  { id: 'dec0', baseIndex: 0, icType: '7490', state: ic7490!.createInitialState!() }
];

let decadeWires: Wire[] = [
  { id: 'dw1', from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 5 }, color: 'red' },
  { id: 'dw2', from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 10 }, color: 'black' },
  { id: 'dw3', from: { type: 'GND', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 2 }, color: 'black' },
  { id: 'dw4', from: { type: 'GND', terminalIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, color: 'black' },
  { id: 'dw5', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 12 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 1 }, color: 'purple' },
  { id: 'dw6', from: { type: 'CLOCK_GEN', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 14 }, color: 'yellow' },
  { id: 'dw7', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 12 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: 'green' },
  { id: 'dw8', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 9 }, to: { type: 'OUTPUT_PORT', portIndex: 1 }, color: 'green' },
  { id: 'dw9', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 8 }, to: { type: 'OUTPUT_PORT', portIndex: 2 }, color: 'green' },
  { id: 'dw10', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 11 }, to: { type: 'OUTPUT_PORT', portIndex: 3 }, color: 'green' },
];

let decadeCountCorrect = true;
for (let cycle = 1; cycle <= 20; cycle++) {
  runSimulation({
    powerOn: true,
    inputSwitches: Array(16).fill(false),
    clockSignal: '1',
    manualPulseSignal: '0',
    icBases: decadeBases,
    wires: decadeWires
  });

  const simFalling = runSimulation({
    powerOn: true,
    inputSwitches: Array(16).fill(false),
    clockSignal: '0',
    manualPulseSignal: '0',
    icBases: decadeBases,
    wires: decadeWires
  });

  const expectedVal = cycle % 10;
  const qa = simFalling.outputPortStates[0] === '1' ? 1 : 0;
  const qb = simFalling.outputPortStates[1] === '1' ? 1 : 0;
  const qc = simFalling.outputPortStates[2] === '1' ? 1 : 0;
  const qd = simFalling.outputPortStates[3] === '1' ? 1 : 0;
  const actualVal = qa + (qb << 1) + (qc << 2) + (qd << 3);

  if (actualVal !== expectedVal) {
    decadeCountCorrect = false;
    console.error(`7490 Cycle ${cycle}: Expected ${expectedVal}, got ${actualVal}`);
  }
}
assert(decadeCountCorrect, '7490 Decade Counter counts 0-9 and resets on 10th clock');

// -------------------------------------------------------------
// Test 10: 4-Bit Bidirectional Universal Shift Register using IC 74194
// -------------------------------------------------------------
console.log('\n--- Test 10: IC 74194 4-Bit Universal Shift Register ---');
const ic74194 = getICDefinition('74194');
assert(!!ic74194, 'IC 74194 registered');

// Parallel Load Mode: S1=1, S0=1, Inputs A=1, B=0, C=1, D=1
let srState = ic74194!.createInitialState!();
const loadRes = ic74194!.evaluate(
  { 1: '1', 9: '1', 10: '1', 3: '1', 4: '0', 5: '1', 6: '1', 11: '1' }, // S1=1, S0=1, CLK=1
  srState,
  { 11: '0' }, // Rising edge
  true
);
assert(
  loadRes.outputs[15] === '1' && loadRes.outputs[14] === '0' && loadRes.outputs[13] === '1' && loadRes.outputs[12] === '1',
  `74194 Parallel Load -> QA=1, QB=0, QC=1, QD=1`
);

// Shift Right Mode: S1=0, S0=1, SR_SER = 0
const shiftRightRes = ic74194!.evaluate(
  { 1: '1', 9: '1', 10: '0', 2: '0', 11: '1' }, // Shift Right
  loadRes.nextState,
  { 11: '0' },
  true
);
// After shift right with 0: QA=0, QB=1, QC=0, QD=1
assert(
  shiftRightRes.outputs[15] === '0' && shiftRightRes.outputs[14] === '1' && shiftRightRes.outputs[13] === '0' && shiftRightRes.outputs[12] === '1',
  `74194 Shift Right -> QA=0, QB=1, QC=0, QD=1`
);

// -------------------------------------------------------------
// Test 11: 4-Bit Magnitude Comparator using IC 7485
// -------------------------------------------------------------
console.log('\n--- Test 11: IC 7485 4-Bit Magnitude Comparator ---');
const ic7485 = getICDefinition('7485');
assert(!!ic7485, 'IC 7485 registered');

// Test A=9 (1001), B=5 (0101) -> A > B
const cmpGt = ic7485!.evaluate(
  { 3: '1', 10: '1', 12: '0', 13: '0', 15: '1', 9: '1', 11: '0', 14: '1', 1: '0' },
  {},
  {},
  true
);
assert(
  cmpGt.outputs[5] === '1' && cmpGt.outputs[6] === '0' && cmpGt.outputs[7] === '0',
  '7485 Word A (9) > Word B (5) -> A>B=1, A=B=0, A<B=0'
);

// Test A=4 (0100), B=4 (0100) -> A = B
const cmpEq = ic7485!.evaluate(
  { 3: '1', 10: '0', 12: '0', 13: '1', 15: '0', 9: '0', 11: '0', 14: '1', 1: '0' },
  {},
  {},
  true
);
assert(
  cmpEq.outputs[5] === '0' && cmpEq.outputs[6] === '1' && cmpEq.outputs[7] === '0',
  '7485 Word A (4) == Word B (4) -> A>B=0, A=B=1, A<B=0'
);

// -------------------------------------------------------------
// Test 12: 4-Bit Parallel-Access Shift Register using IC 7495
// -------------------------------------------------------------
console.log('\n--- Test 12: IC 7495 4-Bit Parallel-Access Shift Register ---');
const ic7495 = getICDefinition('7495');
assert(!!ic7495 && !!getICDefinition('74LS95'), 'IC 7495 / 74LS95 registered');

let sr95State = ic7495!.createInitialState!();

// 1. Rising edge on CLK2 with MODE=1 should NOT trigger load (falling-edge triggered)
const sr95RisingIgnored = ic7495!.evaluate(
  { 6: '1', 2: '1', 3: '0', 4: '1', 5: '1', 8: '1', 9: '0' },
  sr95State,
  { 8: '0', 9: '0' },
  true
);
assert(
  sr95RisingIgnored.outputs[13] === '0' &&
  sr95RisingIgnored.outputs[12] === '0' &&
  sr95RisingIgnored.outputs[11] === '0' &&
  sr95RisingIgnored.outputs[10] === '0',
  '7495 Ignores rising edge on CLK2 (remains 0000)'
);

// 2. Parallel Load: MODE=1, A=1, B=0, C=1, D=1 on CLK2 falling edge (1 -> 0)
const sr95Load = ic7495!.evaluate(
  { 6: '1', 2: '1', 3: '0', 4: '1', 5: '1', 8: '0', 9: '0' },
  sr95RisingIgnored.nextState,
  { 8: '1', 9: '0' },
  true
);
assert(
  sr95Load.outputs[13] === '1' &&
  sr95Load.outputs[12] === '0' &&
  sr95Load.outputs[11] === '1' &&
  sr95Load.outputs[10] === '1',
  '7495 Parallel Load (MODE=1, CLK2 falling) -> QA=1, QB=0, QC=1, QD=1'
);

// 3. With MODE=1, falling edge on CLK1 should be inhibited
const sr95Clk1Inhibit = ic7495!.evaluate(
  { 6: '1', 1: '0', 2: '0', 3: '0', 4: '0', 5: '0', 8: '0', 9: '0' },
  sr95Load.nextState,
  { 8: '0', 9: '1' },
  true
);
assert(
  sr95Clk1Inhibit.outputs[13] === '1' &&
  sr95Clk1Inhibit.outputs[12] === '0' &&
  sr95Clk1Inhibit.outputs[11] === '1' &&
  sr95Clk1Inhibit.outputs[10] === '1',
  '7495 MODE=1 inhibits CLK1 falling edge (holds 1011)'
);

// 4. Shift Right: MODE=0, SER=0, CLK1 falling edge (1 -> 0) -> 0,1,0,1
const sr95ShiftRight = ic7495!.evaluate(
  { 6: '0', 1: '0', 8: '0', 9: '0' },
  sr95Clk1Inhibit.nextState,
  { 8: '0', 9: '1' },
  true
);
assert(
  sr95ShiftRight.outputs[13] === '0' &&
  sr95ShiftRight.outputs[12] === '1' &&
  sr95ShiftRight.outputs[11] === '0' &&
  sr95ShiftRight.outputs[10] === '1',
  '7495 Shift Right (MODE=0, SER=0, CLK1 falling) -> QA=0, QB=1, QC=0, QD=1'
);

// 5. Full Simulation: Shift Left via external feedback (QD->C, QC->B, QB->A, IN0->D, MODE=1, CLK2)
const sr95Bases: (ICInstance | null)[] = [
  {
    id: 'sr95_sim',
    baseIndex: 0,
    icType: '7495',
    state: { qa: '1', qb: '0', qc: '1', qd: '0', lastClk1: '0', lastClk2: '0' }
  }
];
const sr95ShiftLeftWires: Wire[] = [
  { id: 'w95_vcc', from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 14 }, color: 'red' },
  { id: 'w95_gnd', from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 7 }, color: 'black' },
  // MODE = 1 (VCC)
  { id: 'w95_mode', from: { type: 'VCC', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 6 }, color: 'red' },
  // External shift-left feedback: QD(10)->C(4), QC(11)->B(3), QB(12)->A(2), IN0->D(5)
  { id: 'w95_fb1', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 10 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 4 }, color: 'orange' },
  { id: 'w95_fb2', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 11 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, color: 'orange' },
  { id: 'w95_fb3', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 12 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 2 }, color: 'orange' },
  { id: 'w95_sl', from: { type: 'INPUT_PORT', portIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 5 }, color: 'blue' },
  // Clock -> CLK2(8)
  { id: 'w95_clk2', from: { type: 'CLOCK_GEN', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 8 }, color: 'yellow' },
  // Outputs QA..QD -> OUT0..OUT3
  { id: 'w95_qa', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 13 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: 'green' },
  { id: 'w95_qb', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 12 }, to: { type: 'OUTPUT_PORT', portIndex: 1 }, color: 'green' },
  { id: 'w95_qc', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 11 }, to: { type: 'OUTPUT_PORT', portIndex: 2 }, color: 'green' },
  { id: 'w95_qd', from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 10 }, to: { type: 'OUTPUT_PORT', portIndex: 3 }, color: 'green' },
];

const sr95Switches = Array(16).fill(false);
sr95Switches[0] = true; // Shift-left serial input D = 1

// Clock HIGH phase
runSimulation({
  powerOn: true,
  inputSwitches: sr95Switches,
  clockSignal: '1',
  manualPulseSignal: '0',
  icBases: sr95Bases,
  wires: sr95ShiftLeftWires
});

// Clock FALLING phase: initial QA=1, QB=0, QC=1, QD=0 -> Shift Left with D=1 gives QA=0, QB=1, QC=0, QD=1
const sr95ShiftLeftSim = runSimulation({
  powerOn: true,
  inputSwitches: sr95Switches,
  clockSignal: '0',
  manualPulseSignal: '0',
  icBases: sr95Bases,
  wires: sr95ShiftLeftWires
});

assert(
  sr95ShiftLeftSim.outputPortStates[0] === '0' &&
  sr95ShiftLeftSim.outputPortStates[1] === '1' &&
  sr95ShiftLeftSim.outputPortStates[2] === '0' &&
  sr95ShiftLeftSim.outputPortStates[3] === '1',
  '7495 Full-Circuit Shift Left via external feedback (1010 -> 0101 with D=1)'
);

console.log('\n================================================================');
console.log(`TEST RESULTS: ${passCount} PASSED, ${failCount} FAILED`);
console.log('================================================================');

if (failCount > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
