import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const root=process.cwd();
const catalogPath=path.join(root,"content","reading","catalog.json");
assert.ok(fs.existsSync(catalogPath),"Build step must generate the reading catalogue.");
const catalog=JSON.parse(fs.readFileSync(catalogPath,"utf8"));
assert.equal(catalog.schemaVersion,1);
assert.ok(catalog.chapterCount>20,"The complete chapter catalogue should be present.");
assert.ok(catalog.pageCount>catalog.chapterCount,"Every chapter should be split into individual page files.");
assert.equal(catalog.chapters.length,catalog.chapterCount);
const searchPath=path.join(root,"content","reading","search-index.json");
assert.ok(fs.existsSync(searchPath),"Search index must be generated separately from the page catalogue.");
const searchIndex=JSON.parse(fs.readFileSync(searchPath,"utf8"));
assert.equal(searchIndex.version,catalog.version);
assert.ok(searchIndex.terms.paper&&searchIndex.terms.bridge,"Search index must cover the page text.");
const ids=new Set();
let pageCount=0;
for(const chapter of catalog.chapters){
 assert.ok(chapter.id&&!ids.has(chapter.id),"Chapter IDs must be unique and stable.");
 ids.add(chapter.id);
 assert.ok(Array.isArray(chapter.pageFiles)&&chapter.pageFiles.length===chapter.pageCount);
 assert.ok(!("paragraphs" in chapter),"Catalogue entries must not contain page text.");
 assert.ok(!("media" in chapter),"Page illustrations must stay in page payloads.");
 for(let i=0;i<chapter.pageFiles.length;i++){
  const file=path.join(root,"content","reading",chapter.pageFiles[i]);
  assert.ok(fs.existsSync(file),"Missing on-demand page file: "+chapter.pageFiles[i]);
  const page=JSON.parse(fs.readFileSync(file,"utf8"));
  assert.equal(page.chapterId,chapter.id);
  assert.equal(page.pageNumber,i+1);
  assert.equal(page.pageCount,chapter.pageCount);
  assert.ok(Array.isArray(page.paragraphs)&&page.paragraphs.length>0);
  pageCount++;
 }
}
assert.equal(pageCount,catalog.pageCount);
const app=fs.readFileSync(path.join(root,"app.js"),"utf8");
assert.ok(app.includes("async function loadReadingPage("),"Reader must fetch pages through the shared content loader.");
assert.ok(app.includes("async function loadReadingCatalog("),"The chapter catalogue must have a shared loader.");
assert.ok(app.includes("async function loadReadingSearchIndex("),"Full-text search index must have a separate loader.");
assert.ok(app.includes("async function handleChapterSearch()"),"The search index should load only after a search request.");
assert.ok(app.includes("async function loadReaderAssets("),"Reader enhancements must be loaded on demand.");
assert.ok(app.includes("loadStyleOnce(\"./speaking-practice.css\")"),"Speaking assets must be loaded only when the speech view is opened.");
assert.ok(app.includes("loadScriptOnce(\"./learner-language.js\")"),"Translations must be loaded only when a learner selects a language.");
assert.ok(app.includes("art-load-button"),"Illustrations must have an explicit on-demand control.");
assert.ok(app.includes("if(storyPages[0])renderConceptExplorer(storyPages[0])"),"Concept media must load only when the explorer is opened.");
assert.ok(app.includes("indexedDB.open("),"Requested pages must be cached locally.");
assert.ok(app.includes('fetch(url,{cache:"force-cache"})'),"Page payloads should use browser caching.");
assert.ok(!app.includes("const storyPages = ["),"The app shell must not embed chapter/page content.");
assert.ok(!app.includes("const readingChapters = ["),"The app shell must not embed the chapter registry.");
assert.ok(!app.includes("loadSahifaContent"),"Sahifa must use the same generic page loader as every chapter.");
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
assert.ok(!html.includes("sahifa-content.js")&&!html.includes("reading-enhancements.js"),"Large reading data and enhancements must not be eager scripts.");
assert.ok((html.match(/<script defer src=/g)||[]).length===1,"Only the lightweight app shell should be an eager external script.");
const enhancements=fs.readFileSync(path.join(root,"reading-enhancements.js"),"utf8");
assert.ok(!enhancements.includes("const newChapters = ["),"Supplementary chapters must live in the page store, not the browser bundle.");
console.log("Request-driven content validated: "+catalog.chapterCount+" chapters, "+catalog.pageCount+" separately requested pages.");
