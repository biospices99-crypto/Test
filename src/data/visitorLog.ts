import type { LabId } from '../types';

export interface VisitorRecord {
  id: string;
  name: string;
  field: string;
  labs: LabId[];
  points: number;
  /** total active time across completed labs, in seconds */
  seconds: number;
  at: string;
}

const KEY = 'molecular-lab-visitors-v1';
const MAX_TEXT = 60;
const MAX_RECORDS = 2000;

export const clean = (s: string) => s.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, MAX_TEXT);

export function readLog(): VisitorRecord[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(parsed) ? (parsed as VisitorRecord[]) : [];
  } catch {
    return [];
  }
}

function write(records: VisitorRecord[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(records.slice(-MAX_RECORDS)));
  } catch {
    /* storage unavailable (private mode / full): the log is best-effort */
  }
}

export function addVisitor(name: string, field: string): string {
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  write([...readLog(), { id, name: clean(name), field: clean(field), labs: [], points: 0, seconds: 0, at: new Date().toISOString() }]);
  return id;
}

export function updateVisitor(id: string, labs: LabId[], points: number, seconds: number) {
  write(readLog().map((r) => (r.id === id ? { ...r, labs, points, seconds } : r)));
}

export function clearLog() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

// Spreadsheet apps run cells starting with = + - @ as formulas: prefix them with an apostrophe.
const cell = (v: string | number) => {
  const s = String(v);
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

export function toCsv(records: VisitorRecord[]): string {
  const rows = [['name', 'field', 'labs', 'points', 'seconds', 'time'], ...records.map((r) => [r.name, r.field, r.labs.join('|'), r.points, r.seconds ?? 0, r.at])];
  return rows.map((row) => row.map(cell).join(',')).join('\n');
}
