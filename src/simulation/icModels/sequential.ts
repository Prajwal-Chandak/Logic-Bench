import { ICDefinition, LogicValue } from '../../types/circuit';

const getPin = (inputs: Record<number, LogicValue>, pin: number): LogicValue => {
  return inputs[pin] ?? 'Z';
};

// 7474: Dual D-Type Positive-Edge-Triggered Flip-Flop with Preset and Clear
export interface State7474 {
  q1: LogicValue;
  q2: LogicValue;
  lastClk1?: LogicValue;
  lastClk2?: LogicValue;
}

export const ic7474: ICDefinition = {
  id: '7474',
  name: '74LS74 / 74HC74',
  aliases: ['7474', '74LS74', '74HC74'],
  category: 'sequential',
  pinCount: 14,
  description: 'Dual D-Type Positive-Edge-Triggered Flip-Flops with Preset and Clear',
  pins: [
    { pinNumber: 1, label: '1CLR', type: 'ENABLE', inverted: true, description: 'Direct Clear 1 (Active LOW)' },
    { pinNumber: 2, label: '1D', type: 'INPUT', description: 'Data Input 1' },
    { pinNumber: 3, label: '1CLK', type: 'CLOCK', description: 'Clock Input 1 (Rising Edge)' },
    { pinNumber: 4, label: '1PRE', type: 'ENABLE', inverted: true, description: 'Direct Preset 1 (Active LOW)' },
    { pinNumber: 5, label: '1Q', type: 'OUTPUT', description: 'Output Q1' },
    { pinNumber: 6, label: '1Q_BAR', type: 'OUTPUT', inverted: true, description: 'Complementary Output Q1' },
    { pinNumber: 7, label: 'GND', type: 'GND' },
    { pinNumber: 8, label: '2Q_BAR', type: 'OUTPUT', inverted: true, description: 'Complementary Output Q2' },
    { pinNumber: 9, label: '2Q', type: 'OUTPUT', description: 'Output Q2' },
    { pinNumber: 10, label: '2PRE', type: 'ENABLE', inverted: true, description: 'Direct Preset 2 (Active LOW)' },
    { pinNumber: 11, label: '2CLK', type: 'CLOCK', description: 'Clock Input 2 (Rising Edge)' },
    { pinNumber: 12, label: '2D', type: 'INPUT', description: 'Data Input 2' },
    { pinNumber: 13, label: '2CLR', type: 'ENABLE', inverted: true, description: 'Direct Clear 2 (Active LOW)' },
    { pinNumber: 14, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '7474',
    title: 'Dual D-Type Positive-Edge-Triggered Flip-Flop',
    family: 'TTL 74LS',
    functionSummary: 'Contains two independent D flip-flops with individual clock, data, direct preset and direct clear inputs. Triggers on LOW-to-HIGH clock transition.',
    pinCount: 14,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '14.0 ns',
    truthTable: {
      headers: ['PRE', 'CLR', 'CLK', 'D', 'Q', 'Q_BAR'],
      rows: [
        ['0', '1', 'X', 'X', '1', '0'],
        ['1', '0', 'X', 'X', '0', '1'],
        ['0', '0', 'X', 'X', '1', '1'],
        ['1', '1', 'Rising', '1', '1', '0'],
        ['1', '1', 'Rising', '0', '0', '1'],
        ['1', '1', '0 / 1 / Falling', 'X', 'Q0', 'Q0_BAR'],
      ]
    },
    pinDescriptions: [
      { pin: 3, symbol: '1CLK', description: 'Clock Input 1 (Positive-Edge Triggered)' },
      { pin: 4, symbol: '1PRE', description: 'Asynchronous Preset (Active LOW)' },
      { pin: 1, symbol: '1CLR', description: 'Asynchronous Clear (Active LOW)' },
      { pin: 2, symbol: '1D', description: 'Data Input 1' },
      { pin: 5, symbol: '1Q', description: 'True Output 1' },
      { pin: 6, symbol: '1Q_BAR', description: 'Complementary Output 1' },
      { pin: 7, symbol: 'GND', description: 'Ground (0V)' },
      { pin: 14, symbol: 'VCC', description: 'Supply (+5V)' },
    ],
    operatingNotes: ['For synchronous clocked operation, tie PRE and CLR to HIGH (+5V). Pulling PRE LOW sets Q=1; pulling CLR LOW resets Q=0.']
  },
  createInitialState: (): State7474 => ({ q1: '0', q2: '0', lastClk1: '0', lastClk2: '0' }),
  evaluate: (inputs, state: State7474 = { q1: '0', q2: '0', lastClk1: '0', lastClk2: '0' }, prevInputs = {}, isPowered = true) => {
    if (!isPowered) {
      return { outputs: { 5: 'Z', 6: 'Z', 9: 'Z', 8: 'Z' }, nextState: state };
    }

    let nextQ1 = state.q1;
    let nextQ2 = state.q2;
    let lastClk1 = state.lastClk1 ?? '0';
    let lastClk2 = state.lastClk2 ?? '0';

    // Unit 1
    const pre1 = getPin(inputs, 4);
    const clr1 = getPin(inputs, 1);
    const clk1Curr = getPin(inputs, 3);
    let outQ1: LogicValue = nextQ1;
    let outQ1Bar: LogicValue = nextQ1 === '1' ? '0' : '1';

    if (pre1 === '0' && clr1 === '1') {
      nextQ1 = '1';
      outQ1 = '1';
      outQ1Bar = '0';
    } else if (pre1 === '1' && clr1 === '0') {
      nextQ1 = '0';
      outQ1 = '0';
      outQ1Bar = '1';
    } else if (pre1 === '0' && clr1 === '0') {
      outQ1 = '1';
      outQ1Bar = '1';
    } else {
      const prev1 = (prevInputs && prevInputs[3] !== undefined) ? prevInputs[3] : lastClk1;
      if (prev1 === '0' && clk1Curr === '1') {
        const d1 = getPin(inputs, 2);
        if (d1 === '1' || d1 === '0') nextQ1 = d1;
      }
      outQ1 = nextQ1;
      outQ1Bar = nextQ1 === '1' ? '0' : '1';
    }
    lastClk1 = clk1Curr;

    // Unit 2
    const pre2 = getPin(inputs, 10);
    const clr2 = getPin(inputs, 13);
    const clk2Curr = getPin(inputs, 11);
    let outQ2: LogicValue = nextQ2;
    let outQ2Bar: LogicValue = nextQ2 === '1' ? '0' : '1';

    if (pre2 === '0' && clr2 === '1') {
      nextQ2 = '1';
      outQ2 = '1';
      outQ2Bar = '0';
    } else if (pre2 === '1' && clr2 === '0') {
      nextQ2 = '0';
      outQ2 = '0';
      outQ2Bar = '1';
    } else if (pre2 === '0' && clr2 === '0') {
      outQ2 = '1';
      outQ2Bar = '1';
    } else {
      const prev2 = (prevInputs && prevInputs[11] !== undefined) ? prevInputs[11] : lastClk2;
      if (prev2 === '0' && clk2Curr === '1') {
        const d2 = getPin(inputs, 12);
        if (d2 === '1' || d2 === '0') nextQ2 = d2;
      }
      outQ2 = nextQ2;
      outQ2Bar = nextQ2 === '1' ? '0' : '1';
    }
    lastClk2 = clk2Curr;

    return {
      outputs: { 5: outQ1, 6: outQ1Bar, 9: outQ2, 8: outQ2Bar },
      nextState: { q1: nextQ1, q2: nextQ2, lastClk1, lastClk2 }
    };
  }
};

// 7476: Dual J-K Flip-Flop with Preset and Clear (Falling Edge Triggered)
export interface State7476 {
  q1: LogicValue;
  q2: LogicValue;
  lastClk1?: LogicValue;
  lastClk2?: LogicValue;
}

export const ic7476: ICDefinition = {
  id: '7476',
  name: '74LS76 / 74HC76',
  aliases: ['7476', '74LS76', '74HC76'],
  category: 'sequential',
  pinCount: 16,
  description: 'Dual J-K Flip-Flops with Preset and Clear (Falling-Edge Triggered)',
  pins: [
    { pinNumber: 1, label: '1CLK', type: 'CLOCK', description: 'Clock Input 1 (Falling Edge)' },
    { pinNumber: 2, label: '1PRE', type: 'ENABLE', inverted: true, description: 'Direct Preset 1 (Active LOW)' },
    { pinNumber: 3, label: '1CLR', type: 'ENABLE', inverted: true, description: 'Direct Clear 1 (Active LOW)' },
    { pinNumber: 4, label: '1J', type: 'INPUT', description: 'J Data Input 1' },
    { pinNumber: 5, label: 'VCC', type: 'VCC', description: 'Positive Power Supply (+5V)' },
    { pinNumber: 6, label: '2CLK', type: 'CLOCK', description: 'Clock Input 2 (Falling Edge)' },
    { pinNumber: 7, label: '2PRE', type: 'ENABLE', inverted: true, description: 'Direct Preset 2 (Active LOW)' },
    { pinNumber: 8, label: '2CLR', type: 'ENABLE', inverted: true, description: 'Direct Clear 2 (Active LOW)' },
    { pinNumber: 9, label: '2J', type: 'INPUT', description: 'J Data Input 2' },
    { pinNumber: 10, label: '2Q_BAR', type: 'OUTPUT', inverted: true, description: 'Complementary Output Q2' },
    { pinNumber: 11, label: '2Q', type: 'OUTPUT', description: 'True Output Q2' },
    { pinNumber: 12, label: '2K', type: 'INPUT', description: 'K Data Input 2' },
    { pinNumber: 13, label: 'GND', type: 'GND', description: 'Ground (0V)' },
    { pinNumber: 14, label: '1Q_BAR', type: 'OUTPUT', inverted: true, description: 'Complementary Output Q1' },
    { pinNumber: 15, label: '1Q', type: 'OUTPUT', description: 'True Output Q1' },
    { pinNumber: 16, label: '1K', type: 'INPUT', description: 'K Data Input 1' },
  ],
  datasheet: {
    icNumber: '7476',
    title: 'Dual J-K Flip-Flop with Preset and Clear',
    family: 'TTL 74LS',
    functionSummary: 'Contains two independent J-K flip-flops. Falling-edge triggered.',
    pinCount: 16,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '15.0 ns',
    truthTable: {
      headers: ['PRE', 'CLR', 'CLK', 'J', 'K', 'Q', 'Q_BAR'],
      rows: [
        ['0', '1', 'X', 'X', 'X', '1', '0'],
        ['1', '0', 'X', 'X', 'X', '0', '1'],
        ['0', '0', 'X', 'X', 'X', '1', '1'],
        ['1', '1', 'Falling', '0', '0', 'No Change', 'No Change'],
        ['1', '1', 'Falling', '0', '1', '0', '1'],
        ['1', '1', 'Falling', '1', '0', '1', '0'],
        ['1', '1', 'Falling', '1', '1', 'Toggle', 'Toggle'],
      ]
    },
    pinDescriptions: [
      { pin: 1, symbol: '1CLK', description: 'Clock Input 1 (Triggered on Falling Edge)' },
      { pin: 2, symbol: '1PRE', description: 'Preset 1 (Active LOW)' },
      { pin: 3, symbol: '1CLR', description: 'Clear 1 (Active LOW)' },
      { pin: 4, symbol: '1J', description: 'J Input 1' },
      { pin: 16, symbol: '1K', description: 'K Input 1' },
      { pin: 15, symbol: '1Q', description: 'Q Output 1' },
      { pin: 14, symbol: '1Q_BAR', description: 'Q_BAR Output 1' },
      { pin: 5, symbol: 'VCC', description: 'Positive Power Supply (+5V)' },
      { pin: 13, symbol: 'GND', description: 'Ground (0V)' },
    ],
    operatingNotes: ['Triggers on falling (HIGH-to-LOW) clock edge. VCC=5, GND=13.']
  },
  createInitialState: (): State7476 => ({ q1: '0', q2: '0', lastClk1: '1', lastClk2: '1' }),
  evaluate: (inputs, state: State7476 = { q1: '0', q2: '0', lastClk1: '1', lastClk2: '1' }, prevInputs = {}, isPowered = true) => {
    if (!isPowered) {
      return { outputs: { 15: 'Z', 14: 'Z', 11: 'Z', 10: 'Z' }, nextState: state };
    }

    let nextQ1 = state.q1;
    let nextQ2 = state.q2;
    let lastClk1 = state.lastClk1 ?? '1';
    let lastClk2 = state.lastClk2 ?? '1';

    // Unit 1
    const pre1 = getPin(inputs, 2);
    const clr1 = getPin(inputs, 3);
    const clk1Curr = getPin(inputs, 1);
    let outQ1: LogicValue = nextQ1;
    let outQ1Bar: LogicValue = nextQ1 === '1' ? '0' : '1';

    if (pre1 === '0' && clr1 === '1') {
      nextQ1 = '1';
      outQ1 = '1';
      outQ1Bar = '0';
    } else if (pre1 === '1' && clr1 === '0') {
      nextQ1 = '0';
      outQ1 = '0';
      outQ1Bar = '1';
    } else if (pre1 === '0' && clr1 === '0') {
      outQ1 = '1';
      outQ1Bar = '1';
    } else {
      const prev1 = (prevInputs && prevInputs[1] !== undefined) ? prevInputs[1] : lastClk1;
      if (prev1 === '1' && clk1Curr === '0') {
        const j1 = getPin(inputs, 4);
        const k1 = getPin(inputs, 16);
        if (j1 === '0' && k1 === '1') nextQ1 = '0';
        else if (j1 === '1' && k1 === '0') nextQ1 = '1';
        else if (j1 === '1' && k1 === '1') nextQ1 = nextQ1 === '1' ? '0' : '1';
      }
      outQ1 = nextQ1;
      outQ1Bar = nextQ1 === '1' ? '0' : '1';
    }
    lastClk1 = clk1Curr;

    // Unit 2
    const pre2 = getPin(inputs, 7);
    const clr2 = getPin(inputs, 8);
    const clk2Curr = getPin(inputs, 6);
    let outQ2: LogicValue = nextQ2;
    let outQ2Bar: LogicValue = nextQ2 === '1' ? '0' : '1';

    if (pre2 === '0' && clr2 === '1') {
      nextQ2 = '1';
      outQ2 = '1';
      outQ2Bar = '0';
    } else if (pre2 === '1' && clr2 === '0') {
      nextQ2 = '0';
      outQ2 = '0';
      outQ2Bar = '1';
    } else if (pre2 === '0' && clr2 === '0') {
      outQ2 = '1';
      outQ2Bar = '1';
    } else {
      const prev2 = (prevInputs && prevInputs[6] !== undefined) ? prevInputs[6] : lastClk2;
      if (prev2 === '1' && clk2Curr === '0') {
        const j2 = getPin(inputs, 9);
        const k2 = getPin(inputs, 12);
        if (j2 === '0' && k2 === '1') nextQ2 = '0';
        else if (j2 === '1' && k2 === '0') nextQ2 = '1';
        else if (j2 === '1' && k2 === '1') nextQ2 = nextQ2 === '1' ? '0' : '1';
      }
      outQ2 = nextQ2;
      outQ2Bar = nextQ2 === '1' ? '0' : '1';
    }
    lastClk2 = clk2Curr;

    return {
      outputs: { 15: outQ1, 14: outQ1Bar, 11: outQ2, 10: outQ2Bar },
      nextState: { q1: nextQ1, q2: nextQ2, lastClk1, lastClk2 }
    };
  }
};

// 7490: Decade Counter (Mod-2 and Mod-5)
export interface State7490 {
  qa: number;
  mod5: number;
  lastCka?: LogicValue;
  lastCkb?: LogicValue;
}

export const ic7490: ICDefinition = {
  id: '7490',
  name: '74LS90 / 7490',
  aliases: ['7490', '74LS90', '74HC90'],
  category: 'sequential',
  pinCount: 14,
  description: 'Decade Counter (Mod-2 and Mod-5 counters)',
  pins: [
    { pinNumber: 1, label: 'CKB', type: 'CLOCK', description: 'Clock Input B (Mod-5, Falling Edge)' },
    { pinNumber: 2, label: 'R0(1)', type: 'INPUT', description: 'Reset to 0 Input 1' },
    { pinNumber: 3, label: 'R0(2)', type: 'INPUT', description: 'Reset to 0 Input 2' },
    { pinNumber: 4, label: 'NC', type: 'NC' },
    { pinNumber: 5, label: 'VCC', type: 'VCC', description: 'Supply (+5V)' },
    { pinNumber: 6, label: 'R9(1)', type: 'INPUT', description: 'Reset to 9 Input 1' },
    { pinNumber: 7, label: 'R9(2)', type: 'INPUT', description: 'Reset to 9 Input 2' },
    { pinNumber: 8, label: 'QC', type: 'OUTPUT', description: 'Output QC (Bit 2)' },
    { pinNumber: 9, label: 'QB', type: 'OUTPUT', description: 'Output QB (Bit 1)' },
    { pinNumber: 10, label: 'GND', type: 'GND', description: 'Ground (0V)' },
    { pinNumber: 11, label: 'QD', type: 'OUTPUT', description: 'Output QD (Bit 3, MSB)' },
    { pinNumber: 12, label: 'QA', type: 'OUTPUT', description: 'Output QA (Bit 0, LSB)' },
    { pinNumber: 13, label: 'NC', type: 'NC' },
    { pinNumber: 14, label: 'CKA', type: 'CLOCK', description: 'Clock Input A (Mod-2, Falling Edge)' },
  ],
  datasheet: {
    icNumber: '7490',
    title: 'Decade Counter (BCD)',
    family: 'TTL 74LS',
    functionSummary: 'Contains divide-by-two and divide-by-five counters. Wire QA (Pin 12) to CKB (Pin 1) for BCD decade counting (0-9).',
    pinCount: 14,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '16.0 ns',
    truthTable: {
      headers: ['Count', 'QD', 'QC', 'QB', 'QA'],
      rows: [
        ['0', '0', '0', '0', '0'],
        ['1', '0', '0', '0', '1'],
        ['2', '0', '0', '1', '0'],
        ['3', '0', '0', '1', '1'],
        ['4', '0', '1', '0', '0'],
        ['5', '0', '1', '0', '1'],
        ['6', '0', '1', '1', '0'],
        ['7', '0', '1', '1', '1'],
        ['8', '1', '0', '0', '0'],
        ['9', '1', '0', '0', '1'],
      ]
    },
    pinDescriptions: [
      { pin: 14, symbol: 'CKA', description: 'Clock A (Negative edge)' },
      { pin: 1, symbol: 'CKB', description: 'Clock B (Negative edge)' },
      { pin: 2, symbol: 'R0(1)', description: 'Reset to 0 input 1' },
      { pin: 3, symbol: 'R0(2)', description: 'Reset to 0 input 2' },
      { pin: 12, symbol: 'QA', description: 'Output A' },
      { pin: 9, symbol: 'QB', description: 'Output B' },
      { pin: 8, symbol: 'QC', description: 'Output C' },
      { pin: 11, symbol: 'QD', description: 'Output D' },
      { pin: 5, symbol: 'VCC', description: 'Power (+5V)' },
      { pin: 10, symbol: 'GND', description: 'Ground' },
    ],
    operatingNotes: ['Wire QA (12) to CKB (1) for 0-9 count. R0(1) and R0(2) must be grounded.']
  },
  createInitialState: (): State7490 => ({ qa: 0, mod5: 0, lastCka: '0', lastCkb: '0' }),
  evaluate: (inputs, state: State7490 = { qa: 0, mod5: 0, lastCka: '0', lastCkb: '0' }, prevInputs = {}, isPowered = true) => {
    if (!isPowered) {
      return { outputs: { 12: 'Z', 9: 'Z', 8: 'Z', 11: 'Z' }, nextState: state };
    }

    let qa = state.qa;
    let mod5 = state.mod5;
    let lastCka = state.lastCka ?? '0';
    let lastCkb = state.lastCkb ?? '0';

    const r0_1 = getPin(inputs, 2);
    const r0_2 = getPin(inputs, 3);
    const r9_1 = getPin(inputs, 6);
    const r9_2 = getPin(inputs, 7);
    const ckaCurr = getPin(inputs, 14);
    const ckbCurr = getPin(inputs, 1);

    if (r9_1 === '1' && r9_2 === '1') {
      qa = 1;
      mod5 = 4;
    } else if (r0_1 === '1' && r0_2 === '1') {
      qa = 0;
      mod5 = 0;
    } else {
      const ckaPrev = (prevInputs && prevInputs[14] !== undefined) ? prevInputs[14] : lastCka;
      const ckbPrev = (prevInputs && prevInputs[1] !== undefined) ? prevInputs[1] : lastCkb;

      // Mod-2 (CKA falling edge: 1 -> 0)
      if (ckaPrev === '1' && ckaCurr === '0') {
        qa = qa === 0 ? 1 : 0;
      }
      // Mod-5 (CKB falling edge: 1 -> 0)
      if (ckbPrev === '1' && ckbCurr === '0') {
        mod5 = (mod5 + 1) % 5;
      }
    }
    lastCka = ckaCurr;
    lastCkb = ckbCurr;

    // Standard 7490 BCD count decoding from Mod-5
    // Mod-5 states for BCD:
    // 0 -> QD=0, QC=0, QB=0
    // 1 -> QD=0, QC=0, QB=1
    // 2 -> QD=0, QC=1, QB=0
    // 3 -> QD=0, QC=1, QB=1
    // 4 -> QD=1, QC=0, QB=0
    const qb: LogicValue = (mod5 === 1 || mod5 === 3) ? '1' : '0';
    const qc: LogicValue = (mod5 === 2 || mod5 === 3) ? '1' : '0';
    const qd: LogicValue = (mod5 === 4) ? '1' : '0';

    return {
      outputs: {
        12: qa === 1 ? '1' : '0',
        9: qb,
        8: qc,
        11: qd
      },
      nextState: { qa, mod5, lastCka, lastCkb }
    };
  }
};

// 7493: 4-Bit Binary Counter (Mod-2 and Mod-8)
export interface State7493 {
  qa: number;
  mod8: number;
  lastCka?: LogicValue;
  lastCkb?: LogicValue;
}

export const ic7493: ICDefinition = {
  id: '7493',
  name: '74LS93 / 7493',
  aliases: ['7493', '74LS93', '74HC93'],
  category: 'sequential',
  pinCount: 14,
  description: '4-Bit Binary Counter (Mod-2 and Mod-8 counters)',
  pins: [
    { pinNumber: 1, label: 'CKB', type: 'CLOCK', description: 'Clock Input B (Mod-8, Falling Edge)' },
    { pinNumber: 2, label: 'R0(1)', type: 'INPUT', description: 'Reset Input 1' },
    { pinNumber: 3, label: 'R0(2)', type: 'INPUT', description: 'Reset Input 2' },
    { pinNumber: 4, label: 'NC', type: 'NC' },
    { pinNumber: 5, label: 'VCC', type: 'VCC' },
    { pinNumber: 6, label: 'NC', type: 'NC' },
    { pinNumber: 7, label: 'NC', type: 'NC' },
    { pinNumber: 8, label: 'QC', type: 'OUTPUT' },
    { pinNumber: 9, label: 'QB', type: 'OUTPUT' },
    { pinNumber: 10, label: 'GND', type: 'GND' },
    { pinNumber: 11, label: 'QD', type: 'OUTPUT' },
    { pinNumber: 12, label: 'QA', type: 'OUTPUT' },
    { pinNumber: 13, label: 'NC', type: 'NC' },
    { pinNumber: 14, label: 'CKA', type: 'CLOCK', description: 'Clock Input A (Mod-2, Falling Edge)' },
  ],
  datasheet: {
    icNumber: '7493',
    title: '4-Bit Binary Ripple Counter',
    family: 'TTL 74LS',
    functionSummary: 'Contains four flip-flops organized as a divide-by-two and divide-by-eight counter. Connecting QA (Pin 12) to CKB (Pin 1) forms a 4-bit binary counter (0-15).',
    pinCount: 14,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '16.0 ns',
    truthTable: {
      headers: ['Count (0-15)', 'QD', 'QC', 'QB', 'QA'],
      rows: [
        ['0', '0', '0', '0', '0'],
        ['1', '0', '0', '0', '1'],
        ['...', '...', '...', '...', '...'],
        ['15', '1', '1', '1', '1'],
      ]
    },
    pinDescriptions: [
      { pin: 14, symbol: 'CKA', description: 'Clock input A (Falling edge)' },
      { pin: 1, symbol: 'CKB', description: 'Clock input B (Falling edge)' },
      { pin: 2, symbol: 'R0(1)', description: 'Reset gating input 1' },
      { pin: 3, symbol: 'R0(2)', description: 'Reset gating input 2' },
      { pin: 12, symbol: 'QA', description: 'Output QA' },
      { pin: 9, symbol: 'QB', description: 'Output QB' },
      { pin: 8, symbol: 'QC', description: 'Output QC' },
      { pin: 11, symbol: 'QD', description: 'Output QD' },
      { pin: 5, symbol: 'VCC', description: 'Power (+5V)' },
      { pin: 10, symbol: 'GND', description: 'Ground' },
    ],
    operatingNotes: ['Wire QA (12) to CKB (1) for 0-15 count. R0(1) and R0(2) must be grounded.']
  },
  createInitialState: (): State7493 => ({ qa: 0, mod8: 0, lastCka: '0', lastCkb: '0' }),
  evaluate: (inputs, state: State7493 = { qa: 0, mod8: 0, lastCka: '0', lastCkb: '0' }, prevInputs = {}, isPowered = true) => {
    if (!isPowered) return { outputs: { 12: 'Z', 9: 'Z', 8: 'Z', 11: 'Z' }, nextState: state };

    let qa = state.qa;
    let mod8 = state.mod8;
    let lastCka = state.lastCka ?? '0';
    let lastCkb = state.lastCkb ?? '0';

    const r0_1 = getPin(inputs, 2);
    const r0_2 = getPin(inputs, 3);
    const ckaCurr = getPin(inputs, 14);
    const ckbCurr = getPin(inputs, 1);

    if (r0_1 === '1' && r0_2 === '1') {
      qa = 0;
      mod8 = 0;
    } else {
      const ckaPrev = (prevInputs && prevInputs[14] !== undefined) ? prevInputs[14] : lastCka;
      const ckbPrev = (prevInputs && prevInputs[1] !== undefined) ? prevInputs[1] : lastCkb;

      if (ckaPrev === '1' && ckaCurr === '0') {
        qa = qa === 0 ? 1 : 0;
      }
      if (ckbPrev === '1' && ckbCurr === '0') {
        mod8 = (mod8 + 1) % 8;
      }
    }
    lastCka = ckaCurr;
    lastCkb = ckbCurr;

    return {
      outputs: {
        12: qa === 1 ? '1' : '0',
        9: (mod8 & 1) ? '1' : '0',
        8: (mod8 & 2) ? '1' : '0',
        11: (mod8 & 4) ? '1' : '0',
      },
      nextState: { qa, mod8, lastCka, lastCkb }
    };
  }
};

// 7495: 4-Bit Parallel-Access Shift Register
export interface State7495 {
  qa: LogicValue;
  qb: LogicValue;
  qc: LogicValue;
  qd: LogicValue;
  lastClk1?: LogicValue;
  lastClk2?: LogicValue;
}

const toLogicBit = (v: LogicValue): LogicValue => {
  if (v === '1') return '1';
  if (v === 'X') return 'X';
  return '0';
};

export const ic7495: ICDefinition = {
  id: '7495',
  name: '74LS95 / 7495',
  aliases: ['7495', '7495A', '74LS95', '74LS95B', '74HC95'],
  category: 'sequential',
  pinCount: 14,
  description: '4-Bit Parallel-Access Shift Register with Mode Control & Dual Clocks',
  pins: [
    { pinNumber: 1, label: 'SER', type: 'INPUT', description: 'Serial Data Input (Shift Right when MODE=0)' },
    { pinNumber: 2, label: 'A', type: 'INPUT', description: 'Parallel Data Input A' },
    { pinNumber: 3, label: 'B', type: 'INPUT', description: 'Parallel Data Input B' },
    { pinNumber: 4, label: 'C', type: 'INPUT', description: 'Parallel Data Input C' },
    { pinNumber: 5, label: 'D', type: 'INPUT', description: 'Parallel Data Input D' },
    { pinNumber: 6, label: 'MODE', type: 'INPUT', description: 'Mode Control (0=Shift Right, 1=Parallel Load)' },
    { pinNumber: 7, label: 'GND', type: 'GND', description: 'Ground (0V)' },
    { pinNumber: 8, label: 'CLK2', type: 'CLOCK', inverted: true, description: 'Clock 2 (Parallel Load / Shift Left, Falling Edge)' },
    { pinNumber: 9, label: 'CLK1', type: 'CLOCK', inverted: true, description: 'Clock 1 (Serial Shift Right, Falling Edge)' },
    { pinNumber: 10, label: 'QD', type: 'OUTPUT', description: 'Parallel Output D (MSB)' },
    { pinNumber: 11, label: 'QC', type: 'OUTPUT', description: 'Parallel Output C' },
    { pinNumber: 12, label: 'QB', type: 'OUTPUT', description: 'Parallel Output B' },
    { pinNumber: 13, label: 'QA', type: 'OUTPUT', description: 'Parallel Output A (LSB)' },
    { pinNumber: 14, label: 'VCC', type: 'VCC', description: 'Supply (+5V)' },
  ],
  datasheet: {
    icNumber: '7495',
    title: '4-Bit Parallel-Access Shift Register',
    family: 'TTL 74LS',
    functionSummary: '4-bit shift register supporting synchronous Parallel Load (MODE=1, CLK2 falling edge), Serial Shift Right (MODE=0, CLK1 falling edge), and Shift Left via external feedback (QD->C, QC->B, QB->A) in Parallel Load mode.',
    pinCount: 14,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '18.0 ns',
    truthTable: {
      headers: ['MODE', 'CLK1', 'CLK2', 'SER', 'A B C D', 'QA+', 'QB+', 'QC+', 'QD+'],
      rows: [
        ['1', 'X', 'Falling ↓', 'X', 'a b c d', 'a', 'b', 'c', 'd (Parallel Load)'],
        ['0', 'Falling ↓', 'X', '1', 'X', '1', 'QA', 'QB', 'QC (Shift Right 1)'],
        ['0', 'Falling ↓', 'X', '0', 'X', '0', 'QA', 'QB', 'QC (Shift Right 0)'],
        ['0', '0 / 1 / ↑', 'X', 'X', 'X', 'QA', 'QB', 'QC', 'QD (Hold)'],
        ['1', 'X', '0 / 1 / ↑', 'X', 'X', 'QA', 'QB', 'QC', 'QD (Hold)'],
      ],
      notes: 'State transitions occur on the HIGH-to-LOW (falling) edge of the selected clock.'
    },
    pinDescriptions: [
      { pin: 1, symbol: 'SER', description: 'Serial data input for right-shift mode (MODE = 0)' },
      { pin: 2, symbol: 'A', description: 'Parallel data input A' },
      { pin: 3, symbol: 'B', description: 'Parallel data input B' },
      { pin: 4, symbol: 'C', description: 'Parallel data input C' },
      { pin: 5, symbol: 'D', description: 'Parallel data input D' },
      { pin: 6, symbol: 'MODE', description: 'Mode control (0 = Shift Right via CLK1, 1 = Parallel Load via CLK2)' },
      { pin: 7, symbol: 'GND', description: 'Ground (0V)' },
      { pin: 8, symbol: 'CLK2', description: 'Parallel load / left-shift clock input (Negative edge triggered)' },
      { pin: 9, symbol: 'CLK1', description: 'Right-shift serial clock input (Negative edge triggered)' },
      { pin: 10, symbol: 'QD', description: 'Parallel output D' },
      { pin: 11, symbol: 'QC', description: 'Parallel output C' },
      { pin: 12, symbol: 'QB', description: 'Parallel output B' },
      { pin: 13, symbol: 'QA', description: 'Parallel output A' },
      { pin: 14, symbol: 'VCC', description: 'Positive supply (+5V)' },
    ],
    operatingNotes: [
      'Set MODE (Pin 6) LOW for Serial Shift Right on CLK1 (Pin 9) falling edge.',
      'Set MODE (Pin 6) HIGH for Parallel Load on CLK2 (Pin 8) falling edge.',
      'For Shift Left operation: wire QD->C, QC->B, QB->A, feed serial input to D, set MODE=1, and clock CLK2.',
      'Mode control should ideally be changed while both clock inputs are LOW to avoid false clock edges in physical hardware.'
    ]
  },
  createInitialState: (): State7495 => ({
    qa: '0',
    qb: '0',
    qc: '0',
    qd: '0',
    lastClk1: '0',
    lastClk2: '0'
  }),
  evaluate: (
    inputs,
    state: State7495 = { qa: '0', qb: '0', qc: '0', qd: '0', lastClk1: '0', lastClk2: '0' },
    prevInputs = {},
    isPowered = true
  ) => {
    if (!isPowered) {
      return { outputs: { 13: 'Z', 12: 'Z', 11: 'Z', 10: 'Z' }, nextState: state };
    }

    let { qa, qb, qc, qd } = state;
    let lastClk1 = state.lastClk1 ?? '0';
    let lastClk2 = state.lastClk2 ?? '0';

    const mode = getPin(inputs, 6);
    const clk2Curr = getPin(inputs, 8);
    const clk1Curr = getPin(inputs, 9);

    const clk2Prev = (prevInputs && prevInputs[8] !== undefined) ? prevInputs[8] : lastClk2;
    const clk1Prev = (prevInputs && prevInputs[9] !== undefined) ? prevInputs[9] : lastClk1;

    if (mode === '0') {
      // Shift Right Mode on CLK1 falling edge (1 -> 0)
      if (clk1Prev === '1' && clk1Curr === '0') {
        const ser = getPin(inputs, 1);
        qd = qc;
        qc = qb;
        qb = qa;
        qa = toLogicBit(ser);
      }
    } else if (mode === '1') {
      // Parallel Load Mode on CLK2 falling edge (1 -> 0)
      if (clk2Prev === '1' && clk2Curr === '0') {
        qa = toLogicBit(getPin(inputs, 2));
        qb = toLogicBit(getPin(inputs, 3));
        qc = toLogicBit(getPin(inputs, 4));
        qd = toLogicBit(getPin(inputs, 5));
      }
    }

    lastClk1 = clk1Curr;
    lastClk2 = clk2Curr;

    return {
      outputs: { 13: qa, 12: qb, 11: qc, 10: qd },
      nextState: { qa, qb, qc, qd, lastClk1, lastClk2 }
    };
  }
};

// 74121: Monostable Multivibrator
export interface State74121 {
  pulseActive: boolean;
  pulseTimer: number;
}

export const ic74121: ICDefinition = {
  id: '74121',
  name: '74LS121 / 74121',
  category: 'sequential',
  pinCount: 14,
  description: 'Monostable Multivibrator (One-Shot)',
  pins: [
    { pinNumber: 1, label: 'Q_BAR', type: 'OUTPUT', inverted: true },
    { pinNumber: 2, label: 'NC', type: 'NC' },
    { pinNumber: 3, label: 'A1', type: 'INPUT', inverted: true, description: 'Trigger Input A1 (Active LOW)' },
    { pinNumber: 4, label: 'A2', type: 'INPUT', inverted: true, description: 'Trigger Input A2 (Active LOW)' },
    { pinNumber: 5, label: 'B', type: 'INPUT', description: 'Trigger Input B (Schmitt Trigger, Active HIGH)' },
    { pinNumber: 6, label: 'Q', type: 'OUTPUT' },
    { pinNumber: 7, label: 'GND', type: 'GND' },
    { pinNumber: 8, label: 'NC', type: 'NC' },
    { pinNumber: 9, label: 'Rint', type: 'INPUT' },
    { pinNumber: 10, label: 'Cext', type: 'INPUT' },
    { pinNumber: 11, label: 'R/C', type: 'INPUT' },
    { pinNumber: 12, label: 'NC', type: 'NC' },
    { pinNumber: 13, label: 'NC', type: 'NC' },
    { pinNumber: 14, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '74121',
    title: 'Monostable Multivibrator (One-Shot Pulse Generator)',
    family: 'TTL 74LS',
    functionSummary: 'Generates a clean output pulse of specified duration when triggered.',
    pinCount: 14,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '35.0 ns',
    truthTable: {
      headers: ['A1', 'A2', 'B', 'Output Q Response'],
      rows: [
        ['1', '1', 'X', 'Inhibited (Q = 0)'],
        ['Falling', 'X', '1', 'Output Pulse Triggered'],
      ]
    },
    pinDescriptions: [
      { pin: 3, symbol: 'A1', description: 'Trigger input A1 (Active-LOW)' },
      { pin: 5, symbol: 'B', description: 'Trigger input B (Active-HIGH)' },
      { pin: 6, symbol: 'Q', description: 'True pulse output' },
      { pin: 1, symbol: 'Q_BAR', description: 'Inverted pulse output' },
      { pin: 7, symbol: 'GND', description: 'Ground' },
      { pin: 14, symbol: 'VCC', description: 'Power (+5V)' },
    ],
    operatingNotes: ['Produces a single output pulse upon valid trigger.']
  },
  createInitialState: (): State74121 => ({ pulseActive: false, pulseTimer: 0 }),
  evaluate: (inputs, state: State74121 = { pulseActive: false, pulseTimer: 0 }, prevInputs = {}, isPowered = true) => {
    if (!isPowered) return { outputs: { 6: 'Z', 1: 'Z' }, nextState: state };

    let { pulseActive, pulseTimer } = state;
    const bCurr = getPin(inputs, 5);
    const bPrev = getPin(prevInputs, 5);
    const a1Curr = getPin(inputs, 3);
    const a2Curr = getPin(inputs, 4);

    if (bPrev === '0' && bCurr === '1' && (a1Curr === '0' || a2Curr === '0')) {
      pulseActive = true;
      pulseTimer = 3;
    } else if (pulseActive) {
      pulseTimer--;
      if (pulseTimer <= 0) pulseActive = false;
    }

    return {
      outputs: { 6: pulseActive ? '1' : '0', 1: pulseActive ? '0' : '1' },
      nextState: { pulseActive, pulseTimer }
    };
  }
};

// 74163: Synchronous 4-Bit Binary Counter with Synchronous Clear
export interface State74163 {
  count: number;
  lastClk?: LogicValue;
}

export const ic74163: ICDefinition = {
  id: '74163',
  name: '74LS163 / 74HC163',
  category: 'sequential',
  pinCount: 16,
  description: 'Synchronous 4-Bit Binary Counter with Synchronous Clear',
  pins: [
    { pinNumber: 1, label: 'CLR', type: 'ENABLE', inverted: true, description: 'Synchronous Clear (Active LOW)' },
    { pinNumber: 2, label: 'CLK', type: 'CLOCK', description: 'Clock Input (Rising Edge)' },
    { pinNumber: 3, label: 'A', type: 'INPUT', description: 'Parallel Data A' },
    { pinNumber: 4, label: 'B', type: 'INPUT', description: 'Parallel Data B' },
    { pinNumber: 5, label: 'C', type: 'INPUT', description: 'Parallel Data C' },
    { pinNumber: 6, label: 'D', type: 'INPUT', description: 'Parallel Data D' },
    { pinNumber: 7, label: 'ENP', type: 'ENABLE', description: 'Count Enable Parallel' },
    { pinNumber: 8, label: 'GND', type: 'GND' },
    { pinNumber: 9, label: 'LOAD', type: 'ENABLE', inverted: true, description: 'Parallel Load (Active LOW)' },
    { pinNumber: 10, label: 'ENT', type: 'ENABLE', description: 'Count Enable Trickle' },
    { pinNumber: 11, label: 'QD', type: 'OUTPUT' },
    { pinNumber: 12, label: 'QC', type: 'OUTPUT' },
    { pinNumber: 13, label: 'QB', type: 'OUTPUT' },
    { pinNumber: 14, label: 'QA', type: 'OUTPUT' },
    { pinNumber: 15, label: 'RCO', type: 'OUTPUT', description: 'Ripple Carry Output' },
    { pinNumber: 16, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '74163',
    title: 'Synchronous 4-Bit Binary Counter',
    family: 'TTL 74LS',
    functionSummary: 'Fully synchronous counter where flip-flops change on rising clock edge.',
    pinCount: 16,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '14.0 ns',
    truthTable: {
      headers: ['CLR', 'LOAD', 'ENP', 'ENT', 'CLK', 'Action'],
      rows: [
        ['0', 'X', 'X', 'X', 'Rising', 'Synchronous Reset (0)'],
        ['1', '1', '1', '1', 'Rising', 'Count Up'],
      ]
    },
    pinDescriptions: [
      { pin: 2, symbol: 'CLK', description: 'Positive-edge clock' },
      { pin: 1, symbol: 'CLR', description: 'Synchronous reset (Active LOW)' },
      { pin: 14, symbol: 'QA', description: 'Bit 0' },
    ],
    operatingNotes: ['Clearing is SYNCHRONOUS with rising clock edge.']
  },
  createInitialState: (): State74163 => ({ count: 0, lastClk: '0' }),
  evaluate: (inputs, state: State74163 = { count: 0, lastClk: '0' }, prevInputs = {}, isPowered = true) => {
    if (!isPowered) {
      return { outputs: { 14: 'Z', 13: 'Z', 12: 'Z', 11: 'Z', 15: 'Z' }, nextState: state };
    }

    let count = state.count;
    let lastClk = state.lastClk ?? '0';
    const clkCurr = getPin(inputs, 2);
    const prev = (prevInputs && prevInputs[2] !== undefined) ? prevInputs[2] : lastClk;

    if (prev === '0' && clkCurr === '1') {
      const clr = getPin(inputs, 1);
      const load = getPin(inputs, 9);
      const enp = getPin(inputs, 7);
      const ent = getPin(inputs, 10);

      if (clr === '0') {
        count = 0;
      } else if (load === '0') {
        const a = getPin(inputs, 3) === '1' ? 1 : 0;
        const b = getPin(inputs, 4) === '1' ? 1 : 0;
        const c = getPin(inputs, 5) === '1' ? 1 : 0;
        const d = getPin(inputs, 6) === '1' ? 1 : 0;
        count = a + (b << 1) + (c << 2) + (d << 3);
      } else if (enp === '1' && ent === '1') {
        count = (count + 1) % 16;
      }
    }
    lastClk = clkCurr;

    const ent = getPin(inputs, 10);
    const rco: LogicValue = (count === 15 && ent === '1') ? '1' : '0';

    return {
      outputs: {
        14: (count & 1) ? '1' : '0',
        13: (count & 2) ? '1' : '0',
        12: (count & 4) ? '1' : '0',
        11: (count & 8) ? '1' : '0',
        15: rco
      },
      nextState: { count, lastClk }
    };
  }
};

// 74191: Synchronous 4-Bit Up/Down Binary Counter
export interface State74191 {
  count: number;
  lastClk?: LogicValue;
}

export const ic74191: ICDefinition = {
  id: '74191',
  name: '74LS191 / 74HC191',
  category: 'sequential',
  pinCount: 16,
  description: 'Synchronous 4-Bit Up/Down Binary Counter',
  pins: [
    { pinNumber: 1, label: 'B', type: 'INPUT' },
    { pinNumber: 2, label: 'QB', type: 'OUTPUT' },
    { pinNumber: 3, label: 'QA', type: 'OUTPUT' },
    { pinNumber: 4, label: 'ENABLE', type: 'ENABLE', inverted: true, description: 'Count Enable (Active LOW)' },
    { pinNumber: 5, label: 'D/U', type: 'INPUT', description: 'Down/Up Control (0=Up, 1=Down)' },
    { pinNumber: 6, label: 'QC', type: 'OUTPUT' },
    { pinNumber: 7, label: 'QD', type: 'OUTPUT' },
    { pinNumber: 8, label: 'GND', type: 'GND' },
    { pinNumber: 9, label: 'D', type: 'INPUT' },
    { pinNumber: 10, label: 'C', type: 'INPUT' },
    { pinNumber: 11, label: 'LOAD', type: 'ENABLE', inverted: true, description: 'Asynchronous Load (Active LOW)' },
    { pinNumber: 12, label: 'MAX/MIN', type: 'OUTPUT' },
    { pinNumber: 13, label: 'RCO', type: 'OUTPUT', inverted: true },
    { pinNumber: 14, label: 'CLK', type: 'CLOCK', description: 'Clock Input (Rising Edge)' },
    { pinNumber: 15, label: 'A', type: 'INPUT' },
    { pinNumber: 16, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '74191',
    title: 'Synchronous 4-Bit Up/Down Binary Counter',
    family: 'TTL 74LS',
    functionSummary: 'Reversible up/down counter. Direction controlled by pin 5 (LOW=Up, HIGH=Down).',
    pinCount: 16,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '15.0 ns',
    truthTable: {
      headers: ['LOAD', 'ENABLE', 'D/U', 'CLK', 'Action'],
      rows: [
        ['0', 'X', 'X', 'X', 'Asynchronous Load'],
        ['1', '0', '0', 'Rising', 'Count UP'],
        ['1', '0', '1', 'Rising', 'Count DOWN'],
      ]
    },
    pinDescriptions: [
      { pin: 14, symbol: 'CLK', description: 'Positive-edge clock' },
      { pin: 5, symbol: 'D/U', description: '0=Up, 1=Down' },
    ],
    operatingNotes: ['Pin 5: 0=Up, 1=Down. Pin 4 must be LOW.']
  },
  createInitialState: (): State74191 => ({ count: 0, lastClk: '0' }),
  evaluate: (inputs, state: State74191 = { count: 0, lastClk: '0' }, prevInputs = {}, isPowered = true) => {
    if (!isPowered) {
      return { outputs: { 3: 'Z', 2: 'Z', 6: 'Z', 7: 'Z', 12: 'Z', 13: 'Z' }, nextState: state };
    }

    let count = state.count;
    let lastClk = state.lastClk ?? '0';
    const load = getPin(inputs, 11);
    const clkCurr = getPin(inputs, 14);

    if (load === '0') {
      const a = getPin(inputs, 15) === '1' ? 1 : 0;
      const b = getPin(inputs, 1) === '1' ? 1 : 0;
      const c = getPin(inputs, 10) === '1' ? 1 : 0;
      const d = getPin(inputs, 9) === '1' ? 1 : 0;
      count = a + (b << 1) + (c << 2) + (d << 3);
    } else {
      const prev = (prevInputs && prevInputs[14] !== undefined) ? prevInputs[14] : lastClk;
      if (prev === '0' && clkCurr === '1') {
        const en = getPin(inputs, 4);
        if (en === '0') {
          const du = getPin(inputs, 5);
          count = du === '1' ? (count - 1 + 16) % 16 : (count + 1) % 16;
        }
      }
    }
    lastClk = clkCurr;

    const du = getPin(inputs, 5);
    const maxMin = ((du === '0' && count === 15) || (du === '1' && count === 0)) ? '1' : '0';

    return {
      outputs: {
        3: (count & 1) ? '1' : '0',
        2: (count & 2) ? '1' : '0',
        6: (count & 4) ? '1' : '0',
        7: (count & 8) ? '1' : '0',
        12: maxMin,
        13: maxMin === '1' ? '0' : '1',
      },
      nextState: { count, lastClk }
    };
  }
};

// 74193: Synchronous 4-Bit Up/Down Binary Counter (Dual Clocks)
export interface State74193 {
  count: number;
  lastCpu?: LogicValue;
  lastCpd?: LogicValue;
}

export const ic74193: ICDefinition = {
  id: '74193',
  name: '74LS193 / 74HC193',
  aliases: ['74193', '74LS193', '74HC193'],
  category: 'sequential',
  pinCount: 16,
  description: 'Synchronous 4-Bit Up/Down Binary Counter with Dual Clocks',
  pins: [
    { pinNumber: 1, label: 'B', type: 'INPUT' },
    { pinNumber: 2, label: 'QB', type: 'OUTPUT' },
    { pinNumber: 3, label: 'QA', type: 'OUTPUT' },
    { pinNumber: 4, label: 'CPD', type: 'CLOCK', description: 'Count Down Clock (Rising Edge)' },
    { pinNumber: 5, label: 'CPU', type: 'CLOCK', description: 'Count Up Clock (Rising Edge)' },
    { pinNumber: 6, label: 'QC', type: 'OUTPUT' },
    { pinNumber: 7, label: 'QD', type: 'OUTPUT' },
    { pinNumber: 8, label: 'GND', type: 'GND' },
    { pinNumber: 9, label: 'D', type: 'INPUT' },
    { pinNumber: 10, label: 'C', type: 'INPUT' },
    { pinNumber: 11, label: 'LOAD', type: 'ENABLE', inverted: true, description: 'Parallel Load (Active LOW)' },
    { pinNumber: 12, label: 'TCU', type: 'OUTPUT', inverted: true, description: 'Carry Output (Active LOW)' },
    { pinNumber: 13, label: 'TCD', type: 'OUTPUT', inverted: true, description: 'Borrow Output (Active LOW)' },
    { pinNumber: 14, label: 'CLR', type: 'ENABLE', description: 'Asynchronous Clear (Active HIGH)' },
    { pinNumber: 15, label: 'A', type: 'INPUT' },
    { pinNumber: 16, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '74193',
    title: 'Synchronous 4-Bit Up/Down Binary Counter (Dual Clock)',
    family: 'TTL 74LS',
    functionSummary: 'Uses separate Count-Up (CPU) and Count-Down (CPD) inputs. Rising edge triggered.',
    pinCount: 16,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '14.0 ns',
    truthTable: {
      headers: ['CLR', 'LOAD', 'CPU', 'CPD', 'Action'],
      rows: [
        ['1', 'X', 'X', 'X', 'Reset to 0'],
        ['0', '1', 'Rising', '1', 'Count UP'],
        ['0', '1', '1', 'Rising', 'Count DOWN'],
      ]
    },
    pinDescriptions: [
      { pin: 5, symbol: 'CPU', description: 'Count Up Clock' },
      { pin: 4, symbol: 'CPD', description: 'Count Down Clock' },
    ],
    operatingNotes: ['When counting UP, CPD must be held HIGH. When counting DOWN, CPU must be held HIGH.']
  },
  createInitialState: (): State74193 => ({ count: 0, lastCpu: '0', lastCpd: '0' }),
  evaluate: (inputs, state: State74193 = { count: 0, lastCpu: '0', lastCpd: '0' }, prevInputs = {}, isPowered = true) => {
    if (!isPowered) {
      return { outputs: { 3: 'Z', 2: 'Z', 6: 'Z', 7: 'Z', 12: 'Z', 13: 'Z' }, nextState: state };
    }

    let count = state.count;
    let lastCpu = state.lastCpu ?? '0';
    let lastCpd = state.lastCpd ?? '0';

    const clr = getPin(inputs, 14);
    const load = getPin(inputs, 11);
    const cpuCurr = getPin(inputs, 5);
    const cpdCurr = getPin(inputs, 4);

    if (clr === '1') {
      count = 0;
    } else if (load === '0') {
      const a = getPin(inputs, 15) === '1' ? 1 : 0;
      const b = getPin(inputs, 1) === '1' ? 1 : 0;
      const c = getPin(inputs, 10) === '1' ? 1 : 0;
      const d = getPin(inputs, 9) === '1' ? 1 : 0;
      count = a + (b << 1) + (c << 2) + (d << 3);
    } else {
      const cpuPrev = (prevInputs && prevInputs[5] !== undefined) ? prevInputs[5] : lastCpu;
      const cpdPrev = (prevInputs && prevInputs[4] !== undefined) ? prevInputs[4] : lastCpd;

      if (cpuPrev === '0' && cpuCurr === '1' && (cpdCurr === '1' || cpdCurr === 'Z')) {
        count = (count + 1) % 16;
      } else if (cpdPrev === '0' && cpdCurr === '1' && (cpuCurr === '1' || cpuCurr === 'Z')) {
        count = (count - 1 + 16) % 16;
      }
    }
    lastCpu = cpuCurr;
    lastCpd = cpdCurr;

    return {
      outputs: {
        3: (count & 1) ? '1' : '0',
        2: (count & 2) ? '1' : '0',
        6: (count & 4) ? '1' : '0',
        7: (count & 8) ? '1' : '0',
        12: count === 15 ? '0' : '1',
        13: count === 0 ? '0' : '1',
      },
      nextState: { count, lastCpu, lastCpd }
    };
  }
};

// 74194: 4-Bit Bidirectional Universal Shift Register
export interface State74194 {
  qa: LogicValue;
  qb: LogicValue;
  qc: LogicValue;
  qd: LogicValue;
  lastClk?: LogicValue;
}

export const ic74194: ICDefinition = {
  id: '74194',
  name: '74LS194 / 74HC194',
  aliases: ['74194', '74LS194', '74HC194'],
  category: 'sequential',
  pinCount: 16,
  description: '4-Bit Bidirectional Universal Shift Register',
  pins: [
    { pinNumber: 1, label: 'CLR', type: 'ENABLE', inverted: true, description: 'Direct Reset (Active LOW)' },
    { pinNumber: 2, label: 'SR_SER', type: 'INPUT', description: 'Shift Right Serial Input' },
    { pinNumber: 3, label: 'A', type: 'INPUT', description: 'Parallel Data Input A' },
    { pinNumber: 4, label: 'B', type: 'INPUT', description: 'Parallel Data Input B' },
    { pinNumber: 5, label: 'C', type: 'INPUT', description: 'Parallel Data Input C' },
    { pinNumber: 6, label: 'D', type: 'INPUT', description: 'Parallel Data Input D' },
    { pinNumber: 7, label: 'SL_SER', type: 'INPUT', description: 'Shift Left Serial Input' },
    { pinNumber: 8, label: 'GND', type: 'GND' },
    { pinNumber: 9, label: 'S0', type: 'INPUT', description: 'Mode Select 0' },
    { pinNumber: 10, label: 'S1', type: 'INPUT', description: 'Mode Select 1' },
    { pinNumber: 11, label: 'CLK', type: 'CLOCK', description: 'Clock Input (Rising Edge)' },
    { pinNumber: 12, label: 'QD', type: 'OUTPUT', description: 'Parallel Output D' },
    { pinNumber: 13, label: 'QC', type: 'OUTPUT', description: 'Parallel Output C' },
    { pinNumber: 14, label: 'QB', type: 'OUTPUT', description: 'Parallel Output B' },
    { pinNumber: 15, label: 'QA', type: 'OUTPUT', description: 'Parallel Output A' },
    { pinNumber: 16, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '74194',
    title: '4-Bit Bidirectional Universal Shift Register',
    family: 'TTL 74LS',
    functionSummary: 'Features Hold (00), Shift Right (01), Shift Left (10), and Parallel Load (11) modes. Rising-edge triggered.',
    pinCount: 16,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '14.0 ns',
    truthTable: {
      headers: ['CLR', 'S1', 'S0', 'CLK', 'QA+', 'QB+', 'QC+', 'QD+'],
      rows: [
        ['0', 'X', 'X', 'X', '0', '0', '0', '0'],
        ['1', '0', '0', 'Rising', 'QA', 'QB', 'QC', 'QD (Hold)'],
        ['1', '0', '1', 'Rising', 'SR_SER', 'QA', 'QB', 'QC (Shift Right)'],
        ['1', '1', '0', 'Rising', 'QB', 'QC', 'QD', 'SL_SER (Shift Left)'],
        ['1', '1', '1', 'Rising', 'A', 'B', 'C', 'D (Parallel Load)'],
      ]
    },
    pinDescriptions: [
      { pin: 1, symbol: 'CLR', description: 'Master reset (Active LOW)' },
      { pin: 11, symbol: 'CLK', description: 'Positive edge clock' },
      { pin: 9, symbol: 'S0', description: 'Mode bit 0' },
      { pin: 10, symbol: 'S1', description: 'Mode bit 1' },
    ],
    operatingNotes: ['Modes: 00=Hold, 01=Shift Right, 10=Shift Left, 11=Parallel Load.']
  },
  createInitialState: (): State74194 => ({ qa: '0', qb: '0', qc: '0', qd: '0', lastClk: '0' }),
  evaluate: (inputs, state: State74194 = { qa: '0', qb: '0', qc: '0', qd: '0', lastClk: '0' }, prevInputs = {}, isPowered = true) => {
    if (!isPowered) {
      return { outputs: { 15: 'Z', 14: 'Z', 13: 'Z', 12: 'Z' }, nextState: state };
    }

    let { qa, qb, qc, qd } = state;
    let lastClk = state.lastClk ?? '0';
    const clr = getPin(inputs, 1);
    const clkCurr = getPin(inputs, 11);

    if (clr === '0') {
      qa = '0';
      qb = '0';
      qc = '0';
      qd = '0';
    } else {
      const prev = (prevInputs && prevInputs[11] !== undefined) ? prevInputs[11] : lastClk;
      if (prev === '0' && clkCurr === '1') {
        const s0 = getPin(inputs, 9);
        const s1 = getPin(inputs, 10);

        if (s1 === '0' && s0 === '1') {
          // Shift Right
          const sr = getPin(inputs, 2);
          qd = qc;
          qc = qb;
          qb = qa;
          qa = (sr === '1') ? '1' : '0';
        } else if (s1 === '1' && s0 === '0') {
          // Shift Left
          const sl = getPin(inputs, 7);
          qa = qb;
          qb = qc;
          qc = qd;
          qd = (sl === '1') ? '1' : '0';
        } else if (s1 === '1' && s0 === '1') {
          // Parallel Load
          qa = getPin(inputs, 3) === '1' ? '1' : '0';
          qb = getPin(inputs, 4) === '1' ? '1' : '0';
          qc = getPin(inputs, 5) === '1' ? '1' : '0';
          qd = getPin(inputs, 6) === '1' ? '1' : '0';
        }
      }
    }
    lastClk = clkCurr;

    return {
      outputs: { 15: qa, 14: qb, 13: qc, 12: qd },
      nextState: { qa, qb, qc, qd, lastClk }
    };
  }
};
