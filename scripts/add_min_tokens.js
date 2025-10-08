#!/usr/bin/env node
/**
 * Adiciona a linha:
 *   const [text700, background100] = useToken("colors", ["text700", "background100"]);
 * em todos os arquivos que já usam useToken, garantindo também o import.
 *
 * Uso:
 *   node scripts/add_min_tokens.js --dry-run      # só mostra o que faria
 *   node scripts/add_min_tokens.js                # aplica mudanças
 *
 * Flags:
 *   --dry-run     Não escreve nada, apenas loga
 *   --root <dir>  Raiz para começar a busca (default: .)
 *   --ext <list>  Extensões separadas por vírgula (default: .tsx,.ts,.jsx,.js)
 */

const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const isDryRun = args.includes("--dry-run");
const rootDir = getArgValue(args, "--root") || ".";
const exts = (getArgValue(args, "--ext") || ".tsx,.ts,.jsx,.js")
  .split(",")
  .map((e) => e.trim().toLowerCase());

const GLUESTACK_IMPORT = '@gluestack-style/react';
const TARGET_LINE_RAW =
  'const [text700, background100] = useToken("colors", ["text700", "background100"]);';

// Expressões para checagem, tolerando espaços e aspas simples/dobras
const TARGET_LINE_REGEX = new RegExp(
  String.raw`const\s*\[\s*text700\s*,\s*background100\s*\]\s*=\s*useToken\(\s*["']colors["']\s*,\s*\[\s*["']text700["']\s*,\s*["']background100["']\s*\]\s*\)\s*;?`
);
const HAS_USETOKEN_REGEX = /\buseToken\s*\(/;
const IMPORT_GS_REGEX = new RegExp(
  String.raw`import\s*{([^}]+)}\s*from\s*["']@gluestack-style/react["']\s*;?`
);

// Ignorar diretórios comuns
const IGNORE_DIRS = new Set([
  "node_modules",
  ".git",
  "ios",
  "android",
  ".expo",
  "build",
  "dist",
  ".next",
  ".turbo",
]);

let changed = 0;
let skipped = 0;
let errors = 0;

(async function main() {
  const files = collectFiles(rootDir);
  const targets = files.filter((f) => exts.includes(path.extname(f).toLowerCase()));

  for (const file of targets) {
    try {
      const src = fs.readFileSync(file, "utf8");

      // só mexe em arquivos que já tenham useToken em algum lugar
      if (!HAS_USETOKEN_REGEX.test(src)) {
        skipped++;
        continue;
      }

      const alreadyHasLine = TARGET_LINE_REGEX.test(src);
      const needsImport = !hasUseTokenImported(src);

      if (alreadyHasLine && !needsImport) {
        // nada pra fazer
        skipped++;
        continue;
      }

      let next = src;

      // 1) Garante import { useToken } from "@gluestack-style/react";
      if (needsImport) {
        next = addOrMergeGluestackImport(next);
      }

      // 2) Garante a linha const [text700, background100] = useToken(...)
      if (!alreadyHasLine) {
        next = injectTargetLine(next);
      }

      if (next !== src) {
        if (isDryRun) {
          console.log(`(dry-run) ✔ atualizado: ${file}`);
        } else {
          // backup simples
          const bak = file + ".bak.minTokens";
          fs.writeFileSync(bak, src, "utf8");
          fs.writeFileSync(file, next, "utf8");
          console.log(`✔ atualizado: ${file}`);
        }
        changed++;
      } else {
        skipped++;
      }
    } catch (e) {
      console.error(`✖ erro em ${file}:`, e.message);
      errors++;
    }
  }

  console.log("\nResumo:");
  console.log(`  Alterados: ${changed}`);
  console.log(`  Pulados:   ${skipped}`);
  console.log(`  Erros:     ${errors}`);
})();

function getArgValue(argv, key) {
  const i = argv.indexOf(key);
  if (i === -1) return null;
  return argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : null;
}

function collectFiles(dir) {
  let out = [];
  const itens = fs.readdirSync(dir, { withFileTypes: true });
  for (const it of itens) {
    const full = path.join(dir, it.name);
    if (it.isDirectory()) {
      if (IGNORE_DIRS.has(it.name)) continue;
      out = out.concat(collectFiles(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

function hasUseTokenImported(src) {
  // já tem import { useToken } ...
  if (new RegExp(String.raw`import\s*{[^}]*\buseToken\b[^}]*}\s*from\s*["']@gluestack-style/react["']`).test(src)) {
    return true;
  }
  // import namespace/default? Mesmo assim, vamos considerar que precisa mesclar
  if (new RegExp(String.raw`import\s+.+\s+from\s*["']@gluestack-style/react["']`).test(src)) {
    // pode ser import X from '@gluestack-style/react' — vamos tratar como "precisa mesclar"
    return false;
  }
  return false;
}

function addOrMergeGluestackImport(src) {
  // 1) Se já existe um import do mesmo módulo com chaves, mescla
  const m = src.match(IMPORT_GS_REGEX);
  if (m) {
    const fullMatch = m[0];
    const content = m[1]; // conteúdo dentro das chaves
    if (!/\buseToken\b/.test(content)) {
      const merged = fullMatch.replace(
        IMPORT_GS_REGEX,
        (all, inside) => `import { ${cleanupNamedImport(inside)}, useToken } from "${GLUESTACK_IMPORT}";`
      );
      return src.replace(fullMatch, merged);
    }
    return src; // já tinha useToken nomeado
  }

  // 2) Se existe import default/namespace do mesmo módulo, adiciona uma nova linha nomeada
  const ANY_IMPORT_GS = new RegExp(String.raw`import\s+.+\s+from\s*["']@gluestack-style/react["']\s*;?`);
  if (ANY_IMPORT_GS.test(src)) {
    return insertAfterImports(src, `import { useToken } from "${GLUESTACK_IMPORT}";\n`);
  }

  // 3) Não existe import desse módulo: adiciona um novo
  return insertAfterImports(src, `import { useToken } from "${GLUESTACK_IMPORT}";\n`);
}

function cleanupNamedImport(inside) {
  // normaliza espaços e vírgulas
  const parts = inside
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  // remove duplicatas e strings vazias
  return Array.from(new Set(parts)).join(", ");
}

function insertAfterImports(src, lineToInsert) {
  const importBlockRegex = /^(?:\s*import[\s\S]*?;\s*)+/m; // bloco inicial de imports
  const m = src.match(importBlockRegex);
  if (m) {
    const end = m.index + m[0].length;
    return src.slice(0, end) + lineToInsert + src.slice(end);
  }
  // Sem imports? então coloca no topo
  return lineToInsert + src;
}

function injectTargetLine(src) {
  // tenta inserir depois da primeira ocorrência de useToken(
  const idx = src.indexOf("useToken(");
  if (idx !== -1) {
    // acha o começo da linha onde está useToken(
    const before = src.lastIndexOf("\n", idx);
    const insertPos = before >= 0 ? before + 1 : idx;
    return src.slice(0, insertPos) + TARGET_LINE_RAW + "\n" + src.slice(insertPos);
  }

  // fallback: depois dos imports
  return insertAfterImports(src, TARGET_LINE_RAW + "\n");
}
