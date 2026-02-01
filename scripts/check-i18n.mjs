/* scripts/check-i18n.mjs */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const MESSAGES_DIR = path.join(ROOT, "src", "messages");
const LOCALES = ["de", "en", "ru"];

function readJson(filePath) {
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw);
  } catch (e) {
    throw new Error(`Failed to read/parse JSON: ${filePath}\n${String(e)}`);
  }
}

/** Flatten nested object into dot-keys:
 * { a: { b: "x" } } -> ["a.b"]
 * Arrays are treated as leaf values (required full array exists).
 */
function flattenKeys(obj, prefix = "") {
  const out = [];
  if (obj == null) return out;

  const isPlainObject =
      typeof obj === "object" && !Array.isArray(obj) && Object.prototype.toString.call(obj) === "[object Object]";

  if (!isPlainObject) {
    // leaf
    if (prefix) out.push(prefix);
    return out;
  }

  for (const key of Object.keys(obj)) {
    const val = obj[key];
    const next = prefix ? `${prefix}.${key}` : key;

    const isObj =
        val != null &&
        typeof val === "object" &&
        !Array.isArray(val) &&
        Object.prototype.toString.call(val) === "[object Object]";

    if (isObj) {
      out.push(...flattenKeys(val, next));
    } else {
      out.push(next);
    }
  }
  return out;
}

function getValueByPath(obj, dotPath) {
  const parts = dotPath.split(".");
  let cur = obj;
  for (const p of parts) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = cur[p];
  }
  return cur;
}

function uniqSorted(arr) {
  return Array.from(new Set(arr)).sort((a, b) => a.localeCompare(b));
}

function diffKeys(baseKeys, otherKeys) {
  const base = new Set(baseKeys);
  const other = new Set(otherKeys);

  const missing = [];
  const extra = [];

  for (const k of base) {
    if (!other.has(k)) missing.push(k);
  }
  for (const k of other) {
    if (!base.has(k)) extra.push(k);
  }

  return { missing: missing.sort(), extra: extra.sort() };
}

function formatList(title, list) {
  if (!list.length) return "";
  const lines = list.map((k) => `  - ${k}`).join("\n");
  return `\n${title} (${list.length}):\n${lines}\n`;
}

function checkEmptyStrings(locale, messages, keys) {
  const empty = [];
  for (const k of keys) {
    const v = getValueByPath(messages, k);
    if (typeof v === "string" && v.trim() === "") empty.push(k);
  }
  if (!empty.length) return "";
  return formatList(`[${locale}] EMPTY STRING VALUES`, empty);
}

function main() {
  // 1) Load all messages
  const data = {};
  for (const loc of LOCALES) {
    const file = path.join(MESSAGES_DIR, `${loc}.json`);
    if (!fs.existsSync(file)) {
      console.error(`❌ Missing messages file: ${file}`);
      process.exit(1);
    }
    data[loc] = readJson(file);
  }

  // 2) Flatten keys
  const keys = {};
  for (const loc of LOCALES) {
    keys[loc] = uniqSorted(flattenKeys(data[loc]));
  }

  // 3) Use DE as baseline (can be changed)
  const baseLocale = "de";
  const baseKeys = keys[baseLocale];

  let hasErrors = false;
  let report = "";

  report += `\n=== i18n CHECK (${LOCALES.join(", ")}) ===\n`;
  report += `Baseline locale: ${baseLocale}\n`;
  report += `Baseline key count: ${baseKeys.length}\n`;

  // 4) Compare others vs baseline
  for (const loc of LOCALES) {
    if (loc === baseLocale) continue;

    const { missing, extra } = diffKeys(baseKeys, keys[loc]);

    if (missing.length || extra.length) hasErrors = true;

    report += `\n--- Compare ${loc} vs ${baseLocale} ---\n`;
    report += `Keys in ${loc}: ${keys[loc].length}\n`;
    report += formatList(`[${loc}] MISSING KEYS`, missing);
    report += formatList(`[${loc}] EXTRA KEYS`, extra);

    // optional: empty strings check (only for keys existing in this locale)
    report += checkEmptyStrings(loc, data[loc], keys[loc]);
  }

  // 5) Also check baseline empties (optional)
  report += checkEmptyStrings(baseLocale, data[baseLocale], baseKeys);

  if (hasErrors) {
    console.error(report);
    console.error("❌ i18n check failed (missing/extra keys found).");
    process.exit(1);
  } else {
    console.log(report);
    console.log("✅ i18n check passed (keys match across locales).");
    process.exit(0);
  }
}

main();