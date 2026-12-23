import fs from "node:fs";
import assert from "node:assert/strict";
const html=fs.readFileSync("index.html","utf8");
const app=fs.readFileSync("js/app.js","utf8");
const language=fs.readFileSync("js/learner-language.js","utf8");
const css=fs.readFileSync("css/learner-language.css","utf8");
const workflow=fs.readFileSync(".github/workflows/pages.yml","utf8");
for(const id of ["learnerLanguage","learnerLanguageGlobal"]){
 assert.ok(html.includes('id="'+id+'"'),"Missing learner language selector: "+id);
 const start=html.indexOf('id="'+id+'"'),select=html.slice(start,html.indexOf("</select>",start));
 for(const code of ["en","ar","fa","ur"])assert.ok(select.includes('value="'+code+'"'),"Missing "+code+" option in "+id);
}
assert.ok(app.includes('loadStyleOnce("./css/learner-language.css")'),"Learner-language CSS must load on request.");
assert.ok(app.includes('loadScriptOnce("./js/learner-language.js")'),"Learner-language module must load on request.");
assert.ok(app.includes('addEventListener("change",()=>loadLearnerLanguage(select.value)'),"Language selectors must trigger the lazy loader.");
assert.ok(workflow.includes("node --check js/learner-language.js"),"CI must syntax-check learner-language.js.");
for(const code of ["ar:","fa:","ur:"])assert.ok(language.includes(code),"Missing UI translations for "+code);
for(const word of ["bark","log","pulp","fibre","fiber","press","screen","sheet","roller","chip","branch","tree","wood","paper","recycle","atom","electron","photon","quantum","laser","galaxy","nebula","exoplanet","orbit","gravity","robot","sensor","dna","gene","cell","ecosystem","photosynthesis","habitat","experiment","prediction","observation","scientist","atoms","electrons","photons","lasers","galaxies","nebulae","exoplanets","orbits","black","hole","telescope","asteroid","comet","planet","planets","robots","sensors","genes","cells","helix","pollination","evaporation","condensation","watercycle","biodiversity","habitats","nutrient","nutrients","observe","scientists","energy","electricity","artificial","intelligence"])assert.ok(language.includes(word+":{"),"Missing curated glossary entry: "+word);
assert.ok(language.includes('document.documentElement.dir=language==="en"?"ltr":"rtl"'),"Interface direction must follow selected language.");
assert.ok(language.includes('passage.lang="en";passage.dir="ltr"'),"English passages must remain LTR.");
assert.ok(language.includes('localStorage.setItem("littleLanternsLearnerLanguage",language)'),"Learner language preference must persist.");
assert.ok(language.includes("translateTree()"),"Dynamic interface text must be translated.");
assert.ok(css.includes("body.learner-rtl")&&css.includes(".story-reading-stage")&&css.includes("direction:ltr"),"RTL layout rules must preserve English reading direction.");
const enhancements=fs.readFileSync("js/reading-enhancements.js","utf8");
for(const word of ["bark","chip","fibre","fiber","log","pulp","press","roller","screen","sheet","wood"])assert.ok(enhancements.includes(word+":"),"Missing English child-friendly paper vocabulary: "+word);
assert.ok(enhancements.includes("contextualGlossaryMeaning"),"Glossary definitions must use story context.");
assert.ok(enhancements.includes("translateMeaning(word, initialMeaning)"),"Word meanings must use the selected learner language.");
assert.ok(enhancements.includes("meaningNode.dataset.englishMeaning = definition"),"Keep English source meaning for language switching.");
console.log("Validated language controls and on-demand Arabic, Persian and Urdu support.");
