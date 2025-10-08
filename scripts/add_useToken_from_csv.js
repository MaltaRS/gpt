#!/usr/bin/env node
/* eslint-disable no-console */
const fs = require("fs");
const path = require("path");

// --- CSV parser simples com suporte a ; ou , e aspas ---
function detectDelimiter(headerLine) {
  const c = (headerLine.match(/,/g) || []).length;
  const s = (headerLine.match(/;/g) || []).length;
  return s > c ? ";" : ",";
}
function parseCSV(text) {
  const lines = text.split(/\r?\n/).filter((l, i, a) => !(i === a.length - 1 && l.trim() === ""));
  if (lines.length === 0) return { headers: [], rows: [] };
  const delim = detectDelimiter(lines[0] || ",");
  const parseLine = (line) => {
    const out = [];
    let cur = "", inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQ && line[i + 1] === '"') { cur += '"'; i++; } else { inQ = !inQ; }
      } else if (ch === delim && !inQ) { out.push(cur.trim()); cur = ""; }
      else { cur += ch; }
    }
    out.push(cur.trim());
    return out;
  };
  const headers = parseLine(lines[0]).map((h) => h.replace(/^\uFEFF/, "").trim());
  const rows = lines.slice(1).map((l) => {
    const cols = parseLine(l);
    const obj = {};
    headers.forEach((h, i) => obj[h] = (cols[i] ?? "").trim());
    return obj;
  });
  return { headers, rows };
}

// --- utils ---
function getFlag(name) {
  const idx = process.argv.indexOf(name);
  return idx >= 0 ? true : false;
}
function getFlagValue(name) {
  const idx = process.argv.indexOf(name);
  if (idx >= 0 && process.argv[idx + 1]) return process.argv[idx + 1];
  return "";
}
function looksLikePath(v) {
  const s = String(v || "");
  return /\.(tsx|ts|jsx|js)$/.test(s) || s.includes("/") || s.includes("\\");
}
function shouldApplyCell(v) {
  const s = String(v || "").toLowerCase();
  if (!s) return false;
  const positives = ["1","yes","y","true","sim","ok","add","import","usetoken","{ usetoken }","@gluestack-style/react"];
  return positives.some((p) => s.includes(p));
}
function pickFileCol(headers, rows) {
  // prefer nomes óbvios
  const candidates = ["file","filepath","path","arquivo","screen","tela","file_path","relativepath","relpath"];
  const hit = headers.find(h => candidates.includes(h.toLowerCase()));
  if (hit) return hit;
  // senão, escolha a coluna com mais valores que "parecem caminho"
  let best = { name: headers[0], score: -1 };
  headers.forEach((h) => {
    const score = rows.reduce((acc, r) => acc + (looksLikePath(r[h]) ? 1 : 0), 0);
    if (score > best.score) best = { name: h, score };
  });
  return best.name;
}
function pickNeedCol(headers, rows) {
  // prefer cabeçalhos que contenham "useToken"
  const h1 = headers.find(h => /usetoken/i.test(h));
  if (h1) return h1;
  // outras opções comuns
  const candidates = ["useTokenImport","needs_useToken","add_useToken","use_token","import","imports","needs_tokens"];
  const h2 = headers.find(h => candidates.map(c=>c.toLowerCase()).includes(h.toLowerCase()));
  if (h2) return h2;
  // heurística: coluna com mais células contendo "useToken" ou "@gluestack-style/react"
  let best = { name: headers[0], score: -1 };
  headers.forEach((h) => {
    const score = rows.reduce((acc, r) => {
      const s = String(r[h] || "");
      return acc + (/(useToken|@gluestack-style\/react)/i.test(s) ? 1 : 0);
    }, 0);
    if (score > best.score) best = { name: h, score };
  });
  return best.name;
}

