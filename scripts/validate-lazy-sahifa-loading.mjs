import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const root=process.cwd();
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const app=fs.readFileSync(path.join(root,"js","app.js"),"utf8");
const build=fs.readFileSync(path.join(root,"scripts","build-reading-content.mjs"),"utf8");
const importer=fs.readFileSync(path.join(root,"scripts","import-sahifa.mjs"),"utf8");
const catalog=JSON.parse(fs.readFileSync(path.join(root,"content","reading","catalog.json"),"utf8"));

assert.ok(!html.includes("sahifa-content.js")&&!app.includes("sahifa-content.js"),"The large Sahifa source corpus must remain a build-time input, not a browser runtime download.");
assert.ok(build.includes('path.join(root,"js","sahifa-content.js")'),"The content builder must read the canonical Sahifa browser-data source from js/.");
assert.ok(importer.includes('writeFile("js/sahifa-content.js"'),"The Sahifa importer must generate its browser-data source inside js/.");
assert.ok(app.includes('fetch("./content/reading/catalog.json"'),"The app must request the lightweight reading catalogue at runtime.");
assert.ok(app.includes('fetch(url,{cache:"force-cache"})'),"Individual reading pages must be fetched on demand and may be cached.");
assert.ok(catalog.chapters.some(chapter=>chapter.category==="sahifa"),"The generated catalogue must include the Sahifa collection.");
console.log("Validated build-time Sahifa source handling and request-driven runtime loading.");
