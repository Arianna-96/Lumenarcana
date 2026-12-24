// Split longer reflections at a sentence boundary without rewriting the AI response.
export function readingParagraphs(text: string): string[] {
  const paragraphs = text.split(/\n\s*\n/).map(line => line.trim()).filter(Boolean);
  if (paragraphs.length !== 1 || text.length < 235 || !Intl.Segmenter) return paragraphs;
  const sentences = Array.from(new Intl.Segmenter("en", { granularity: "sentence" }).segment(text));
  if (sentences.length < 3) return paragraphs;
  const centre = text.length / 2;
  const split = sentences.slice(1).reduce((a, b) =>
    Math.abs(b.index - centre) < Math.abs(a.index - centre) ? b : a
  ).index;
  return [text.slice(0, split).trimEnd(), text.slice(split).trimStart()];
}
