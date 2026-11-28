// Humo de aura-motion-demo: que el package.json esté completo, que app.js
// ya no use var ni function clásicas y que las micro-interacciones sigan ahí.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const src = fs.readFileSync(path.join(root, "src", "app.js"), "utf8");
const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");

test("package.json tiene nombre nuevo, descripción, licencia y autor", () => {
  assert.equal(pkg.name, "aura-motion-demo");
  assert.ok(pkg.description && pkg.description.length > 10);
  assert.equal(pkg.license, "MIT");
  assert.equal(pkg.author, "Alfredo Ramos Olivan");
  assert.ok(pkg.scripts.test);
});

test("app.js ya no usa var ni function clásicas", () => {
  assert.doesNotMatch(src, /\bvar\s+\w/);
  assert.doesNotMatch(src, /\bfunction\b/);
});

test("app.js conserva las micro-interacciones", () => {
  for (const tone of ["pop:", "tick:", "stamp:", "chime:", "swoosh:"]) {
    assert.ok(src.includes(tone), `falta el sonido ${tone}`);
  }
  assert.ok(src.includes("prefers-reduced-motion"));
  assert.ok(src.includes("copyTokens"));
  assert.ok(src.includes("soundToggle"));
  assert.ok(src.includes("tilt-card"));
});

test("el README dice que es una demo y no trae la ruta local", () => {
  assert.match(readme, /No es un design system/i);
  assert.doesNotMatch(readme, /C:\\Freddy/);
  assert.match(readme, /micro-interacciones/i);
});
