import type { LabId } from '../types';

export const LAB_ORDER: LabId[] = ['builder', 'pcr', 'detective', 'crispr'];

export const FACT_KEYS = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8'] as const;

export const FACT_ROTATE_MS = 8000;

/** Template strands are written 5′→3′; `gaps` are indexes on the partner strand the visitor fills. */
export const BUILDER_LEVELS: { template: string; gaps: number[] | 'all' }[] = [
  { template: 'ATCGGA', gaps: [1, 2, 5] },
  { template: 'GATTCGCA', gaps: 'all' },
];

export const PCR_MAX_GUIDED_CYCLES = 5;
export const PCR_FAST_FORWARD_CYCLES = 30;

export type SampleId = 'A' | 'B' | 'C';

export const DETECTIVE_ROUNDS: { reference: string; samples: Record<SampleId, string>; match: SampleId }[] = [
  {
    reference: 'ATGCCTAG',
    samples: { A: 'ATGACTGG', B: 'ATGCCTAG', C: 'TTGCGAAG' },
    match: 'B',
  },
  {
    reference: 'GATTACAGCCTA',
    samples: { A: 'GATTACTGCCTA', B: 'CATGACTGCATA', C: 'GATTACAGCCTA' },
    match: 'C',
  },
];

/**
 * CRISPR scenario (top strand, 5′→3′): 2-base flank + 20-base target (protospacer) + PAM (TGG) + 2-base flank.
 * Cas9 cuts 3 bases upstream of the PAM, i.e. between target positions 17 and 18.
 */
export const CRISPR = {
  flank5: 'CA',
  target: 'GTCACCTTGGAGTTCAGCAT',
  pam: 'TGG',
  flank3: 'AC',
  cutAfterTarget: 17,
  guides: [
    { rna: 'GUCACGUUGGAGAUCAGCUU', kind: 'mismatch' as const, mismatches: 3 },
    { rna: 'GUCACCUUGGAGUUCAGCAU', kind: 'correct' as const, mismatches: 0 },
    { rna: 'AUGCUGAACUCCAAGGUGAC', kind: 'wrongStrand' as const, mismatches: 0 },
  ],
  /** NHEJ outcome: 2 bases lost right after the cut. */
  nhejDeleted: 2,
  /** HDR outcome: the template replaces the 2 bases after the cut with these. */
  hdrReplacement: 'TG',
};
