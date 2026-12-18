import { formatNumber } from "../format.ts";

/** Resumen de una gráfica para lectores de pantalla. El símbolo sale del title, como "μ (media)". */
export function summary(
  kind: "Densidad" | "Acumulada",
  name: string,
  params: [title: string, value: number][],
  range: { from: number; to: number },
): string {
  const parts = params.map(([title, value]) => `${title.split(" ")[0]} ${formatNumber(value)}`);
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} y ${parts.at(-1)}` : parts[0];
  return `${kind} ${name.toLowerCase()} con ${list}, de ${formatNumber(range.from)} a ${formatNumber(range.to)}`;
}
