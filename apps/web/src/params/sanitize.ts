type Rules = { negative: boolean; integer: boolean };

/** Deja solo lo que puede formar un número válido para el campo. Los rangos los revisa el esquema. */
export function sanitize(raw: string, { negative, integer }: Rules): string {
  const minus = negative && raw.trimStart().startsWith("-") ? "-" : "";
  const [head = "", ...rest] = raw
    .replace(/,/g, ".")
    .replace(/[^\d.]/g, "")
    .split(".");
  if (integer || rest.length === 0) return minus + head;
  return `${minus}${head}.${rest.join("")}`;
}
