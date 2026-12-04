// Node runs this module in tests and at build time. The static site receives
// only its compiled validator, with no Node imports or runtime code generation.
import { readFileSync } from "node:fs";
import { Ajv } from "ajv";
import standalone from "ajv/dist/standalone/index.js";

const schema = new URL("../content/schemas/practice-results-v1.schema.json", import.meta.url);
const ajv = new Ajv({ ownProperties: true, code: { source: true, esm: true } });
export const validate = ajv.compile(JSON.parse(readFileSync(schema, "utf8")));

export function browserValidator() {
  return standalone.default(ajv, validate);
}
