// scripts/add_gluestack_useToken_auto.js
// Uso:
//   node scripts/add_gluestack_useToken_auto.js
//   node scripts/add_gluestack_useToken_auto.js --dry-run   (só mostra o que faria)
//
// O script:
// - adiciona/mescla o import de `useToken` vindo de "@gluestack-style/react"
// - injeta dentro do PRIMEIRO componente encontrado a linha:
//     const [text700Hex, background100Hex] = useToken("colors", ["text700", "background100"]);
// - evita duplicações

const fs = require("fs");
const path = require("path");

const DRY_RUN = process.argv.includes("--dry-run");

// <<< LISTA DE ARQUIVOS ALVO >>>
const FILES = [
  "app/(wallet)/totalbalance.tsx",
  "app/(tabs)/config.tsx",
  "app/(wallet)/(donation)/list.tsx",
  "app/(wallet)/(donation)/institution.tsx",
  "app/(wallet)/(donation)/profile.tsx",
  "app/(wallet)/(card)/newcard.tsx",
  "app/(profile)/(screens)/editprofile.tsx",
  "app/(profile)/(screens)/interests.tsx",
  "app/(profile)/(screens)/categories.tsx",
  "app/(tabs)/explore.tsx",
  "app/(config)/(message)/chatoptions.tsx",
  "app/(config)/(account)/listblockusers.tsx",
  "app/(wallet)/(card)/cards.tsx",
];

const IMPORT_MODULE = '@gluestack-style/react';
const WANT_SPEC = 'useToken';
const HOOK_LINE =
  'const [text700, background100] = useToken("colors", ["text700", "background100"]);';

function read(file) {
  return fs.readFileSync(file, "utf8");
}

function write(file, content) {
  if (DRY_RUN) return;
  fs.writeFileSync(file, content, "utf8");
}

function ensureImport(content) {
  // Já tem useToken importado?
  const hasUseToken = new RegExp(
    `import\\s*\\{[^}]*\\b${WANT_SPEC}\\b[^}]*\\}\\s*from\\s*["']${IMPORT_MODULE}["']\\s*;?`
  ).test(content);

  if (hasUseToken) return { content, changed: false };

  // Existe algum import desse módulo? Mesclar.
  const importRegex = new RegExp(
    `import\\s*\\{([^}]*)\\}\\s*from\\s*["']${IMPORT_MODULE}["']\\s*;?`
  );
  if (importRegex.test(content)) {
    const newContent = content.replace(importRegex, (m, specs) => {
      // Normaliza e acrescenta useToken se não existir
      const parts = specs
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (!parts.includes(WANT_SPEC)) parts.push(WANT_SPEC);
      const unique = Array.from(new Set(parts));
      return `import { ${unique.join(", ")} } from "${IMPORT_MODULE}";`;
    });
    return { content: newContent, changed: true };
  }

  // Não existe import desse módulo: inserir após o último import
  const lines = content.split("\n");
  let lastImportIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*import\s/.test(lines[i])) lastImportIdx = i;
  }
  const importLine = `import { ${WANT_SPEC} } from "${IMPORT_MODULE}";`;
  if (lastImportIdx >= 0) {
    lines.splice(lastImportIdx + 1, 0, importLine);
  } else {
    lines.unshift(importLine);
  }
  return { content: lines.join("\n"), changed: true };
}

function injectHookInsideFirstComponent(content) {
  // Se a linha já existe, não faz nada
  if (content.includes(HOOK_LINE)) return { content, changed: false };

  const lines = content.split("\n");

  // Estratégias para achar o início do primeiro componente:
  // 1) export default function Name(...) {
  // 2) const Name = (...) => {   (tentar o primeiro const com arrow e abre chaves)
  // 3) function Name(...) {      (fallback)
  const patterns = [
    { type: "exportDefaultFn", regex: /export\s+default\s+function\s+[A-Za-z0-9_]+\s*\([^)]*\)\s*\{/ },
    { type: "constArrow", regex: /const\s+[A-Za-z0-9_]+\s*=\s*\([^)]*\)\s*=>\s*\{/ },
    { type: "namedFn", regex: /function\s+[A-Za-z0-9_]+\s*\([^)]*\)\s*\{/ },
  ];

  let insertLineIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (patterns.some(p => p.regex.test(line))) {
      insertLineIdx = i + 1; // logo após a linha com "{"
      break;
    }
  }

  // Se não achou abertura na mesma linha, tenta achar a próxima linha com "{"
  if (insertLineIdx === -1) {
    // procura uma linha que comece componente e abra chaves na próxima
    const startRegexes = [
      /export\s+default\s+function\s+[A-Za-z0-9_]+\s*\(/,
      /const\s+[A-Za-z0-9_]+\s*=\s*\([^)]*\)\s*=>\s*$/,
      /function\s+[A-Za-z0-9_]+\s*\(/,
    ];
    for (let i = 0; i < lines.length - 1; i++) {
      if (startRegexes.some(r => r.test(lines[i])) && /\{\s*$/.test(lines[i + 1])) {
        insertLineIdx = i + 2; // depois da linha "{"
        break;
      }
    }
  }

  if (insertLineIdx === -1) {
    // fallback: tenta inserir antes do primeiro "return (", ainda é dentro do componente na maioria dos casos
    const returnIdx = lines.findIndex((l) => /return\s*\(/.test(l));
    if (returnIdx > 0) insertLineIdx = returnIdx;
  }

  if (insertLineIdx === -1) {
    // Não conseguiu determinar local seguro — não altera
    return { content, changed: false };
  }

  // Indentação: tenta herdar da linha seguinte
  const nextLine = lines[insertLineIdx] || "";
  const indentMatch = nextLine.match(/^(\s*)/);
  const indent = indentMatch ? indentMatch[1] : "  ";

  lines.splice(insertLineIdx, 0, indent + HOOK_LINE);
  return { content: lines.join("\n"), changed: true };
}

function processFile(file) {
  const abs = path.resolve(file);
  if (!fs.existsSync(abs)) {
    return { file, ok: false, reason: "not found" };
  }
  let content = read(abs);
  const before = content;

  // 1) garante import
  const imp = ensureImport(content);
  content = imp.content;

  // 2) injeta hook
  const hook = injectHookInsideFirstComponent(content);
  content = hook.content;

  const changed = before !== content;
  if (changed && !DRY_RUN) write(abs, content);

  return {
    file,
    ok: true,
    changed,
    importChanged: imp.changed,
    hookChanged: hook.changed,
  };
}

function main() {
  let changedCount = 0;
  let hookCount = 0;
  let importCount = 0;
  const results = FILES.map(processFile);
  for (const r of results) {
    if (!r.ok) {
      console.log(`✖ ${r.file} — ${r.reason}`);
      continue;
    }
    if (r.changed) {
      changedCount++;
      if (r.importChanged) importCount++;
      if (r.hookChanged) hookCount++;
      console.log(`✔ atualizado: ${r.file}  ${r.importChanged ? "[import]" : ""} ${r.hookChanged ? "[hook]" : ""}`);
    } else {
      console.log(`• sem alterações: ${r.file}`);
    }
  }
  console.log("\nResumo:");
  console.log(`  Arquivos alterados: ${changedCount}`);
  console.log(`  Imports inseridos/mesclados: ${importCount}`);
  console.log(`  Hooks injetados: ${hookCount}`);
  if (DRY_RUN) console.log("\n(dry-run) Nada foi escrito. Remova --dry-run para aplicar.");
}

main();
