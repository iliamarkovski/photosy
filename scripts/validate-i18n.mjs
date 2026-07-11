import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const enPath = path.join(__dirname, "../lib/i18n/en.json");
const bgPath = path.join(__dirname, "../lib/i18n/bg.json");

async function loadJson(filePath) {
  const raw = await readFile(filePath, "utf8");
  return JSON.parse(raw);
}

function getValueKind(value) {
  if (Array.isArray(value)) {
    return "array";
  }
  if (value === null) {
    return "null";
  }
  return typeof value === "object" ? "object" : "value";
}

function compareDictionaries(baseValue, compareValue, currentPath, result) {
  const baseKind = getValueKind(baseValue);
  const compareKind = getValueKind(compareValue);

  if (baseKind === "object" && compareKind === "object") {
    const baseKeys = Object.keys(baseValue);
    const compareKeys = Object.keys(compareValue);

    for (const key of baseKeys) {
      const nextPath = currentPath ? `${currentPath}.${key}` : key;

      if (!(key in compareValue)) {
        result.missing.push(nextPath);
        continue;
      }

      compareDictionaries(baseValue[key], compareValue[key], nextPath, result);
    }

    for (const key of compareKeys) {
      if (!(key in baseValue)) {
        const nextPath = currentPath ? `${currentPath}.${key}` : key;
        result.extra.push(nextPath);
      }
    }

    return;
  }

  if (baseKind !== compareKind) {
    result.typeMismatches.push(
      `${currentPath}: expected ${baseKind}, got ${compareKind}`,
    );
  }
}

function sortDiagnostics(result) {
  result.missing.sort();
  result.extra.sort();
  result.typeMismatches.sort();
}

function printDiagnostics(referenceFile, targetFile, result) {
  const hasIssues =
    result.missing.length > 0 || result.extra.length > 0 || result.typeMismatches.length > 0;

  if (!hasIssues) {
    return;
  }

  console.error(`\nComparison: ${targetFile} against ${referenceFile}`);

  if (result.missing.length > 0) {
    console.error("  Missing keys:");
    for (const entry of result.missing) {
      console.error(`    - ${entry}`);
    }
  }

  if (result.extra.length > 0) {
    console.error("  Extra keys:");
    for (const entry of result.extra) {
      console.error(`    - ${entry}`);
    }
  }

  if (result.typeMismatches.length > 0) {
    console.error("  Type mismatches:");
    for (const entry of result.typeMismatches) {
      console.error(`    - ${entry}`);
    }
  }
}

async function main() {
  const [en, bg] = await Promise.all([loadJson(enPath), loadJson(bgPath)]);
  const bgAgainstEn = { missing: [], extra: [], typeMismatches: [] };
  const enAgainstBg = { missing: [], extra: [], typeMismatches: [] };

  compareDictionaries(en, bg, "", bgAgainstEn);
  compareDictionaries(bg, en, "", enAgainstBg);

  sortDiagnostics(bgAgainstEn);
  sortDiagnostics(enAgainstBg);

  const hasIssues =
    bgAgainstEn.missing.length > 0 ||
    bgAgainstEn.extra.length > 0 ||
    bgAgainstEn.typeMismatches.length > 0 ||
    enAgainstBg.missing.length > 0 ||
    enAgainstBg.extra.length > 0 ||
    enAgainstBg.typeMismatches.length > 0;

  if (hasIssues) {
    console.error("i18n validation failed.");
    printDiagnostics("en.json", "bg.json", bgAgainstEn);
    printDiagnostics("bg.json", "en.json", enAgainstBg);
    process.exit(1);
  }

  console.log("i18n dictionaries are in sync.");
}

main().catch((error) => {
  console.error("i18n validation failed with an unexpected error:");
  console.error(error);
  process.exit(1);
});
