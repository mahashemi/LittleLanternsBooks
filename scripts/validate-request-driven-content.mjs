import fs from "node:fs";
import path from "node:path";
import {createHash} from "node:crypto";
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
const versionDigest=createHash("sha256");
versionDigest.update(JSON.stringify(catalog.chapters));
for(const chapter of catalog.chapters)for(const relative of chapter.pageFiles)versionDigest.update(fs.readFileSync(path.join(root,"content","reading",relative)));
versionDigest.update(JSON.stringify(searchIndex.terms));
assert.equal(catalog.version,versionDigest.digest("hex").slice(0,20),"Content version must be deterministic so deployment does not create endless generated-file commits.");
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
const readyStart=app.indexOf("async function ensureReadingReady()"),readyEnd=app.indexOf("function lessonSlug",readyStart);
assert.ok(readyStart>=0&&readyEnd>readyStart&&!app.slice(readyStart,readyEnd).includes("loadReadingPage("),"Opening the Reading library must not request the first chapter page.");
assert.ok(app.includes('if(!parts[1]){if(!storyPages[0])renderReaderEmptyState();return;}'),"A bare Reading route must show the catalogue without fetching a page.");
assert.ok(app.includes("function renderReaderEmptyState()"),"The reader must show a clear empty state before a chapter is selected.");
assert.ok(app.includes('$("readerLayout").classList.add("is-library-home")'),"The chapter catalogue must become the main Reading landing page before a page is selected.");
assert.ok(app.includes('$("readingView").classList.add("library-home")'),"The mobile chapter landing must be allowed to scroll instead of being clipped to reader height.");
assert.ok(app.includes('$("readerLayout").classList.remove("is-library-home")'),"Selecting a chapter must switch from the library landing to the reader.");
assert.ok(app.includes('const current=storyPages[0];'),"A bare Reading route must not be rewritten as the first chapter before a page is selected.");
assert.ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("chapter-landing-welcome"),"The Reading landing page must have a clear child-friendly introduction.");
assert.ok(fs.readFileSync(path.join(root,"styles.css"),"utf8").includes("#readingView.active .reader-bottom .page-buttons .button"),"Reader page navigation must remain visible in the global stylesheet.");
assert.ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("data-open-concepts"),"Lesson exploration must open ideas for the current page rather than navigate to Values.");
assert.ok(!fs.readFileSync(path.join(root,"index.html"),"utf8").includes('data-go="values">Explore the lesson'),"Reader lesson actions must not navigate away to the generic Values page.");
assert.ok(app.includes('document.querySelectorAll("[data-open-concepts]").forEach(button=>button.addEventListener("click",openConceptModal))'),"Both in-reader lesson actions must open the current page concept explorer.");
assert.ok(app.includes('$("nextPage").disabled=false;'),"Next-page navigation must be re-enabled after a page is loaded.");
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
const readerLayoutScript=fs.readFileSync(path.join(root,"reader-layout.js"),"utf8");
const transportGroupStart=html.indexOf('class="reader-transport-group"');
const transportButtonStart=html.indexOf('id="readAloud"',transportGroupStart);
const transportGroupEnd=html.indexOf("</div>",transportGroupStart);
assert.ok(transportGroupStart>=0&&transportButtonStart>transportGroupStart&&transportButtonStart<transportGroupEnd,"Playback buttons must remain inside the existing transport group.");
const sizeGroupStart=html.indexOf('class="reader-inline-text-size"');
const smallerButtonStart=html.indexOf('id="smallerText"',sizeGroupStart);
const sizeGroupEnd=html.indexOf("</div>",sizeGroupStart);
assert.ok(sizeGroupStart>=0&&smallerButtonStart>sizeGroupStart&&smallerButtonStart<sizeGroupEnd,"Text-size buttons must remain inside the existing text-size group.");
assert.ok(readerLayoutScript.includes('toolbar.querySelector(".reader-transport-group")')&&readerLayoutScript.includes('toolbar.querySelector(".reader-inline-text-size")'),"Reader layout must configure the existing toolbar groups in place.");
assert.ok(!readerLayoutScript.includes("insertBefore(")&&!readerLayoutScript.includes("transport.append(")&&!readerLayoutScript.includes("size.append("),"Reader layout must not move controls that are already nested inside their approved toolbar groups.");