// --- transform ---
function ensureUseTokenImport(source) {
  const hasPkg = /from\s+["']@gluestack-style\/react["']\s*;?/.test(source);
  const hasUseTokenInThat = /import\s+[\s\S]*\buseToken\b[\s\S]*from\s+["']@gluestack-style\/react["']/.test(source);
  if (hasPkg && hasUseTokenInThat) return { changed: false, code: source };

  // mesclar em import nomeado
  const namedRe = /import\s*\{([^}]*)\}\s*from\s*["']@gluestack-style\/react["'];?/m;
  const m = source.match(namedRe);
  if (m) {
    const items = m[1].split(",").map((s) => s.trim()).filter(Boolean);
    if (!items.includes("useToken")) {
      const newImport = `import { ${[...new Set([...items, "useToken"])].join(", ")} } from "@gluestack-style/react";`;
      return { changed: true, code: source.replace(namedRe, newImport) };
    }
    return { changed: false, code: source };
  }

  // já tem default/namespace import do pacote? adiciona um import nomeado extra
  const anyRe = /import\s+.+\s+from\s+["']@gluestack-style\/react["'];?/m;
  if (anyRe.test(source)) {
    const lines = source.split(/\r?\n/);
    let idx = lines.findIndex((l) => anyRe.test(l));
    if (idx < 0) idx = 0;
    lines.splice(idx + 1, 0, `import { useToken } from "@gluestack-style/react";`);
    return { changed: true, code: lines.join("\n") };
  }

  // nenhum import do pacote -> insere perto do import do React (ou no topo)
  const lines = source.split(/\r?\n/);
  let insertAt = lines.findIndex((l) => /^import\s+React\b|^import\s+\{?\s*React/i.test(l));
  if (insertAt < 0) insertAt = 0;
  else insertAt++;
  lines.splice(insertAt, 0, `import { useToken } from "@gluestack-style/react";`);
  return { changed: true, code: lines.join("\n") };
}

// --- main ---
function main() {
  const csvPath = process.argv[2];
  if (!csvPath) {
    console.error("Uso: node scripts/add_useToken_from_csv.js <planilha.csv> [--probe] [--dry-run] [--file-col NOME] [--need-col NOME] [--all]");
    process.exit(1);
  }
  const probe = getFlag("--probe");
  const dry = getFlag("--dry-run");
  const forceAll = getFlag("--all");
  const fileColFlag = getFlagValue("--file-col");
  const needColFlag = getFlagValue("--need-col");

  if (!fs.existsSync(csvPath)) {
    console.error(`Planilha não encontrada: ${csvPath}`);
    process.exit(1);
  }

  const csv = fs.readFileSync(csvPath, "utf8");
  const { headers, rows } = parseCSV(csv);

  if (rows.length === 0) {
    console.error("Planilha vazia.");
    process.exit(1);
  }

  let fileCol = fileColFlag || pickFileCol(headers, rows);
  let needCol = needColFlag || pickNeedCol(headers, rows);

  // Probe info
  const sample = rows.slice(0, 3).map(r => ({ file: r[fileCol], need: r[needCol] }));
  const toApply = forceAll ? rows : rows.filter(r => shouldApplyCell(r[needCol]));
  if (probe) {
    console.log("Cabeçalhos:", headers);
    console.log("Coluna arquivo (detectada):", fileCol);
    console.log("Coluna necessidade (detectada):", needCol);
    console.log("Amostra (file/need):", sample);
    console.log("Linhas marcadas p/ aplicar:", toApply.length, "/", rows.length);
    console.log("\nUse --file-col e/ou --need-col para sobrescrever nomes. Use --all para aplicar a todos os arquivos da planilha.");
    return;
  }

  let changed = 0, skipped = 0, errors = 0;
  const selectedRows = forceAll ? rows : rows.filter(r => shouldApplyCell(r[needCol]));

  selectedRows.forEach((row) => {
    const rel = String(row[fileCol] || "").trim();
    if (!rel) { skipped++; return; }
    const abs = path.resolve(process.cwd(), rel);
    if (!fs.existsSync(abs)) { console.warn(`⚠️  Arquivo não encontrado: ${rel}`); errors++; return; }
    const src = fs.readFileSync(abs, "utf8");
    const { changed: did, code } = ensureUseTokenImport(src);
    if (did) {
      if (!dry) fs.writeFileSync(abs, code, "utf8");
      console.log(`${dry ? "(dry-run) " : ""}✔ useToken adicionado/mesclado: ${rel}`);
      changed++;
    } else {
      console.log(`➡️  Já ok (sem mudanças): ${rel}`);
    }
  });

  // não selecionados (quando não --all)
  if (!forceAll) skipped += rows.length - selectedRows.length;

  console.log("\nResumo:");
  console.log("  Alterados:", changed);
  console.log("  Pulados:", skipped);
  console.log("  Erros:", errors);
  if (dry) console.log("\n(dry-run) Nada foi escrito. Remova --dry-run para aplicar.");
}
main();
