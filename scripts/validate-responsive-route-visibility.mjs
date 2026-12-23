import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const root=process.cwd();
const cssRoot=path.join(root,"css");
const cssFiles=fs.readdirSync(cssRoot).filter(file=>file.endsWith(".css"));
const violations=[];

for(const file of cssFiles){
 const source=fs.readFileSync(path.join(cssRoot,file),"utf8");
 for(const match of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)){
  const selectorText=match[1].replace(/\/\*[\s\S]*?\*\//g,"").trim();
  const selectors=selectorText.split(",").map(selector=>selector.trim());
  if(selectors.includes("#readingView")&&/\bdisplay\s*:/.test(match[2])){
   violations.push(file+": "+selectorText);
  }
 }
}

assert.deepEqual(violations,[],"A bare #readingView selector must never set display; reader visibility must depend on its active route.");
const globalCss=fs.readFileSync(path.join(cssRoot,"styles.css"),"utf8");
const finalReaderCss=fs.readFileSync(path.join(cssRoot,"reader-toolbar-final.css"),"utf8");
assert.ok(globalCss.includes("#readingView:not(.active){display:none!important}"),"Global CSS must hide the inactive reader route.");
assert.ok(finalReaderCss.trim().endsWith("#readingView:not(.active){display:none!important}"),"The final deferred reader stylesheet must retain the inactive-route guard.");
console.log("Responsive route visibility validated across "+cssFiles.length+" stylesheets.");