assert.ok(!html.includes("sahifa-content.js")&&!html.includes("reading-enhancements.js"),"Large reading data and enhancements must not be eager scripts.");
assert.ok((html.match(/<script defer src=/g)||[]).length===1,"Only the lightweight app shell should be an eager external script.");
const workflow=fs.readFileSync(path.join(root,".github","workflows","pages.yml"),"utf8");
assert.ok(workflow.includes("prepare-content"),"The workflow must prepare and commit generated page files before native Pages publishing.");
assert.ok(workflow.includes("git add assets/flags data/sahifa/core.json sahifa-content.js content/reading"),"The generated page store must be committed to main for the native Pages build.");
assert.ok(!workflow.includes("actions/deploy-pages"),"Do not run a duplicate Actions deployment alongside the native branch Pages build.");
const enhancements=fs.readFileSync(path.join(root,"reading-enhancements.js"),"utf8");
assert.ok(!enhancements.includes("const newChapters = ["),"Supplementary chapters must live in the page store, not the browser bundle.");

assert.ok(html.includes('id="homeStoryLibrary"')&&html.includes('id="homeCategoryFilters"')&&html.includes('id="homeChapterSearch"'),"The home page must expose its searchable, filterable story library.");
assert.ok(app.includes("function renderHomeLibrary()"),"The home story tiles must be rendered from the lightweight reading catalogue.");
assert.ok(app.includes("function renderHomeLibrary()"),"The home story tiles must be rendered from the lightweight reading catalogue.");
const homeStoryStart=app.indexOf('$("homeStoryLibrary")?.addEventListener("click",async event=>{');
const homeStoryEnd=app.indexOf("\n});",homeStoryStart);
const homeStoryHandler=homeStoryStart>=0&&homeStoryEnd>homeStoryStart?app.slice(homeStoryStart,homeStoryEnd):"";
assert.ok(homeStoryHandler.includes("const navigationToken=++routeChangeToken;"),"Opening a story from Home must establish its own navigation generation.");
assert.ok(homeStoryHandler.indexOf("await ensureReadingReady();")<homeStoryHandler.indexOf("if(navigationToken!==routeChangeToken)return;")&&homeStoryHandler.indexOf("await loadReadingPage(index,1);")<homeStoryHandler.lastIndexOf("if(navigationToken!==routeChangeToken)return;"),"The Home story handler must stop after either asynchronous step if another page was selected.");
const navigateStart=app.indexOf("async function navigate(view,options={}){");
const navigateEnd=app.indexOf("function syncReadingRoute",navigateStart);
const navigateHandler=navigateStart>=0&&navigateEnd>navigateStart?app.slice(navigateStart,navigateEnd):"";
assert.ok(navigateHandler.includes("const navigationToken=++routeChangeToken;")&&navigateHandler.includes('if(view!=="reading")pageLoadToken++;'),"Every in-app route change must supersede earlier navigation and invalidate pending story-page requests when leaving Reading.");
assert.ok(navigateHandler.includes("if(navigationToken!==routeChangeToken)return;")&&navigateHandler.indexOf("if(navigationToken!==routeChangeToken)return;")<navigateHandler.indexOf("history.pushState"),"A stale in-app navigation must not overwrite the URL selected by a newer navigation.");
assert.ok(navigateHandler.includes("if(navigationToken===routeChangeToken)showToast("),"A stale route failure must not display an error after the learner has moved elsewhere.");
const routeStart=app.indexOf("async function applyLocationRoute(){");
const routeEnd=app.indexOf('document.querySelectorAll("[data-view]")',routeStart);
const routeHandler=routeStart>=0&&routeEnd>routeStart?app.slice(routeStart,routeEnd):"";
assert.ok(routeHandler.includes("const navigationToken=++routeChangeToken;")&&routeHandler.includes("pageLoadToken++;"),"Browser back, forward, and hash navigation must supersede earlier route work and cancel pending page requests.");
assert.ok(routeHandler.includes("if(navigationToken!==routeChangeToken||!$(\\"readingView\\").classList.contains(\\"active\\"))return;"),"A delayed direct Reading route must stop if another destination became active.");
assert.ok(routeHandler.includes("if(navigationToken!==routeChangeToken||!$(\\"readingView\\").classList.contains(\\"active\\")||!loaded)return;"),"A direct story URL must not rewrite browser history after its page request becomes stale.");
const pageLoaderStart=app.indexOf("async function loadReadingPage(chapterIndex,pageNumber){");
const pageLoaderEnd=app.indexOf("function renderReaderEmptyState()",pageLoaderStart);
const pageLoader=pageLoaderStart>=0&&pageLoaderEnd>pageLoaderStart?app.slice(pageLoaderStart,pageLoaderEnd):"";
assert.ok(pageLoader.includes('if(!$("readingView").classList.contains("active"))return false;'),"A story page must not start loading after Reading has ceased to be the active view.");
assert.ok(pageLoader.includes('if(token!==pageLoadToken||!$("readingView").classList.contains("active"))return false;'),"A story page must not render after its request is invalidated or the learner leaves Reading.");
assert.ok(pageLoader.includes('if(token===pageLoadToken&&$("readingView").classList.contains("active")){'),"A failed stale page request must not overwrite the current page with an error message.");
assert.ok(app.includes('if(view!=="reading")document.body.classList.remove("reader-immersive")'),"Leaving the reader must reset immersive mode so the home page can scroll.");
const globalCss=fs.readFileSync(path.join(root,"styles.css"),"utf8");
const loadedReaderCss=globalCss;
assert.ok(globalCss.includes("body:not(.reader-immersive){overflow-y:auto!important}"),"The normal site document must retain vertical scrolling.");
assert.ok(globalCss.includes("#homeView.active{display:block;height:auto;min-height:0;overflow:visible"),"The home view must not be trapped in a fixed-height scrolling container.");
assert.ok(globalCss.includes(".home-story-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))"),"Home stories must use a responsive tile grid.");
assert.ok(globalCss.includes(".home-category-filters{display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap}"),"Home topic filters must wrap on larger screens.");
assert.ok(globalCss.includes("overflow-x:auto;overflow-y:hidden;padding:1px 1px 8px;scrollbar-width:thin"),"Mobile topic filters must scroll horizontally without trapping page scrolling.");


