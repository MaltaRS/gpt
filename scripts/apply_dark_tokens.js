mkdir -p scripts
cat > scripts/apply_dark_tokens.js <<'EOF'
// Aplica as mudanças da planilha dark_mode_color_audit_with_imports_final.csv
const fs = require("fs");
const path = require("path");
const readline = require("readline");

const CSV_PATH = process.argv[2] || "dark_mode_color_audit_with_imports_final.csv";
const PROJECT_ROOT = process.cwd();

function parseCSVLine(line) {
  const parts = [];
  let cur = "", inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') { inQuotes = !inQuotes; cur += ch; }
    else if (ch === "," && !inQuotes) { parts.push(cur); cur = ""; }
    else { cur += ch; }
  }
  parts.push(cur);
  return parts;
}

(async function main() {
  if (!fs.existsSync(CSV_PATH)) {
    console.error(`CSV não encontrado: ${CSV_PATH}`);
    process.exit(1);
  }
  const rl = readline.createInterface({ input: fs.createReadStream(CSV_PATH, "utf8"), crlfDelay: Infinity });
  let header = null;
  const rows = [];
  for await (const line of rl) {
    if (!header) { header = parseCSVLine(line).map(h => h.trim()); continue; }
    if (!line.trim()) continue;
    const cols = parseCSVLine(line);
    const row = {};
    header.forEach((h, idx) => row[h] = (cols[idx] ?? "").replace(/^"|"$/g, ""));
    rows.push(row);
  }

  const byFile = new Map();
  for (const r of rows) {
    const file = r.file;
    if (!file) continue;
    if (!byFile.has(file)) byFile.set(file, []);
    byFile.get(file).push(r);
  }

  const changed = [];
  for (const [rel, rlist] of byFile.entries()) {
    const abs = path.join(PROJECT_ROOT, rel);
    if (!fs.existsSync(abs)) { console.warn(`(pula) não achei: ${rel}`); continue; }
    const original = fs.readFileSync(abs, "utf8");
    const lines = original.split(/\r?\n/);

    // IMPORT useToken
    const withImport = rlist.find(r => (r.import_usecolor_final || "").trim());
    if (withImport) {
      const instr = withImport.import_usecolor_final || "";
      const merged = (withImport.merged_import_line || "").trim();
      if (/Substituir linha\s+(\d+)/i.test(instr)) {
        const n = parseInt(instr.match(/Substituir linha\s+(\d+)/i)[1], 10);
        const idx = n - 1;
        if (Number.isInteger(idx) && idx >= 0 && idx < lines.length) lines[idx] = merged;
      } else if (/Adicionar no topo/i.test(instr)) {
        let insertIdx = 0;
        for (let i = 0; i < lines.length; i++) {
          if (/^\s*import\s/.test(lines[i])) insertIdx = i + 1;
          else if (i > 0) break;
        }
        lines.splice(insertIdx, 0, merged);
      }
    }

    // Trocas linha-a-linha
    rlist.sort((a,b) => (parseInt(a.line_number,10)||0) - (parseInt(b.line_number,10)||0));
    for (const r of rlist) {
      const ln = parseInt(r.line_number, 10);
      if (!Number.isInteger(ln)) continue;
      const idx = ln - 1;
      const antes = (r.antes || "").replace(/\r?\n$/, "");
      const depois = (r.depois || "").replace(/\r?\n$/, "");
      if (idx < 0 || idx >= lines.length) continue;

      if (lines[idx] === antes) {
        lines[idx] = depois;
        continue;
      }
      if (antes && lines[idx].includes(antes)) {
        lines[idx] = lines[idx].replace(antes, depois);
        continue;
      }

      // fallback: se for color="#xxxxxx", troca por color={c}
      if (/color\s*=\s*["']#[0-9A-Fa-f]{3,8}["']/.test(lines[idx]) && /color=\{\s*c\s*\}/.test(depois)) {
        lines[idx] = lines[idx].replace(/color\s*=\s*["']#[0-9A-Fa-f]{3,8}["']/, `color={c}`);
      }
    }

    const updated = lines.join("\n");
    if (updated !== original) {
      fs.writeFileSync(abs + ".bak.darkmode", original, "utf8");
      fs.writeFileSync(abs, updated, "utf8");
      changed.push(rel);
    }
  }

  if (changed.length) {
    console.log("✅ Alterados:");
    changed.forEach(f => console.log(" -", f));
    console.log("\nBackups criados com sufixo .bak.darkmode");
  } else {
    console.log("Nenhuma alteração aplicada.");
  }
})();
EOF
