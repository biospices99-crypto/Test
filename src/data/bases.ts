import type { Base, Nucleotide } from '../types';

export const BASES: Base[] = ['A', 'T', 'C', 'G'];

export const COMPLEMENT: Record<Base, Base> = { A: 'T', T: 'A', C: 'G', G: 'C' };

export const BASE_HEX: Record<Nucleotide, string> = {
  A: '#E69F00',
  T: '#56B4E9',
  C: '#F0E442',
  G: '#CC79A7',
  U: '#19B388',
};

export const BASE_BG: Record<Nucleotide, string> = {
  A: 'bg-base-A',
  T: 'bg-base-T',
  C: 'bg-base-C',
  G: 'bg-base-G',
  U: 'bg-base-U',
};

/** Hydrogen bonds between a base pair: A–T has 2, C–G has 3. */
export const hydrogenBonds = (base: Base) => (base === 'A' || base === 'T' ? 2 : 3);

export const toBases = (seq: string) => seq.split('') as Base[];