const readerCss=fs.readFileSync(path.join(root,"responsive-cleanup.css"),"utf8");
const focusedReaderCss=fs.readFileSync(path.join(root,"reader-layout.css"),"utf8");
const readerLayoutCss=focusedReaderCss;
assert.ok(html.includes("Find your next little adventure."),"The Reading route must have a concise library introduction.");
assert.ok(readerCss.includes(".chapter-landing-welcome::after{display:none!important;content:none!important}"),"The Reading library must not use the oversized decorative hero illustration.");
assert.ok(readerCss.includes("#readingView.active>.reader-layout.is-library-home .story-library{\n  display:grid;grid-template-columns:repeat(3,minmax(0,1fr))"),"The Reading library must use a clear desktop story-card grid.");
assert.ok(readerCss.includes("content:\"EXPLORE BY TOPIC\""),"The Reading library must clearly label topic filters.");
assert.ok(readerCss.includes("overflow-x:auto;overflow-y:hidden;gap:7px;"),"Mobile Reading topic filters must scroll horizontally without trapping vertical page scrolling.");
assert.ok(readerCss.includes("#readingView.active.library-home{height:auto!important;min-height:0!important;display:block!important;overflow:visible!important}"),"The Reading library must not inherit the fixed-height immersive reader layout on mobile.");
assert.ok(focusedReaderCss.includes("body.reader-immersive #readingView.active .reader-card")&&focusedReaderCss.includes("overflow:visible!important"),"Mobile reader pages must allow the full document to scroll past the passage to its controls.");
assert.ok(focusedReaderCss.includes("body.reader-immersive #readingView.active .story-reading-stage .story-text")&&focusedReaderCss.includes("overflow:visible!important"),"Mobile story text must not trap vertical scrolling inside the passage.");
assert.ok(html.includes('id="conceptExplorerToggle" data-open-concepts hidden'),"The concepts entry point must remain wired but hidden until its experience is verified.");

console.log("Request-driven content validated: "+catalog.chapterCount+" chapters, "+catalog.pageCount+" separately requested pages.");

assert.ok(readerCss.includes(".chapter-category-filters::before{display:none!important;content:none!important}"),"Reading topic filters must not add a full-width decorative heading row.");
assert.ok(readerCss.includes("flex-wrap:nowrap;gap:7px;")&&readerCss.includes("overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain"),"Reading topic filters must stay compact in a horizontal scrolling row.");
assert.ok(readerCss.includes("min-height:31px;padding:6px 10px"),"Reading topic chips must use compact dimensions.");

