import { readFileSync } from "node:fs";

const firstLine = readFileSync(process.argv[2], "utf8").split("\n")[0] ?? "";
const valid = /^(feat|fix|docs|test|refactor)(\([a-z-]+\))?: .+/;
// Git crea estos mensajes solo al integrar o revertir; no llevan prefijo.
const generatedByGit = /^(Merge|Revert) /;

if (!valid.test(firstLine) && !generatedByGit.test(firstLine)) {
  console.error(`Mensaje rechazado: "${firstLine}"`);
  console.error("Usa <tipo>(<área>): <qué cambia>, con tipo feat, fix, docs, test o refactor.");
  process.exit(1);
}
