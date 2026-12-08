import type { FieldId } from '../types';

// Free-text answers (Arabic or English) are matched to one of the lab "lenses".
const PATTERNS: Array<[FieldId, RegExp]> = [
  ['health', /(health|medic|nurs|pharm|bio|doctor|dent|clinic|science|chem|صح|طب|تمريض|صيدل|أحياء|احياء|علوم|كيمياء|مختبر)/i],
  ['it', /(\bit\b|computer|software|program|cyber|data|\bai\b|web|تقنية|حاسب|برمج|معلومات|ذكاء|سيبر|بيانات)/i],
  ['engineering', /(engineer|physic|math|mechanic|electr|civil|هندس|فيزياء|رياضيات|ميكانيك|كهرباء)/i],
  ['business', /(business|manage|market|financ|account|econom|admin|إدارة|ادارة|أعمال|اعمال|تسويق|محاسب|مالي|اقتصاد)/i],
];

export function inferField(text: string): FieldId | null {
  const value = text.trim();
  if (!value) return null;
  for (const [id, re] of PATTERNS) if (re.test(value)) return id;
  return 'other';
}