assert.ok(app.includes("function updateReaderTextSize()"),"Reader text size must update in place without rebuilding the lesson.");
assert.ok(app.includes('updateReaderTextSize();});'),"Both text-size controls must use the shared in-place updater.");
assert.ok(!html.includes('id="textSizeValue"')&&html.includes('role="group" aria-label="Reading text size"'),"Text-size controls must use compact plus/minus buttons without a redundant pixel readout.");
assert.ok(readerCss.includes(".settings-sidebar .text-size-controls{")&&readerCss.includes("grid-template-columns:48px minmax(0,1fr) 48px"),"Text-size controls must have stable, responsive button geometry.");
assert.ok(readerCss.includes("max(22px,env(safe-area-inset-bottom))"),"Mobile settings must respect the device safe area.");

assert.equal((html.match(/class="audio-toolbar reader-control-dock"/g)||[]).length,1,"One persistent reading dock is required.");
for(const id of ["readAloud","stopSpeech","slowerSpeech","fasterSpeech","speechRate","smallerText","largerText","toggleImmersive","audioStatus"])assert.equal((html.match(new RegExp('id="'+id+'"',"g"))||[]).length,1,"Reader control "+id+" must appear exactly once.");
assert.ok(html.indexOf('class="audio-toolbar reader-control-dock"')<html.indexOf('class="reader-topline"'),"Reading controls must appear before the passage.");
assert.ok(readerLayoutCss.includes(".reader-control-dock")&&readerLayoutCss.includes("position:sticky"),"Reader controls must stay accessible at the top.");

assert.ok(html.includes('class="reader-drawer-toolbar"')&&html.indexOf('class="audio-toolbar reader-control-dock"')<html.indexOf('class="reader-topline"'),"Reader controls must be integrated into the top navigation row before the passage.");
assert.ok(!html.includes("Choose a story, then enjoy reading."),"Remove the redundant reader toolbar helper text.");
assert.equal((html.match(/id="audioStatus"/g)||[]).length,1,"Keep exactly one accessible narration status region.");
assert.ok(readerLayoutCss.includes("reader-status-live")&&readerLayoutCss.includes("flex-wrap:nowrap"),"The narration status must not consume toolbar space and the header must remain one row.");

assert.ok(loadedReaderCss.includes("grid-template-columns:max-content max-content minmax(0,1fr) 42px"),"Desktop reader header must use intentional navigation, centered control and settings zones in the loaded stylesheet.");
assert.ok(loadedReaderCss.includes("width:max-content!important")&&loadedReaderCss.includes("justify-self:center"),"Desktop narration controls must remain a compact centered dock, not stretch across the row.");
assert.ok(loadedReaderCss.includes(".reader-control-dock .audio-status{display:none!important}"),"The narration status must not consume visible toolbar width.");
assert.ok(loadedReaderCss.includes("@media(max-width:760px)")&&loadedReaderCss.includes("justify-content:space-between"),"Mobile reader controls must retain a compact single row.");


