import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync("build/" + path, "utf8");
const manifest = JSON.parse(read("asset-manifest.json"));
const worker = read("service-worker.js");
const required = ["index.html", ...manifest.entrypoints.filter(path => /\.(css|js)$/.test(path))];
assert.ok(required.length > 1, "Missing app entrypoints");
for (const path of required) {
  assert.ok(worker.includes(path), "Missing offline entry: " + path);
}
assert.doesNotMatch(read("index.html"), /(?:src|href)="https?:/);
console.log("Verified offline build entries", required);
