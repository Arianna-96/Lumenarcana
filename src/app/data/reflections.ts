export interface Reflection {
  reflection: string;
  question: string;
}

export function parseReflection(value: unknown): Reflection | null {
  if (!value || typeof value !== "object") return null;
  const { reflection, question } = value as Partial<Reflection>;
  if (typeof reflection !== "string" || !reflection.trim()) return null;
  if (typeof question !== "string" || !question.trim()) return null;
  return { reflection: reflection.trim(), question: question.trim() };
}