assert.ok(!html.includes('id="textSizeValue"'),"Do not show a redundant pixel-size readout in the reader toolbar.");
assert.ok(html.includes('id="smallerText"')&&html.includes('>−</button>')&&html.includes('id="largerText"')&&html.includes('>+</button>'),"Text size must use compact minus and plus buttons.");
assert.ok(globalCss.includes("grid-template-columns:max-content minmax(0,1fr) max-content!important"),"Desktop toolbar must have three intentional zones without a phantom empty grid track.");
assert.ok(globalCss.includes("grid-column:1 / -1;grid-row:2")&&globalCss.includes("grid-template-rows:auto auto"),"Mobile toolbar must use a separate full-width control row rather than compressing every control into one line.");
const toolbarFix=fs.readFileSync(path.join(root,"reader-toolbar-final.css"),"utf8");
assert.ok(app.includes('await loadStyleOnce("./reader-toolbar-final.css")'),"The final toolbar stylesheet must load after all deferred reader stylesheets.");
assert.ok(toolbarFix.includes("grid-template-columns:max-content minmax(0,1fr) max-content")&&toolbarFix.includes("grid-column:1 / -1")&&toolbarFix.includes("grid-row:2"),"The final toolbar stylesheet must define explicit desktop and mobile layouts.");
assert.ok(toolbarFix.includes("@media(min-width:761px) and (max-width:980px)")&&toolbarFix.includes("grid-column:1 / -1!important")&&toolbarFix.includes("grid-row:1;")&&toolbarFix.includes("width:100%!important;gap:6px!important"),"Tablet controls must retain the approved compact toolbar rules.");
assert.ok(toolbarFix.includes("#readingView.active .story-reading-stage .story-text")&&toolbarFix.includes("overflow:visible!important")&&toolbarFix.includes("overscroll-behavior:auto!important"),"Mobile story text must expand naturally instead of becoming a nested scroll area.");
assert.ok(toolbarFix.includes("#readingView.active .reader-card")&&toolbarFix.includes("height:auto!important")&&toolbarFix.includes("overflow:visible!important"),"Mobile reader card must use document flow rather than a fixed-height scrolling panel.");
assert.ok(toolbarFix.includes("body,body.reader-immersive")&&toolbarFix.includes("overflow-y:auto!important"),"Mobile page scrolling must remain available in both normal and immersive reader modes.");
assert.ok(toolbarFix.includes(".reader-bottom{position:static!important"),"Mobile page navigation must not create a sticky nested scrolling region.");
assert.ok(toolbarFix.includes(".chapter-category-filters")&&toolbarFix.includes("flex-wrap:wrap!important")&&toolbarFix.includes("overflow:visible!important"),"Mobile chapter topic filters must wrap naturally instead of introducing a horizontal scrollbar.");
assert.ok(!/reader-control-dock[^}]*overflow-x:auto/s.test(toolbarFix),"The reader control dock must never become a horizontal scroller.");

const textSizeStart=html.indexOf('<div class="reader-inline-text-size"');
const textSizeEnd=html.indexOf('</div>',textSizeStart);
const textSizeControl=textSizeStart>=0&&textSizeEnd>textSizeStart?html.slice(textSizeStart,textSizeEnd+6):"";

assert.ok(textSizeControl.includes('class="reader-text-size-indicator"')&&textSizeControl.indexOf('id="smallerText"')<textSizeControl.indexOf('reader-text-size-indicator')&&textSizeControl.indexOf('reader-text-size-indicator')<textSizeControl.indexOf('id="largerText"'),"Text-size controls must display an A between the decrease and increase buttons.");
assert.ok(fs.readFileSync(path.join(root,"reader-toolbar-final.css"),"utf8").includes(".reader-text-size-indicator"),"The text-size A indicator must have responsive styling in the final reader toolbar layer.");

const navGroupStart=html.indexOf('<div class="reader-toolbar-nav-group"');
const navGroupEnd=html.indexOf('</div>',navGroupStart);
const navGroup=navGroupStart>=0&&navGroupEnd>navGroupStart?html.slice(navGroupStart,navGroupEnd+6):"";
assert.ok(navGroup.includes('id="chapterDrawerToggle"')&&navGroup.includes('id="conceptExplorerToggle"')&&navGroup.indexOf('id="chapterDrawerToggle"')<navGroup.indexOf('id="conceptExplorerToggle"'),"Chapter and concept actions must live together in one ordered navigation group.");
assert.ok(toolbarFix.includes(".reader-drawer-toolbar>.reader-toolbar-nav-group")&&toolbarFix.includes("display:flex!important")&&toolbarFix.includes("gap:8px!important"),"Desktop navigation actions must occupy one flex group rather than competing for the same grid cell.");
assert.ok(toolbarFix.includes(".reader-toolbar-nav-group .concept-toolbar-button[hidden]"),"The hidden Concepts button must stay out of the navigation group until available.");
assert.ok(toolbarFix.includes("grid-template-columns:minmax(0,1fr) 38px!important")&&toolbarFix.includes(".reader-drawer-toolbar>.reader-toolbar-nav-group"),"Mobile navigation and settings must occupy separate top-row grid cells.");
assert.ok(toolbarFix.includes("@media(max-width:760px)")&&toolbarFix.includes("grid-template-columns:repeat(2,minmax(0,1fr))")&&toolbarFix.includes("grid-column:1 / -1!important")&&toolbarFix.includes("grid-row:2!important"),"Mobile controls must retain the approved two-column grid in their own full-width panel.");
assert.ok(!toolbarFix.includes(".reader-drawer-toolbar>.chapter-toolbar-button,")&&!toolbarFix.includes(".reader-drawer-toolbar>.concept-toolbar-button{"),"No individual navigation buttons may be positioned into the same toolbar grid cell.");
