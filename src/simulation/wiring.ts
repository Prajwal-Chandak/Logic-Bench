import { ConnectionPoint, Wire } from '../types/circuit';
import { getPointKey } from './engine';

export interface PointCoord {
  x: number;
  y: number;
}

// Generates smooth cubic Bézier curve path between two 2D points with realistic sag/drape
export const generateCatenaryWirePath = (
  p1: PointCoord,
  p2: PointCoord,
  curvatureFactor = 0.35
): string => {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  // Droop increases slightly with distance to simulate gravity sag on physical jumper wires
  const sag = Math.min(Math.max(dist * curvatureFactor, 30), 120);

  // Control points pull down slightly for catenary curve effect
  const cp1x = p1.x + dx * 0.25;
  const cp1y = p1.y + Math.max(dy * 0.25, 0) + sag;

  const cp2x = p1.x + dx * 0.75;
  const cp2y = p2.y - Math.max(-dy * 0.25, 0) + sag;

  return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
};

export const WIRE_COLORS = [
  { name: 'Red', hex: '#ef4444', border: '#b91c1c', desc: 'VCC / HIGH / Power' },
  { name: 'Black', hex: '#1e293b', border: '#0f172a', desc: 'GND / Ground' },
  { name: 'Blue', hex: '#3b82f6', border: '#1d4ed8', desc: 'Logic Signals / Inputs' },
  { name: 'Green', hex: '#10b981', border: '#047857', desc: 'Outputs / Enables' },
  { name: 'Yellow', hex: '#eab308', border: '#a16207', desc: 'Clock / Control' },
  { name: 'Orange', hex: '#f97316', border: '#c2410c', desc: 'Auxiliary Data' },
  { name: 'Purple', hex: '#a855f7', border: '#7e22ce', desc: 'Sequential Interconnects' },
  { name: 'White', hex: '#f8fafc', border: '#94a3b8', desc: 'General Jumper' },
];

export const getTerminalDisplayName = (pt: ConnectionPoint): string => {
  switch (pt.type) {
    case 'INPUT_PORT':
      return `Input Switch ${pt.portIndex}`;
    case 'OUTPUT_PORT':
      return `Output LED ${pt.portIndex}`;
    case 'IC_PIN':
      return `IC Base ${(pt.icBaseIndex ?? 0) + 1} - Pin ${pt.pinNumber}`;
    case 'VCC':
      return `VCC (+5V)`;
    case 'GND':
      return `GND (0V)`;
    case 'CLOCK_GEN':
      return `Clock Generator Output`;
    case 'MANUAL_PULSE':
      return `Manual Pulse Output`;
    case 'CONST_HIGH':
      return `Constant HIGH (+5V)`;
    case 'CONST_LOW':
      return `Constant LOW (0V)`;
    case 'SEVEN_SEG_PIN':
      return `7-Seg ${(pt.displayIndex ?? 0) + 1} Pin ${pt.segment}`;
    default:
      return 'Terminal';
  }
};
