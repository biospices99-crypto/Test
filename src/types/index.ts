export type Lang = 'ar' | 'en';

export type LabId = 'builder' | 'pcr' | 'detective' | 'crispr';

export type Screen = 'welcome' | 'home' | LabId | 'results' | 'admin';

export type FieldId = 'business' | 'engineering' | 'it' | 'health' | 'other';

export type Base = 'A' | 'T' | 'C' | 'G';

export type Nucleotide = Base | 'U';
