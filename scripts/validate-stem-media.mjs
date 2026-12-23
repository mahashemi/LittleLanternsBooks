import fs from "node:fs";
import assert from "node:assert/strict";
const app=fs.readFileSync("js/app.js","utf8");
const source=fs.readFileSync("_tools/reading-content-source.js","utf8");
const catalog=JSON.parse(fs.readFileSync("content/reading/catalog.json","utf8"));
const sprite=fs.readFileSync("assets/stem-illustrations.svg","utf8");
const visuals=fs.readFileSync("css/reader-visuals.css","utf8");
const enhancements=fs.readFileSync("js/reading-enhancements.js","utf8");
const layout=fs.readFileSync("css/reader-layout.css","utf8");
const media=[...source.matchAll(/media:m\("([^"]+)","([^"]+)","([^"]+)"\)/g)];
const symbols=new Set([...sprite.matchAll(/<symbol id="([^"]+)"/g)].map(match=>match[1]));
const pageMedia=[];
for(const chapter of catalog.chapters)for(const file of chapter.pageFiles){
 const page=JSON.parse(fs.readFileSync("content/reading/"+file,"utf8"));
 if(page.media)pageMedia.push(page.media);
}
assert.equal(media.length,20,"Expected 20 authored STEM page illustrations in the source curriculum.");
assert.equal(pageMedia.length,20,"All authored STEM illustrations must be in separately requested page payloads.");
assert.ok(!app.includes("exploreUrl")&&!app.includes("exploreLabel"),"External activity links must not be added to child page media.");
assert.ok(!app.includes("current.chapterSourceUrl"),"External source URLs must not be rendered in the child reading pane.");
assert.ok(app.includes('$("sourceNoteText").innerHTML=linkQuranSourceNote(chapter.source);'),"Keep source attribution without loading external activity pages.");
assert.ok(app.includes('loadStyleOnce("./css/reader-visuals.css")'),"Reader visuals must load only when the reader is opened.");
assert.ok(visuals.includes(".story-art{display:none!important}"),"Decorative chapter art must stay out of the reading pane until requested.");
assert.ok(!visuals.includes("little-lanterns-art-drift"),"Background artwork animation must not run in the reading pane.");
assert.ok(visuals.includes("#readingView.active .story-reading-stage .story-art"),"The on-demand art panel must be available in the reader.");
assert.ok(layout.includes(".concept-animation-stage"),"Concept illustrations must be available in the on-demand concept modal.");
assert.ok(layout.includes("prefers-reduced-motion:reduce"),"Concept animation must respect reduced-motion settings.");
for(const term of ["atoms","electrons","photons","lasers","galaxies","nebulae","exoplanets","orbits","planets","robots","sensors","genes","habitats","nutrient","scientists","gravity"])assert.ok(enhancements.includes(term+':"'),"Missing child-friendly glossary definition: "+term);
assert.ok(enhancements.includes("if (localMeaning || isKeyConcept)"),"Locally defined words and key concepts must receive visual emphasis.");
assert.ok(enhancements.includes('data-char-start="'),"Rendered word spans must expose source character offsets.");
assert.ok(enhancements.includes("speechSearchFrom"),"Word offsets must be calculated against the original paragraph.");
assert.ok(app.includes("startSpeechFallback"),"Narration must have a fallback when speech boundary events are absent.");
assert.ok(app.includes("clearSpeechFallback"),"Narration fallback timers must be cleaned up on pause, stop and cancellation.");
assert.ok(app.includes("node.dataset.charStart"),"Narration highlighting must map character positions to rendered word spans.");
assert.ok(app.includes("lastBoundaryAt"),"Fallback progression must yield to real speech boundary events.");
for(const [,id,alt,caption] of media){assert.ok(symbols.has(id),"Missing SVG symbol: "+id);assert.ok(alt.trim().length>12,"Image alt text is too short: "+id);assert.ok(caption.trim().length>10,"Image caption is too short: "+id);}
for(const title of ["Tiny World, Big Ideas","Space ABC","The Little Scientist’s Discovery Primer","Meet the Robots","The Secret Code Inside You","Worlds Beyond Our Sun"])assert.ok(catalog.chapters.some(chapter=>chapter.title===title),"Missing STEM chapter: "+title);
console.log("Validated "+pageMedia.length+" on-demand STEM illustrations and "+symbols.size+" SVG symbols.");
