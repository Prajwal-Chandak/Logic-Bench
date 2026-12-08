import { ICDefinition } from '../types/circuit';
import {
  ic7400, ic7402, ic7404, ic7405, ic7408, ic7410, ic7411,
  ic7414, ic7420, ic7421, ic7427, ic7430, ic7432, ic7438,
  ic7486, ic7485, ic74138, ic74139, ic74151, ic74153, ic7447, ic7483
} from './icModels/combinational';
import {
  ic7474, ic7476, ic7490, ic7493, ic7495, ic74121,
  ic74163, ic74191, ic74193, ic74194
} from './icModels/sequential';

export const ALL_ICS: ICDefinition[] = [
  // Combinational
  ic7400,
  ic7402,
  ic7404,
  ic7405,
  ic7408,
  ic7410,
  ic7411,
  ic7414,
  ic7420,
  ic7421,
  ic7427,
  ic7430,
  ic7432,
  ic7438,
  ic7486,
  ic7483,
  ic7485,
  ic74138,
  ic74139,
  ic74151,
  ic74153,
  ic7447,

  // Sequential
  ic7474,
  ic7476,
  ic7490,
  ic7493,
  ic7495,
  ic74121,
  ic74163,
  ic74191,
  ic74193,
  ic74194,
];

export const IC_MAP = new Map<string, ICDefinition>();
for (const ic of ALL_ICS) {
  IC_MAP.set(ic.id, ic);
  if (ic.aliases) {
    for (const alias of ic.aliases) {
      IC_MAP.set(alias.toLowerCase(), ic);
    }
  }
}

export const getICDefinition = (idOrName: string): ICDefinition | undefined => {
  if (!idOrName) return undefined;
  return IC_MAP.get(idOrName) || IC_MAP.get(idOrName.toLowerCase());
};

export const searchICs = (query: string): ICDefinition[] => {
  if (!query) return ALL_ICS;
  const q = query.toLowerCase().trim();
  return ALL_ICS.filter(ic => 
    ic.id.toLowerCase().includes(q) ||
    ic.name.toLowerCase().includes(q) ||
    ic.description.toLowerCase().includes(q) ||
    (ic.aliases && ic.aliases.some(a => a.toLowerCase().includes(q)))
  );
};
