// The browser starts with an empty reader. Only the small chapter catalogue and
// the requested page are fetched when the learner opens Reading.
let storyPages=[];
let readingChapters=[];
let chapterCategories=[
 {id:"science",label:"Science & Nature",icon:"🔬",color:"blue"},
 {id:"akhlaq",label:"Akhlaq",icon:"🌱",color:"green"},
 {id:"aqaid",label:"Aqaid",icon:"🌙",color:"lilac"},
 {id:"quran",label:"Qur'an & Ahlulbayt",icon:"📖",color:"peach"},
 {id:"society",label:"People & Society",icon:"🤝",color:"gold"},
 {id:"discovery",label:"Thinking & Discovery",icon:"💡",color:"mint"},
 {id:"sahifa",label:"Sahifa Sajjadiya",icon:"🌙",color:"mint"}
];
let activeChapterCategory="all";
let activeChapterIndex=-1;
let currentPageNumber=1;
let readingCatalog=null;
let readingCatalogPromise=null;
let readingSearchIndex=null;
let readingSearchPromise=null;
let pageLoadToken=0;
let routeChangeToken=0;
const readingMemoryCache=new Map();
const lazyScripts=new Map();
const lazyStyles=new Map();

const syllables = {
  about:["a","bout"], advice:["ad","vice"], against:["a","gainst"], ago:["a","go"], allah:["Al","lah"],
  also:["al","so"], before:["be","fore"], brothers:["broth","ers"],
  carefully:["care","ful","ly"], cannot:["can","not"], challenges:["chal","len","ges"],
  chosen:["cho","sen"], continued:["con","tin","ued"], decided:["de","cid","ed"], enemy:["en","e","my"],
  eleven:["e","lev","en"], excitement:["ex","cite","ment"], father:["fa","ther"],
  follow:["fol","low"], hopeful:["hope","ful"], harmful:["harm","ful"], important:["im","por","tant"],
  jealous:["jeal","ous"], listened:["lis","tened"], listen:["lis","ten"],
  loving:["lov","ing"], many:["man","y"], matters:["mat","ters"],
  meaning:["mean","ing"], morning:["morn","ing"], others:["oth","ers"], patience:["pa","tience"], people:["peo","ple"],
  patient:["pa","tient"], peaceful:["peace","ful"], remain:["re","main"],
  remembered:["re","mem","bered"], reminded:["re","mind","ed"], reminds:["re","minds"], secret:["se","cret"], shaytan:["Shay","tan"],
  special:["spe","cial"], story:["sto","ry"], something:["some","thing"],
  teaches:["teach","es"], truthful:["truth","ful"], understand:["un","der","stand"],
  understood:["un","der","stood"], unhappy:["un","hap","py"], wanted:["want","ed"],
  very:["ver","y"], wonderful:["won","der","ful"], yusuf:["Yu","suf"], yaqub:["Ya","qub"]
};
const oneSyllable = new Set((
  "a an and be best bow boy bring but care close could did dream dreams feared feel felt for from good grow had he hearts him his in is it keep kind knew knows learn life lived long loved make might named night not of one or our plan safe saw see seemed shared should some stars sun teach tell that the them there they things to told trust us warned was we went what with wise words would"
).split(/\s+/).filter(Boolean));
const soundGuides = {
  lived: "Short i, as in sit; finish with a d sound.",
  loved: "Short u, as in sun; finish with a d sound.",
  feared: "The vowel sounds like ear in hear; finish with d.",
  seemed: "Hold the ee sound, then finish with d.",
  named: "The a says its name; finish with d.",
  warned: "The vowel sounds like or; finish with d.",
  helped: "The ending is a t sound.",
  asked: "The ending is a t sound.",
  shared: "The vowel sounds like air; finish with d.",
  listened: "The -ed ending sounds like d; it does not add a syllable.",
  wanted: "Here, -ed sounds like id and adds a syllable.",
  decided: "The -ed ending sounds like id and adds a syllable.",
  reminded: "The -ed ending sounds like id and adds a syllable.",
  remembered: "The -ed ending sounds like id and adds a syllable."
};
const meanings = {
  wonderful:"Very special or amazing.", excitement:"A happy, eager feeling when something important happens.",
  carefully:"With attention, so you do something thoughtfully.", understood:"Knew what something meant.",
  secret:"Something kept private.", jealous:"Feeling upset because someone else has something you wish you had.",
  peaceful:"Calm inside, with no worry or fighting.", advice:"A helpful idea that guides what you should do.",
  patience:"Staying calm while you wait or face something difficult.", truthful:"Honest; saying what is true.",
  about:"On the subject of something.", against:"In opposition to something.", ago:"A time before now.",
  also:"In addition.", before:"Earlier than a particular time.", brothers:"Boys or men who share the same parent or parents.",
  challenges:"Difficult things that test your effort.", continued:"Kept doing something; did not stop.", decided:"Made a choice after thinking.",
  enemy:"Someone or something that tries to harm you.", eleven:"The number after ten.", father:"A male parent; a dad.",
  follow:"To do what someone advises, or go after them.", hopeful:"Feeling that something good may happen.",
  harmful:"Able to hurt or cause damage.", important:"Something that matters a lot.", listened:"Paid attention to what someone said.",
  listen:"To use your ears and pay attention.", loving:"Showing care, kindness and affection.", matters:"Things or subjects that are important.",
  meaning:"What a word, action or message tells us.", morning:"The early part of the day, after night.", people:"Human beings; men, women and children.",
  patient:"Able to wait calmly.", remain:"To stay; to continue being in a state.", remembered:"Kept something in your mind from before.",
  reminds:"Helps someone remember.", shaytan:"The name used in Islam for Satan, who tempts people to do wrong.",
  special:"Different from ordinary things in an important way.", story:"A telling of events, real or imagined.", teaches:"Helps someone learn.",
  understand:"To know what something means.", wanted:"Wished for or hoped to have something.", very:"To a great degree.",
  yusuf:"Prophet Yusuf (Joseph), whose story is told in the Qur'an.", yaqub:"Prophet Yaqub (Jacob), the father of Prophet Yusuf.",
  allah:"The Arabic name for God, the One worthy of worship.", dream:"Pictures or events your mind experiences while you sleep.",
  stars:"Tiny-looking points of light in the night sky; huge suns far away.", sun:"The star that gives Earth light and warmth.",
  moon:"The bright object we see at night; it travels around Earth.", bow:"To bend your head or body forward to show respect.",
  warned:"Told someone about danger so they could be careful.", feared:"Felt afraid that something bad might happen.",
  plan:"An idea about what someone intends to do.", safe:"Free from danger or harm.", wise:"Good at making thoughtful choices.",
  kind:"Caring and gentle toward others.", trust:"To feel sure that someone is good, honest or reliable.",
  life:"The time during which a person is alive.", grow:"To become bigger, older or more developed.",
  shared:"Gave or told something to another person.", care:"Kind attention; looking after someone or something.",
  best:"The very finest or most helpful.", words:"Things we say or write; parts of language.", night:"The dark part of each day when the sun is not visible."
};
Object.assign(meanings, {
  long:"Lasting for a lot of time, or measuring a great distance.",
  lived:"Stayed in a place; made a home there.", boy:"A male child.",
  named:"Gave someone or something a name.", saw:"Looked at something with your eyes.",
  seemed:"Looked or felt as if something were true.", told:"Said something to another person.",
  went:"Moved from one place to another.", might:"Could possibly happen.",
  make:"To create or do something.", feared:"Was afraid that something bad might happen.",
  reminded:"Helped someone remember something.", knew:"Already understood or had information.",
  felt:"Had a feeling or emotion.", decided:"Made a choice after thinking.",
  some:"A number or amount, but not all.", dreams:"Pictures and events your mind experiences while you sleep.",
  bring:"To carry or take something with you.", lesson:"Something useful that we learn.",
  cannot:"Are not able to do something.", see:"To notice something with your eyes.",
  keep:"To continue having or doing something.", hearts:"The organs in our chests; also a word for our feelings.",
  close:"Near to someone or something.", good:"Kind, helpful, or right.",
  there:"In that place.", what:"A word used to ask about a thing or idea.",
  be:"To exist or have a particular state.", is:"A word that tells what someone or something is.",
  was:"The past form of 'is' or 'am'.", had:"Owned, held, or experienced something in the past.",
  his:"Belonging to a boy or man.", him:"A word used when talking about a boy or man.",
  he:"A word used instead of a boy's or man's name.", it:"A word used for a thing or animal.",
  they:"A word used for two or more people or things.", us:"A word meaning 'you and me' or 'our group'.",
  we:"A word meaning 'you and me' or 'our group'.", our:"Belonging to us.",
  an:"A word used before a word that begins with a vowel sound.",
  a:"A word used before one person or thing.", the:"A word used for a particular person or thing.",
  and:"A word that joins words or ideas.", but:"A word that shows a difference between two ideas.",
  not:"A word that makes a statement negative.", in:"Inside or within something.",
  of:"A word that shows belonging or connection.", to:"A word that can show direction or purpose.",
  for:"A word that can show who receives or benefits from something.",
  would:"A word used to talk about what may happen in a situation.",
  should:"A word used to say what is a good or right thing to do.",
  learn:"To get knowledge or a new skill.", tell:"To say something or give information.",
  are:"A word used to describe people or things now.", one:"The number 1; a single person or thing."
});
Object.assign(meanings, {
  knows:"Has learned or understands something.",
  loved:"Cared for someone very much.",
  many:"A large number of people or things.",
  much:"A large amount.",
  remember:"To keep something in your mind, or bring it back to your mind.",
  that:"A word used to point to a particular person, thing, or idea.",
  with:"Together with; having or using something.",
  teach:"To help someone learn.",
  title:"The name of a story, book, or piece of writing."
});
let page=0,
  mode=(()=>{try{const v=localStorage.getItem("littleLanternsReadingMode");return ["normal","mixed","syllables"].includes(v)?v:"normal";}catch(e){return "normal";}})(),
  fontSize=(()=>{try{return Math.max(16,Math.min(28,Number(localStorage.getItem("littleLanternsFontSize"))||19));}catch(e){return 19;}})(),
  showWordBorders=(()=>{try{return localStorage.getItem("littleLanternsWordBorders")==="true";}catch(e){return false;}})();
const $=id=>document.getElementById(id);
const storyText=$("storyText");
let activeWordTarget=null;
function openWordModal(target){
  if(isReadingStory)stopReading();
  activeWordTarget=target;
  $("wordDisplay").textContent=target.dataset.word||"";
  $("wordBreakdown").textContent=target.dataset.parts||"";
  $("wordMeaning").textContent=target.dataset.meaning||"A child-friendly definition is not available yet.";
  $("hearMeaning").disabled=false;
  const dialog=$("wordPanel");
  if(!dialog.open)dialog.showModal();
  speakText(target.dataset.word||"");
}
function closeWordModal(){
  const dialog=$("wordPanel");
  if("speechSynthesis" in window)window.speechSynthesis.cancel();
  activeUtterance=null;
  if(dialog.open)dialog.close();
  else if(activeWordTarget?.isConnected)activeWordTarget.focus();
}
$("closeWord").addEventListener("click",closeWordModal);
$("wordPanel").addEventListener("click",event=>{if(event.target===$("wordPanel"))closeWordModal();});
$("wordPanel").addEventListener("close",()=>{
  if("speechSynthesis" in window)window.speechSynthesis.cancel();
  activeUtterance=null;
  if(activeWordTarget?.isConnected)activeWordTarget.focus();
  activeWordTarget=null;
});
$("hearMeaning").addEventListener("click",()=>speakText($("wordMeaning").textContent));
$("hearWord").addEventListener("click",()=>speakText($("wordDisplay").textContent));
function escapeHtml(value){return value.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function tokenInfo(token){
  const match=token.match(/[A-Za-z]+(?:'[A-Za-z]+)?/);
  if(!match)return null;
  const original=match[0], possessive=/'s$/i.test(original);
  const base=possessive?original.slice(0,-2):original;
  const reviewed=syllables[base.toLowerCase()]||null;
  const parts=reviewed;
  const isKnownOne=oneSyllable.has(base.toLowerCase());
  return {original,base,possessive,parts,isKnownOne,reviewed:!!reviewed,known:!!reviewed||isKnownOne};
}
const keyConceptWords=new Set([
  "atom","atoms","cell","cells","photon","photons","electron","electrons","quantum","laser","lasers",
  "asteroid","black","comet","galaxy","star","stars","orbit","planet","planets","telescope","scientist",
  "scientists","prediction","sensor","sensors","robot","robots","artificial","intelligence","dna","gene",
  "genes","exoplanet","exoplanets","transit","wobble","nebula","universe","gravity","energy"
]);
function renderParagraph(paragraph){
  return paragraph.split(/(\s+)/).map(piece=>{
    if(/^\s+$/.test(piece))return piece;
    const info=tokenInfo(piece);
    if(!info)return escapeHtml(piece);
    const {original,base,possessive,parts,known,isKnownOne,reviewed}=info;
    const before=piece.slice(0,piece.indexOf(original));
    const after=piece.slice(piece.indexOf(original)+original.length);
    const isMulti=!!parts&&parts.length>1;
    const shouldBreak=mode==="syllables"?isMulti:mode==="mixed"?(isMulti&&base.length>=6):false;
    const shown=shouldBreak?parts.join("-")+(possessive?"'s":""):original;
    const breakdown=parts?parts.join("-")+(possessive?"'s":"")+(soundGuides[base.toLowerCase()]?" · "+soundGuides[base.toLowerCase()]:""):soundGuides[base.toLowerCase()]||"";
    const meaning=meanings[base.toLowerCase()]||"Ask a parent or teacher to explain this word, then try using it in your own sentence.";
    const classes=[];
    if(shouldBreak)classes.push(mode==="mixed"?"mixed-word":"syllabified");
    if(keyConceptWords.has(base.toLowerCase()))classes.push("key-concept");
    const className=classes.join(" ");
    return escapeHtml(before)+'<span class="story-word '+className+'" tabindex="0" role="button" data-word="'+escapeHtml(original)+'" data-parts="'+escapeHtml(breakdown)+'" data-meaning="'+escapeHtml(meaning)+'" aria-label="'+escapeHtml(original)+'">'+escapeHtml(shown)+'</span>'+escapeHtml(after);
  }).join("");
}
function renderChapterCategoryFilters(){
 const host=$("chapterCategoryFilters");if(!host)return;
 const counts=Object.fromEntries(chapterCategories.map(category=>[category.id,readingChapters.filter(chapter=>chapter.category===category.id).length]));
 host.innerHTML='<button class="category-filter '+(activeChapterCategory==="all"?"active":"")+'" data-category="all" type="button" aria-pressed="'+(activeChapterCategory==="all")+'">All <span>'+readingChapters.length+'</span></button>'+
 chapterCategories.map(category=>'<button class="category-filter category-'+category.color+' '+(activeChapterCategory===category.id?"active":"")+'" data-category="'+category.id+'" type="button" aria-pressed="'+(activeChapterCategory===category.id)+'" '+(counts[category.id]===0?'disabled title="More chapters coming soon"':'')+'><span class="category-filter-icon">'+category.icon+'</span>'+escapeHtml(category.label)+' <span>'+counts[category.id]+'</span></button>').join("");
}
function renderHomeLibrary(){
 const host=$("homeStoryLibrary");if(!host)return;
 const count=$("homeChapterCount");const filterHost=$("homeCategoryFilters");
 if(!readingCatalog){if(count)count.textContent="Loading stories…";return;}
 const counts=Object.fromEntries(chapterCategories.map(category=>[category.id,readingChapters.filter(chapter=>chapter.category===category.id).length]));
 if(filterHost){
  filterHost.innerHTML='<button class="home-filter-chip '+(activeChapterCategory==="all"?"active":"")+'" type="button" data-home-category="all" aria-pressed="'+(activeChapterCategory==="all")+'">All stories <span>'+readingChapters.length+'</span></button>'+
   chapterCategories.filter(category=>counts[category.id]>0).map(category=>'<button class="home-filter-chip '+(activeChapterCategory===category.id?"active":"")+'" type="button" data-home-category="'+category.id+'" aria-pressed="'+(activeChapterCategory===category.id)+'"><span>'+category.icon+'</span> '+escapeHtml(category.label)+' <span>'+counts[category.id]+'</span></button>').join("");
 }
 const query=($("homeChapterSearch")?.value||"").trim().toLowerCase();
 const tokens=query.match(/[a-z0-9]+/g)||[];
 const matches=readingChapters.map((chapter,index)=>({chapter,index})).filter(({chapter})=>{
  if(activeChapterCategory!=="all"&&chapter.category!==activeChapterCategory)return false;
  if(!query)return true;
  const metadata=[chapter.title,chapter.subtitle,chapter.source,chapter.takeaway,...(chapter.tags||[])].join(" ").toLowerCase();
  if(metadata.includes(query))return true;
  return !!readingSearchIndex&&tokens.length>0&&tokens.every(term=>(readingSearchIndex.terms[term]||[]).includes(chapter.id));
 });
 if(count)count.textContent=query?matches.length+" result"+(matches.length===1?"":"s"):readingChapters.length+" reading adventures";
 host.innerHTML=matches.length?matches.slice(0,9).map(({chapter,index})=>{
  const category=chapterCategories.find(item=>item.id===chapter.category);
  const colors={science:"science",akhlaq:"akhlaq",aqaed:"aqaed",sahifa:"sahifa"};
  return '<button class="home-story-card '+(colors[chapter.category]||"general")+'" data-home-chapter="'+index+'" type="button"><span class="home-story-art">'+(chapter.icon||"📖")+'</span><span class="home-story-meta">'+escapeHtml(category?.label||"READING")+'</span><strong>'+escapeHtml(chapter.title)+'</strong><small>'+escapeHtml(chapter.subtitle||chapter.takeaway||"A little adventure awaits.")+'</small><span class="home-story-open">Read this story <b>→</b></span></button>';
 }).join(""):'<div class="home-no-results"><span>🔎</span><b>No stories found just yet.</b><small>Try another search or choose a different topic.</small></div>';
}
async function handleHomeChapterSearch(){
 const query=($("homeChapterSearch")?.value||"").trim();
 if(query.length>=2&&!readingSearchIndex){
  if($("homeChapterCount"))$("homeChapterCount").textContent="Searching the reading pages…";
  try{await loadReadingSearchIndex();}catch(error){showToast("Full-text search is temporarily unavailable.");}
 }
 renderHomeLibrary();
}
$("homeChapterSearch")?.addEventListener("input",handleHomeChapterSearch);
$("homeCategoryFilters")?.addEventListener("click",event=>{
 const button=event.target.closest("[data-home-category]");if(!button)return;
 activeChapterCategory=button.dataset.homeCategory;renderHomeLibrary();renderChapterCategoryFilters();renderStoryLibrary();
});
$("homeStoryLibrary")?.addEventListener("click",async event=>{
 const button=event.target.closest("[data-home-chapter]");if(!button)return;
 const index=Number(button.dataset.homeChapter);
 activateView("reading");await ensureReadingReady();
 const loaded=await loadReadingPage(index,1);
 if(loaded){syncReadingRoute();renderStoryLibrary();}
});
function renderStoryLibrary(){
 const host=$("storyLibrary");if(!host)return;
 if(!readingCatalog){host.innerHTML='<p class="reading-no-results">Open Reading to load the chapter catalogue.</p>';return;}
 renderChapterCategoryFilters();
 const query=($("chapterSearch")?.value||"").trim().toLowerCase();
 const queryTokens=query.match(/[a-z0-9]+/g)||[];
 const matches=readingChapters.map((chapter,index)=>({chapter,index})).filter(({chapter})=>{
  if(activeChapterCategory!=="all"&&chapter.category!==activeChapterCategory)return false;
  if(!query)return true;
  const metadata=[chapter.title,chapter.subtitle,chapter.source,chapter.takeaway,...(chapter.tags||[])].join(" ").toLowerCase();
  if(metadata.includes(query))return true;
  return !!readingSearchIndex&&queryTokens.length>0&&queryTokens.every(term=>(readingSearchIndex.terms[term]||[]).includes(chapter.id));
 });
 const count=$("chapterSearchCount");
 if(count){const category=chapterCategories.find(item=>item.id===activeChapterCategory);count.textContent=query?matches.length+" chapter"+(matches.length===1?"":"s")+" found":activeChapterCategory==="all"?readingChapters.length+" adventures to explore":matches.length+" chapters · "+(category?category.label:"");}
 const search=$("chapterSearch");if(search)search.setAttribute("aria-label","Search all "+readingChapters.length+" reading chapters");
 host.innerHTML=matches.length?matches.map(({chapter,index})=>'<button class="story-choice '+(index===activeChapterIndex?"selected":"")+'" data-chapter="'+index+'" type="button"><span class="story-thumb">'+chapter.icon+'</span><span class="story-choice-copy"><b>'+escapeHtml(chapter.title)+'</b><small>'+escapeHtml(chapter.subtitle||"Open this chapter to read its pages.")+'</small><small class="story-category-label">'+escapeHtml(chapterCategories.find(item=>item.id===chapter.category)?.label||"")+'</small></span>'+(index===activeChapterIndex?'<span class="choice-check">✓</span>':'')+'</button>').join(""):'<div class="reading-no-results">'+(activeChapterCategory!=="all"&&!readingChapters.some(chapter=>chapter.category===activeChapterCategory)?"More adventures in this collection are coming soon.":"No chapters match that search. Try another word.")+'</div>';
}
$("chapterCategoryFilters")?.addEventListener("click",event=>{
 const button=event.target.closest("[data-category]");if(!button||button.disabled)return;
 activeChapterCategory=button.dataset.category;renderChapterCategoryFilters();renderStoryLibrary();
});
async function handleChapterSearch(){
 const query=($("chapterSearch")?.value||"").trim();
 if(query.length>=2&&!readingSearchIndex){
  const count=$("chapterSearchCount");if(count)count.textContent="Searching the reading pages…";
  try{await loadReadingSearchIndex();}catch(error){showToast("Full-text search is temporarily unavailable.");}
 }
 renderStoryLibrary();
}
$("chapterSearch")?.addEventListener("input",handleChapterSearch);
$("storyLibrary")?.addEventListener("click",async event=>{
 const button=event.target.closest("[data-chapter]");if(!button)return;
 if(isReadingStory)stopReading();
 const index=Number(button.dataset.chapter);
 const loaded=await loadReadingPage(index,1);
 if(loaded){syncReadingRoute();closeChapterDrawer();}
});
function openChapterDrawer(){
  closeSettingsDrawer(false);
  document.body.classList.add("chapter-drawer-open");
  $("storySidebar").setAttribute("aria-hidden","false");
  $("chapterDrawerToggle").setAttribute("aria-expanded","true");
  $("settingsDrawerToggle").setAttribute("aria-expanded","false");
  $("closeChapterDrawer").focus();
}
function closeChapterDrawer(restoreFocus=true){
  document.body.classList.remove("chapter-drawer-open");
  $("storySidebar").setAttribute("aria-hidden","true");
  $("chapterDrawerToggle").setAttribute("aria-expanded","false");
  if(restoreFocus)$("chapterDrawerToggle").focus();
}
function openSettingsDrawer(){
  closeChapterDrawer(false);
  document.body.classList.add("settings-drawer-open");
  $("settingsSidebar").setAttribute("aria-hidden","false");
  $("settingsDrawerToggle").setAttribute("aria-expanded","true");
  $("chapterDrawerToggle").setAttribute("aria-expanded","false");
  $("closeSettingsDrawer").focus();
}
function closeSettingsDrawer(restoreFocus=true){
  document.body.classList.remove("settings-drawer-open");
  $("settingsSidebar").setAttribute("aria-hidden","true");
  $("settingsDrawerToggle").setAttribute("aria-expanded","false");
  if(restoreFocus)$("settingsDrawerToggle").focus();
}
$("chapterDrawerToggle").addEventListener("click",()=>{
  document.body.classList.contains("chapter-drawer-open")?closeChapterDrawer():openChapterDrawer();
});
$("conceptExplorerToggle").addEventListener("click",openConceptModal);
document.querySelectorAll("[data-open-concepts]").forEach(button=>button.addEventListener("click",openConceptModal));
$("previousConcept").addEventListener("click",()=>navigateConceptPage(-1));
$("nextConcept").addEventListener("click",()=>navigateConceptPage(1));
$("hearConcept").addEventListener("click",()=>{const slide=conceptSlides[conceptSlideIndex];if(slide)speakConceptNarration(slide.caption||slide.alt);});
$("closeConceptModal").addEventListener("click",()=>$("conceptModal").close());
$("conceptModal").addEventListener("click",event=>{if(event.target===$("conceptModal"))$("conceptModal").close();});
$("conceptModal").addEventListener("close",()=>$("conceptExplorerToggle").focus());
$("settingsDrawerToggle").addEventListener("click",()=>{
  document.body.classList.contains("settings-drawer-open")?closeSettingsDrawer():openSettingsDrawer();
});
$("closeChapterDrawer").addEventListener("click",()=>closeChapterDrawer());
$("closeSettingsDrawer").addEventListener("click",()=>closeSettingsDrawer());
$("readerDrawerScrim").addEventListener("click",()=>{
  closeChapterDrawer(false);
  closeSettingsDrawer(false);
});
document.addEventListener("keydown",event=>{
  if(event.key!=="Escape")return;
  if(document.body.classList.contains("chapter-drawer-open"))closeChapterDrawer();
  else if(document.body.classList.contains("settings-drawer-open"))closeSettingsDrawer();
  else if(document.body.classList.contains("reader-immersive"))setImmersiveMode(false);
});
function quranAyahUrl(surah,ayah){
  return "https://mahashemi.github.io/QuranMemorizer/#/surah/"+surah+"/ayah/"+ayah;
}
function linkQuranReferences(rendered,paragraph,current){
  const refs=[...paragraph.matchAll(/([0-9]{1,3}):([0-9]{1,3})(?:[–-]([0-9]{1,3}))?/g)];
  let linked=rendered.replace(/([0-9]{1,3}):([0-9]{1,3})(?:[–-]([0-9]{1,3}))?/g,(match,surah,ayah)=>'<a class="quran-ayah-link" href="'+quranAyahUrl(surah,ayah)+'" target="_blank" rel="noopener noreferrer" aria-label="Open Qur\'an surah '+surah+', ayah '+ayah+' to listen">'+match+'</a>');
  if(!refs.length && /Qur['’]an|Surah/i.test(paragraph)){
    const sourceRefs=[...(current.chapterSource||"").matchAll(/([0-9]{1,3}):([0-9]{1,3})/g)];
    const namedSurahs=[["an-nas",114],["al-falaq",113],["al-kawthar",108],["al-asr",103],["al-shams",91],["yusuf",12]];
    const namedSurah=namedSurahs.find(([name])=>paragraph.toLowerCase().includes(name));
    const selectedRef=namedSurah?sourceRefs.find(ref=>Number(ref[1])===namedSurah[1]):sourceRefs[0];
    if(selectedRef){
      const [,surah,ayah]=selectedRef;
      const link='<a class="quran-ayah-link" href="'+quranAyahUrl(surah,ayah)+'" target="_blank" rel="noopener noreferrer" aria-label="Open Qur\'an surah '+surah+', ayah '+ayah+' to listen">';
      linked=linked.replace(/(<span[^>]*>Qur['’]an<\/span>)/i,link+'$1</a>');
      if(linked===rendered)linked=linked.replace(/(<span[^>]*>Surah<\/span>)/i,link+'$1</a>');
    }
  }
  return linked;
}
function linkQuranSourceNote(source){
  return escapeHtml(source||"Educational retelling; see the chapter note.").replace(/([0-9]{1,3}):([0-9]{1,3})(?:[–-]([0-9]{1,3}))?/g,(match,surah,ayah)=>'<a class="quran-ayah-link" href="'+quranAyahUrl(surah,ayah)+'" target="_blank" rel="noopener noreferrer" aria-label="Open Qur\'an surah '+surah+', ayah '+ayah+' to listen">'+match+'</a>');
}
let conceptSlides=[];
let conceptSlideIndex=0;
function conceptMediaForPage(pageData){
 const media=pageData.chapterMedia||pageData.media;
 const visual=media&&/^[a-z0-9-]+$/.test(media.visual||"")?media.visual:null;
 const art=/^[a-z0-9-]+$/.test(pageData.chapterArt||"")?pageData.chapterArt:"dream";
 const paragraphs=(pageData.paragraphs||[]).map(text=>String(text||"").replace(/^\s*(?:\d+[.)]\s*|[-•]\s*)/,"").trim()).filter(Boolean);
 const isGeneric=value=>/look closely at this picture|find the idea in the story|look closer/i.test(String(value||""));
 const authoredCaption=media&&media.caption&&!isGeneric(media.caption)?media.caption.trim():"";
 const meaningfulAlt=media&&media.alt&&!isGeneric(media.alt)?media.alt.trim():"";
 const storyIdea=paragraphs.find(text=>text.length>35)||paragraphs[0]||pageData.chapterTakeaway||pageData.takeaway||pageData.chapterTitle||pageData.title||"This part teaches an important idea.";
 const caption=authoredCaption||meaningfulAlt||storyIdea;
 return {sprite:visual?"./assets/stem-illustrations.svg#"+visual:"./assets/reading-illustrations.svg#"+art,title:pageData.title||pageData.chapterTitle||"Explore the idea",alt:meaningfulAlt||(pageData.title||pageData.chapterTitle||"Lesson")+" illustration",caption,paragraphs};
}
function renderConceptExplorer(current){
 conceptSlides=[conceptMediaForPage(current)];
 conceptSlideIndex=0;
 showConceptSlide(conceptSlideIndex,false);
}
function prepareConceptNarration(text){
 const clean=String(text||"").replace(/\s+/g," ").trim();
 if(!clean)return "";
 const punctuated=clean.replace(/\s+([,.;:!?])/g,"$1").replace(/([.!?])(?=[A-Z])/g,"$1 ").replace(/\s+/g," ");
 return /[.!?…]["')\]]?$/.test(punctuated)?punctuated:punctuated+".";
}
let conceptNarrationToken=0;
function speakConceptNarration(text){
 const narration=prepareConceptNarration(text);
 if(!narration)return;
 if(!("speechSynthesis" in window)){showToast("Audio is not available in this browser.");return;}
 if(isReadingStory)stopReading();
 const token=++conceptNarrationToken;
 window.speechSynthesis.cancel();
 const sentences=narration.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g)||[narration];
 const speakAt=index=>{
  if(token!==conceptNarrationToken||index>=sentences.length)return;
  const sentence=sentences[index].trim();
  if(!sentence){speakAt(index+1);return;}
  const utterance=new SpeechSynthesisUtterance(sentence);
  applySpeechVoice(utterance);
  utterance.rate=speechRate;
  utterance.onend=()=>{if(token===conceptNarrationToken&&index+1<sentences.length)setTimeout(()=>speakAt(index+1),420);};
  utterance.onerror=()=>{if(token===conceptNarrationToken&&index+1<sentences.length)setTimeout(()=>speakAt(index+1),420);};
  activeUtterance=utterance;
  window.speechSynthesis.speak(utterance);
 };
 speakAt(0);
}
function showConceptSlide(index,announce){
 if(!conceptSlides.length)return;
 conceptSlideIndex=Math.max(0,Math.min(index,conceptSlides.length-1));
 const slide=conceptSlides[conceptSlideIndex],stage=$("conceptAnimation");
 stage.innerHTML='<span class="concept-orbit concept-orbit-one" aria-hidden="true"></span><span class="concept-orbit concept-orbit-two" aria-hidden="true"></span><svg viewBox="0 0 320 200" role="presentation" focusable="false"><use href="'+slide.sprite+'" xlink:href="'+slide.sprite+'"></use></svg><span class="concept-spark concept-spark-one" aria-hidden="true">✦</span><span class="concept-spark concept-spark-two" aria-hidden="true">✧</span>';
 stage.setAttribute("aria-label",slide.alt);
 $("conceptModalTitle").textContent=slide.title;
 $("conceptModalDescription").textContent=slide.caption;
 const words=[...new Set((slide.paragraphs.join(" ").toLowerCase().match(/[a-z]+/g))||[])].filter(word=>keyConceptWords.has(word)).slice(0,8);
 $("conceptTags").innerHTML=words.length?words.map(word=>'<span class="concept-tag">'+escapeHtml(word)+'</span>').join(""):'';
 const chapter=readingChapters[activeChapterIndex]||{};
 $("conceptSlideCount").textContent="Page "+currentPageNumber+" of "+(chapter.pageCount||1);
 $("previousConcept").disabled=conceptSlideIndex===0&&currentPageNumber===1;
 $("nextConcept").disabled=conceptSlideIndex===conceptSlides.length-1&&currentPageNumber===(chapter.pageCount||1);
 $("nextConcept").textContent=$("nextConcept").disabled?"All explored ✓":"Next ✨";
 if(announce)speakConceptNarration(slide.caption||slide.alt);
}
async function navigateConceptPage(direction){
 if(conceptSlideIndex+direction>=0&&conceptSlideIndex+direction<conceptSlides.length){showConceptSlide(conceptSlideIndex+direction,true);return;}
 const chapter=readingChapters[activeChapterIndex];
 const targetPage=currentPageNumber+direction;
 if(!chapter||targetPage<1||targetPage>chapter.pageCount)return;
 if(isReadingStory)stopReading();
 if(await loadReadingPage(activeChapterIndex,targetPage)){
  syncReadingRoute();
  renderConceptExplorer(storyPages[0]);
  showConceptSlide(0,true);
 }
}
function openConceptModal(){
 closeWordModal();
 if(isReadingStory)stopReading();
 const dialog=$("conceptModal");
 if(!dialog.open)dialog.showModal();
 if(storyPages[0])renderConceptExplorer(storyPages[0]);
 showConceptSlide(conceptSlideIndex,true);
}

function renderStory(){
 const current=storyPages[0];
 if(!current)return;
 $("readerLayout").classList.remove("is-library-home");
 $("readingView").classList.remove("library-home");
 $("storySidebar").setAttribute("aria-hidden","true");
 closeChapterDrawer(false);
 const chapter=readingChapters[activeChapterIndex]||{};
 const safeChapterIndex=activeChapterIndex;
 const safeChapterPage=currentPageNumber;
 const safeChapterLength=chapter.pageCount||1;
 $("storyTitle").textContent=chapter.title||current.title;
 $("conceptExplorerToggle").disabled=false;$("storySpeakButton").disabled=false;
 document.querySelectorAll("[data-open-concepts]").forEach(button=>button.disabled=false);
 $("storySubtitle").textContent=chapter.subtitle||"Take your time. Every page is a new discovery.";
 $("readerTag").textContent="READING CHAPTER "+String(safeChapterIndex+1).padStart(2,"0");
 $("pageCount").textContent="PAGE "+safeChapterPage+" OF "+safeChapterLength;
 storyText.style.setProperty("font-size",fontSize+"px","important");
 updateReaderTextSize();
 const reflectionHtml=chapter.reflection&&safeChapterPage===safeChapterLength?'<aside class="islamic-reflection"><b>'+(chapter.category==="sahifa"?"A little rhyme to remember":"Think with the Qur’an and Ahlulbayt")+'</b><p>'+linkQuranReferences(renderParagraph(chapter.reflection),chapter.reflection,current)+'</p></aside>':"";
 storyText.innerHTML=current.paragraphs.map(p=>"<p>"+linkQuranReferences(renderParagraph(p),p,current)+"</p>").join("")+reflectionHtml;
 const storySpeakButton=$("storySpeakButton");
 if(storySpeakButton){
  storySpeakButton.dataset.storyTitle=chapter.title||current.title;
  storySpeakButton.dataset.storyTakeaway=chapter.takeaway||"";
  storySpeakButton.dataset.storyCategory=chapter.category||"";
  storySpeakButton.dataset.storySummary=current.paragraphs.join(" ").slice(0,1200);
 }
 storyText.classList.toggle("word-borders-visible",showWordBorders);
 $("previousPage").disabled=safeChapterIndex===0&&safeChapterPage===1;
 $("nextPage").disabled=false;
 $("nextPage").textContent=safeChapterPage===safeChapterLength?(safeChapterIndex===readingChapters.length-1?"Finish reading ✨":"Next chapter →"):"Next page →";
 $("progressDots").innerHTML=Array.from({length:safeChapterLength},(_,i)=>'<i class="'+(i===safeChapterPage-1?"on":"")+'"></i>').join("");
 $("sourceNoteText").innerHTML=linkQuranSourceNote(chapter.source);
 $("readingTakeaway").textContent=chapter.takeaway||"Read carefully, think deeply and choose one good action.";
 const artHost=$("storyArt");
 if(artHost){
  artHost.dataset.art=chapter.art||"dream";
  artHost.innerHTML='<button class="art-load-button" type="button">✨ See this page’s illustration</button>';
  artHost.setAttribute("aria-label",(chapter.title||current.title)+" illustration is available on request");
  artHost.setAttribute("role","group");
  artHost.classList.remove("has-lesson-illustration");
  artHost.querySelector("button")?.addEventListener("click",()=>{
   const media=current.media;
   const sprite=media&&media.visual?"./assets/stem-illustrations.svg#"+media.visual:"./assets/reading-illustrations.svg#"+(chapter.art||"dream");
   const label=media&&media.alt?media.alt:(chapter.title||current.title)+" illustration";
   artHost.innerHTML='<span class="art-sparkle art-sparkle-one" aria-hidden="true">✦</span><span class="art-sparkle art-sparkle-two" aria-hidden="true">✧</span><span class="art-illustration" aria-hidden="true"><svg viewBox="0 0 320 200" role="presentation" focusable="false"><use href="'+sprite+'" xlink:href="'+sprite+'"></use></svg></span>';
   artHost.setAttribute("aria-label",label);artHost.setAttribute("role","img");
   artHost.classList.toggle("has-lesson-illustration",!!media);
  },{once:true});
 }
 closeWordModal();
 $("modeHint").textContent=mode==="syllables"?"Longer words are divided into syllables. Tap any word to hear it and explore its meaning.":mode==="mixed"?"Longer words are divided; shorter words stay whole. Tap any word to hear it and explore its meaning.":"Read in ordinary English spelling. Tap a word to hear it and explore its meaning.";
 renderStoryLibrary();
}
function updateReaderTextSize(){
 const value=$("textSizeValue"),smaller=$("smallerText"),larger=$("largerText");
 if(storyText)storyText.style.setProperty("font-size",fontSize+"px","important");
 if(value){value.textContent=fontSize+" px";value.setAttribute("aria-label","Reading text size "+fontSize+" pixels");}
 if(smaller)smaller.disabled=fontSize<=16;
 if(larger)larger.disabled=fontSize>=28;
}
function selectWord(target){
  openWordModal(target);
}
storyText.addEventListener("click",e=>{const word=e.target.closest(".story-word");if(word)selectWord(word);});
storyText.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("story-word")){e.preventDefault();selectWord(e.target);}});
$("toggleWordBorders").addEventListener("change",()=>{
  showWordBorders=$("toggleWordBorders").checked;
  try{localStorage.setItem("littleLanternsWordBorders",String(showWordBorders));}catch(e){}
  storyText.classList.toggle("word-borders-visible",showWordBorders);
});
document.querySelectorAll(".mode-button").forEach(btn=>btn.addEventListener("click",()=>{
  if(isReadingStory)stopReading();mode=btn.dataset.mode;try{localStorage.setItem("littleLanternsReadingMode",mode);}catch(e){}document.querySelectorAll(".mode-button").forEach(b=>b.classList.toggle("active",b===btn));renderStory();
}));
$("previousPage").addEventListener("click",async()=>{
 if(isReadingStory)stopReading();
 let targetChapter=activeChapterIndex,targetPage=currentPageNumber-1;
 if(targetPage<1){targetChapter--;if(targetChapter<0)return;targetPage=readingChapters[targetChapter].pageCount;}
 if(await loadReadingPage(targetChapter,targetPage))syncReadingRoute();
});
$("nextPage").addEventListener("click",async()=>{
 if(isReadingStory)stopReading();
 let targetChapter=activeChapterIndex,targetPage=currentPageNumber+1;
 if(targetPage>readingChapters[targetChapter].pageCount){targetChapter++;targetPage=1;}
 if(targetChapter>=readingChapters.length){showToast("Wonderful reading! You finished every chapter. 🌟");return;}
 if(await loadReadingPage(targetChapter,targetPage))syncReadingRoute();
});
$("smallerText").addEventListener("click",()=>{fontSize=Math.max(16,fontSize-1);try{localStorage.setItem("littleLanternsFontSize",String(fontSize));}catch(e){}updateReaderTextSize();});
$("largerText").addEventListener("click",()=>{fontSize=Math.min(28,fontSize+1);try{localStorage.setItem("littleLanternsFontSize",String(fontSize));}catch(e){}updateReaderTextSize();});
updateReaderTextSize();


let speechRate=(()=>{try{return Math.max(.1,Math.min(1.5,Number(localStorage.getItem("littleLanternsSpeechRate"))||1));}catch(e){return 1;}})(),
  storyReadToken=0,isReadingStory=false,isSpeechPaused=false,currentSpeechParagraph=0,
  currentSpeechOffset=0,currentSpeechWordStart=0,selectedSpeechVoice=null,activeUtterance=null;
let speechFallbackTimer=null,speechFallbackState=null;
function clearSpeechFallback(){
  if(speechFallbackTimer!==null){clearInterval(speechFallbackTimer);speechFallbackTimer=null;}
  speechFallbackState=null;
}
function availableSpeechVoices(){return "speechSynthesis" in window?window.speechSynthesis.getVoices():[];}
function isPreferredEnglishVoice(voice){return /^en([_-]|$)/i.test(voice.lang)&&!/^en[-_]NG/i.test(voice.lang);}
function defaultSpeechVoice(voices=availableSpeechVoices()){
  const eligible=voices.filter(isPreferredEnglishVoice);
  const priorities=[/^en[-_]US/i,/^en[-_]GB/i,/^en[-_]CA/i,/^en[-_]AU/i,/^en[-_]IE/i,/^en[-_]IN/i];
  for(const pattern of priorities){const found=eligible.find(v=>pattern.test(v.lang));if(found)return found;}
  return eligible[0]||null;
}
function populateSpeechVoices(){
  const select=$("speechVoice");if(!select)return;
  const voices=availableSpeechVoices().filter(isPreferredEnglishVoice);
  const saved=(()=>{try{return localStorage.getItem("littleLanternsSpeechVoice")||"";}catch(e){return "";}})();
  const previous=select.value;
  select.innerHTML='<option value="">Automatic · US English preferred</option>';
  voices.sort((a,b)=>{
    const rank=v=>/^en[-_]US/i.test(v.lang)?0:/^en[-_]GB/i.test(v.lang)?1:/^en[-_]CA/i.test(v.lang)?2:/^en[-_]AU/i.test(v.lang)?3:4;
    return rank(a)-rank(b)||a.name.localeCompare(b.name);
  });
  voices.forEach(voice=>{
    const option=document.createElement("option");
    option.value=voice.voiceURI;
    option.textContent=voice.name+" · "+voice.lang+(voice.localService?" · on device":"");
    select.appendChild(option);
  });
  const wanted=previous||saved;
  if(wanted&&voices.some(v=>v.voiceURI===wanted))select.value=wanted;
  else select.value="";
  selectedSpeechVoice=voices.find(v=>v.voiceURI===select.value)||null;
  const us=voices.some(v=>/^en[-_]US/i.test(v.lang));
  $("voiceHelp").textContent="Automatic mode prefers US English when available, then another available English voice. You can choose any listed narrator.";
}
function resolveSpeechVoice(){
  const voices=availableSpeechVoices().filter(isPreferredEnglishVoice);
  if(selectedSpeechVoice&&voices.some(v=>v.voiceURI===selectedSpeechVoice.voiceURI))return voices.find(v=>v.voiceURI===selectedSpeechVoice.voiceURI);
  return defaultSpeechVoice(voices);
}
function applySpeechVoice(utterance){
  const chosen=resolveSpeechVoice();
  if(chosen){
    utterance.voice=chosen;
    utterance.lang=chosen.lang||"en-US";
  }else{
    // Let the browser use its system default voice; do not block narration
    // simply because its voice list is empty or delayed.
    utterance.lang="en-US";
  }
  return true;
}
$("speechVoice").addEventListener("change",()=>{
  const value=$("speechVoice").value;
  selectedSpeechVoice=availableSpeechVoices().find(v=>v.voiceURI===value)||null;
  try{localStorage.setItem("littleLanternsSpeechVoice",value);}catch(e){}
  if(isReadingStory)restartAtCurrentWord();
  populateSpeechVoices();
});
if("speechSynthesis" in window){
  populateSpeechVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged",populateSpeechVoices);
  setTimeout(populateSpeechVoices,350);
  setTimeout(populateSpeechVoices,1200);
}
function updateSpeechRate(){
  $("speechRate").textContent=speechRate.toFixed(1)+"×";
  try{localStorage.setItem("littleLanternsSpeechRate",String(speechRate));}catch(e){}
}
function updateAudioControls(){
  $("readAloud").innerHTML=isReadingStory&&!isSpeechPaused?'<span class="audio-play-icon">Ⅱ</span>':'<span class="audio-play-icon">▶</span>';
  $("readAloud").setAttribute("aria-label",isReadingStory&&!isSpeechPaused?"Pause narration":isSpeechPaused?"Resume narration":"Start narration");
  $("readAloud").title=isReadingStory&&!isSpeechPaused?"Pause narration":isSpeechPaused?"Resume narration":"Start narration";
  $("stopSpeech").disabled=!isReadingStory&&!isSpeechPaused;
  $("audioStatus").textContent=isReadingStory?(isSpeechPaused?"Paused · ready to continue":"Reading aloud"):"Ready when you are";
}
function clearSpeechHighlight(){
  storyText.querySelectorAll(".is-speaking,.is-speaking-paragraph").forEach(el=>el.classList.remove("is-speaking","is-speaking-paragraph"));
}
function stopReading(){
  clearSpeechFallback();
  storyReadToken++;
  isReadingStory=false;
  isSpeechPaused=false;
  currentSpeechOffset=0;
  currentSpeechWordStart=0;
  if("speechSynthesis" in window)window.speechSynthesis.cancel();
  clearSpeechHighlight();
  updateAudioControls();
}
function speakText(text){
  if(!("speechSynthesis" in window)){showToast("Audio is not available in this browser.");return;}
  if(isReadingStory)stopReading();
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(String(text).replace(/\\s+/g," ").trim());
  applySpeechVoice(utterance);
  utterance.rate=speechRate;
  activeUtterance=utterance;
  window.speechSynthesis.speak(utterance);
}
let lastAutoScrollAt=0;
function keepSpeakingWordVisible(element){
  if(!element||!autoScrollEnabled)return;
  const now=Date.now();
  if(now-lastAutoScrollAt<180)return;
  lastAutoScrollAt=now;
  element.scrollIntoView({block:"nearest",inline:"nearest",behavior:"smooth"});
}
let autoScrollEnabled=(()=>{try{return localStorage.getItem("littleLanternsAutoScroll")!=="false";}catch(e){return true;}})();
const autoScrollToggle=$("autoScrollToggle");
if(autoScrollToggle){autoScrollToggle.checked=autoScrollEnabled;autoScrollToggle.addEventListener("change",()=>{autoScrollEnabled=autoScrollToggle.checked;try{localStorage.setItem("littleLanternsAutoScroll",String(autoScrollEnabled));}catch(e){}});}
function highlightSpokenWord(paragraphIndex,charIndex){
  const paragraphNode=storyText.children[paragraphIndex];
  if(!paragraphNode)return null;
  const wordNodes=[...paragraphNode.querySelectorAll(".story-word")];
  const active=wordNodes.find(node=>{
    const start=Number(node.dataset.charStart),end=Number(node.dataset.charEnd);
    return Number.isFinite(start)&&Number.isFinite(end)&&charIndex>=start&&charIndex<end;
  })||wordNodes.find(node=>Number(node.dataset.charStart)>=charIndex);
  clearSpeechHighlight();
  paragraphNode.classList.add("is-speaking-paragraph");
  if(active){
    active.classList.add("is-speaking");
    currentSpeechWordStart=Number(active.dataset.charStart)||0;
    keepSpeakingWordVisible(active);
  }
  return active;
}
function startSpeechFallback(paragraphIndex,paragraphText,startOffset,token){
  clearSpeechFallback();
  const paragraphNode=storyText.children[paragraphIndex];
  if(!paragraphNode)return;
  const words=[...paragraphNode.querySelectorAll(".story-word")].map(node=>({
    node,start:Number(node.dataset.charStart),end:Number(node.dataset.charEnd),
    duration:Math.max(230,(190+Math.max(1,(node.textContent.match(/[aeiouy]+/gi)||[]).length)*105)/speechRate)
  })).filter(word=>Number.isFinite(word.start)&&word.start>=startOffset);
  if(!words.length)return;
  const firstIndex=words.findIndex(word=>word.start>=startOffset);
  speechFallbackState={token,paragraphIndex,words,index:Math.max(0,firstIndex),lastTick:Date.now(),elapsed:0,lastBoundaryAt:Date.now()};
  speechFallbackTimer=setInterval(()=>{
    const state=speechFallbackState;
    if(!state||state.token!==storyReadToken||token!==storyReadToken||!isReadingStory||isSpeechPaused){clearSpeechFallback();return;}
    const now=Date.now(),delta=Math.min(250,Math.max(0,now-state.lastTick));
    state.lastTick=now;
    if(now-state.lastBoundaryAt<950)return;
    state.elapsed+=delta;
    let current=state.words[state.index];
    while(current&&state.elapsed>=current.duration&&state.index<state.words.length-1){
      state.elapsed-=current.duration;
      state.index++;
      current=state.words[state.index];
    }
    if(current){
      currentSpeechWordStart=current.start;
      currentSpeechOffset=current.start;
      highlightSpokenWord(paragraphIndex,current.start);
    }
  },120);
}
function speakStoryParagraph(token,paragraphIndex,startOffset=0){
  if(token!==storyReadToken||!isReadingStory)return;
  const paragraphs=storyPages[page].paragraphs;
  if(paragraphIndex>=paragraphs.length){
    isReadingStory=false;isSpeechPaused=false;currentSpeechOffset=0;currentSpeechWordStart=0;
    clearSpeechHighlight();updateAudioControls();return;
  }
  currentSpeechParagraph=paragraphIndex;
  const paragraphText=paragraphs[paragraphIndex];
  const utterance=new SpeechSynthesisUtterance(paragraphText.slice(startOffset));
  applySpeechVoice(utterance);
  utterance.rate=speechRate;
  activeUtterance=utterance;
  currentSpeechOffset=startOffset;
  utterance.onstart=()=>{
    if(token!==storyReadToken||!isReadingStory)return;
    const first=[...storyText.children[paragraphIndex].querySelectorAll(".story-word")]
      .find(node=>Number(node.dataset.charStart)>=startOffset);
    if(first){
      currentSpeechWordStart=Number(first.dataset.charStart)||0;
      highlightSpokenWord(paragraphIndex,currentSpeechWordStart);
    }
    startSpeechFallback(paragraphIndex,paragraphText,startOffset,token);
  };
  utterance.onboundary=event=>{
    if(token!==storyReadToken||!isReadingStory||typeof event.charIndex!=="number")return;
    const absoluteIndex=startOffset+event.charIndex;
    currentSpeechOffset=absoluteIndex;
    const active=highlightSpokenWord(paragraphIndex,absoluteIndex);
    if(active){
      currentSpeechWordStart=Number(active.dataset.charStart)||absoluteIndex;
      if(speechFallbackState&&speechFallbackState.token===token){
        const index=speechFallbackState.words.findIndex(word=>word.start===currentSpeechWordStart);
        if(index>=0)speechFallbackState.index=index;
        speechFallbackState.elapsed=0;
        speechFallbackState.lastTick=Date.now();
        speechFallbackState.lastBoundaryAt=Date.now();
      }
    }
  };
  utterance.onend=()=>{
    clearSpeechFallback();
    if(token!==storyReadToken||isSpeechPaused)return;
    currentSpeechOffset=0;currentSpeechWordStart=0;
    speakStoryParagraph(token,paragraphIndex+1,0);
  };
  utterance.onerror=event=>{
    if(token!==storyReadToken)return;
    clearSpeechFallback();
    if(event.error==="canceled"||event.error==="interrupted")return;
    isReadingStory=false;isSpeechPaused=false;clearSpeechHighlight();updateAudioControls();
    showToast("The reader could not finish speaking. You can try again.");
  };
  window.speechSynthesis.speak(utterance);
}
function startStoryReading(){
  if(!("speechSynthesis" in window)){showToast("Audio is not available in this browser.");return;}
  clearSpeechFallback();
  window.speechSynthesis.cancel();
  clearSpeechHighlight();
  const token=++storyReadToken;
  isReadingStory=true;isSpeechPaused=false;currentSpeechParagraph=0;
  currentSpeechOffset=0;currentSpeechWordStart=0;
  updateAudioControls();speakStoryParagraph(token,0,0);
}
function pauseStoryReading(){
  if(!isReadingStory||isSpeechPaused)return;
  clearSpeechFallback();
  isSpeechPaused=true;
  currentSpeechOffset=currentSpeechWordStart;
  storyReadToken++;
  window.speechSynthesis.cancel();
  updateAudioControls();
}
function resumeStoryReading(){
  if(!isSpeechPaused)return;
  isSpeechPaused=false;
  const token=++storyReadToken;
  updateAudioControls();
  speakStoryParagraph(token,currentSpeechParagraph,currentSpeechOffset);
}
function restartAtCurrentWord(){
  if(!isReadingStory&&!isSpeechPaused)return;
  clearSpeechFallback();
  const wasPaused=isSpeechPaused;
  const offset=currentSpeechWordStart;
  storyReadToken++;
  window.speechSynthesis.cancel();
  currentSpeechOffset=offset;
  if(wasPaused){updateAudioControls();return;}
  const token=storyReadToken;
  speakStoryParagraph(token,currentSpeechParagraph,offset);
}
$("readAloud").addEventListener("click",()=>{
  if(!isReadingStory&&!isSpeechPaused){startStoryReading();return;}
  if(isSpeechPaused){resumeStoryReading();return;}
  pauseStoryReading();
});
$("stopSpeech").addEventListener("click",stopReading);
function setImmersiveMode(enabled){
  document.body.classList.toggle("reader-immersive",enabled);
  const button=$("toggleImmersive");
  if(!button)return;
  button.setAttribute("aria-pressed",String(enabled));
  button.title=enabled?"Exit immersive reading":"Expand the reader";
  button.innerHTML=enabled?'↙':'⛶';
}
$("toggleImmersive").addEventListener("click",()=>{
  setImmersiveMode(!document.body.classList.contains("reader-immersive"));
});
$("copyLessonLink").addEventListener("click",async()=>{
  const url=new URL(currentLessonRoute(),location.href).href;
  try{await navigator.clipboard.writeText(url);showToast("Lesson link copied!");}
  catch(error){showToast(url);}
});
$("slowerSpeech").addEventListener("click",()=>{
  speechRate=Math.max(.1,Math.round((speechRate-.1)*10)/10);
  updateSpeechRate();restartAtCurrentWord();
});
$("fasterSpeech").addEventListener("click",()=>{
  speechRate=Math.min(1.5,Math.round((speechRate+.1)*10)/10);
  updateSpeechRate();restartAtCurrentWord();
});
updateSpeechRate();
function showToast(message){const toast=$("toast");toast.textContent=message;toast.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove("show"),2600);}

function loadScriptOnce(src){
 if(lazyScripts.has(src))return lazyScripts.get(src);
 const promise=new Promise((resolve,reject)=>{
  const script=document.createElement("script");script.src=src;script.async=true;
  script.onload=()=>resolve(true);script.onerror=()=>{lazyScripts.delete(src);reject(new Error("Could not load "+src));};
  document.head.appendChild(script);
 });
 lazyScripts.set(src,promise);return promise;
}
function loadStyleOnce(href){
 if(lazyStyles.has(href))return lazyStyles.get(href);
 const promise=new Promise((resolve,reject)=>{
  const link=document.createElement("link");link.rel="stylesheet";link.href=href;
  link.onload=()=>resolve(true);link.onerror=()=>{lazyStyles.delete(href);reject(new Error("Could not load "+href));};
  document.head.appendChild(link);
 });
 lazyStyles.set(href,promise);return promise;
}
async function loadReaderAssets(){
 await Promise.all([
  loadStyleOnce("./reader-layout.css"),
  loadStyleOnce("./responsive-cleanup.css"),
  loadStyleOnce("./reader-visuals.css"),
  loadStyleOnce("./sahifa-experience.css")
 ]);
 // Apply the toolbar fix only after every deferred reader stylesheet has loaded.
 await loadStyleOnce("./reader-toolbar-final.css");
 await Promise.all([
  loadScriptOnce("./reading-enhancements.js"),
  loadScriptOnce("./reader-layout.js"),
  loadScriptOnce("./sahifa-experience.js")
 ]);
}
async function loadSpeakingAssets(){
 await Promise.all([loadStyleOnce("./speaking-practice.css"),loadScriptOnce("./speaking-practice.js")]);
}
async function loadRhymesAssets(){
 await Promise.all([loadStyleOnce("./sahifa-experience.css"),loadScriptOnce("./sahifa-experience.js")]);
}
async function loadFlagAssets(){
 await Promise.all([loadScriptOnce("./flags-data.js"),loadScriptOnce("./flags.js")]);
}
async function loadLearnerLanguage(next){
 if(next!=="en"){
  await Promise.all([loadStyleOnce("./learner-language.css"),loadScriptOnce("./learner-language.js")]);
  window.LittleLanternsLanguage?.setLanguage(next);
 }else window.LittleLanternsLanguage?.setLanguage("en");
}
let readingDbPromise=null;
function openReadingDb(){
 if(!("indexedDB" in window))return Promise.resolve(null);
 if(readingDbPromise)return readingDbPromise;
 readingDbPromise=new Promise(resolve=>{
  const request=indexedDB.open("little-lanterns-reading-cache",1);
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains("pages"))request.result.createObjectStore("pages");};
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>resolve(null);
 });
 return readingDbPromise;
}
async function readCachedPage(key){
 const db=await openReadingDb();if(!db)return null;
 return new Promise(resolve=>{
  try{const request=db.transaction("pages","readonly").objectStore("pages").get(key);request.onsuccess=()=>resolve(request.result||null);request.onerror=()=>resolve(null);}
  catch(error){resolve(null);}
 });
}
async function writeCachedPage(key,value){
 const db=await openReadingDb();if(!db)return;
 await new Promise(resolve=>{
  try{const tx=db.transaction("pages","readwrite");tx.objectStore("pages").put(value,key);tx.oncomplete=resolve;tx.onerror=resolve;tx.onabort=resolve;}
  catch(error){resolve();}
 });
}
async function loadReadingCatalog(){
 if(readingCatalog)return readingCatalog;
 if(readingCatalogPromise)return readingCatalogPromise;
 readingCatalogPromise=(async()=>{
  const response=await fetch("./content/reading/catalog.json",{cache:"no-cache"});
  if(!response.ok)throw new Error("Reading catalogue request failed ("+response.status+")");
  const catalog=await response.json();
  if(!catalog||catalog.schemaVersion!==1||!Array.isArray(catalog.chapters))throw new Error("Reading catalogue is not valid.");
  readingCatalog=catalog;readingChapters=catalog.chapters;chapterCategories=catalog.categories||chapterCategories;
  renderStoryLibrary();
  return catalog;
 })().catch(error=>{readingCatalogPromise=null;throw error;});
 return readingCatalogPromise;
}
async function loadReadingSearchIndex(){
 if(readingSearchIndex)return readingSearchIndex;
 if(readingSearchPromise)return readingSearchPromise;
 readingSearchPromise=(async()=>{
  await loadReadingCatalog();
  const key=readingCatalog.version+":search-index";
  let index=readingMemoryCache.get(key)||await readCachedPage(key);
  if(!index){
   const response=await fetch("./content/reading/search-index.json?v="+encodeURIComponent(readingCatalog.version),{cache:"force-cache"});
   if(!response.ok)throw new Error("Reading search index request failed ("+response.status+")");
   index=await response.json();
   if(!index||index.schemaVersion!==1||index.version!==readingCatalog.version||!index.terms)throw new Error("Reading search index is invalid.");
   readingMemoryCache.set(key,index);writeCachedPage(key,index);
  }else readingMemoryCache.set(key,index);
  readingSearchIndex=index;return index;
 })().catch(error=>{readingSearchPromise=null;throw error;});
 return readingSearchPromise;
}
async function loadReadingPage(chapterIndex,pageNumber){
 await loadReadingCatalog();
 // A page request may finish after the learner has left the Reading view.
 if(!$("readingView").classList.contains("active")||!location.hash.startsWith("#/reading"))return false;
 const chapter=readingChapters[chapterIndex];
 if(!chapter)return false;
 const boundedPage=Math.max(1,Math.min(chapter.pageCount,Number(pageNumber)||1));
 const relative=chapter.pageFiles[boundedPage-1];
 if(!relative)throw new Error("The requested reading page is not in the catalogue.");
 const token=++pageLoadToken;
 const cacheKey=readingCatalog.version+":"+relative;
 try{
  let data=readingMemoryCache.get(cacheKey)||await readCachedPage(cacheKey);
  if(!data){
   $("storyText").textContent="Loading page "+boundedPage+" of "+chapter.pageCount+"…";
   const url="./content/reading/"+relative+"?v="+encodeURIComponent(readingCatalog.version);
   const response=await fetch(url,{cache:"force-cache"});
   if(!response.ok)throw new Error("Page request failed ("+response.status+")");
   data=await response.json();
   if(!data||data.chapterId!==chapter.id||!Array.isArray(data.paragraphs))throw new Error("The requested page is invalid.");
   readingMemoryCache.set(cacheKey,data);
   writeCachedPage(cacheKey,data);
  }else readingMemoryCache.set(cacheKey,data);
  if(token!==pageLoadToken||!$("readingView").classList.contains("active")||!location.hash.startsWith("#/reading"))return false;
  activeChapterIndex=chapterIndex;currentPageNumber=boundedPage;page=0;
  const current={
   ...data,chapterTitle:chapter.title,chapterSubtitle:chapter.subtitle,chapterSource:chapter.source,
   chapterArt:chapter.art,chapterIcon:chapter.icon,chapterTakeaway:chapter.takeaway,
   chapterReflection:chapter.reflection,chapterRhyme:chapter.rhyme,
   chapterSourceUrl:chapter.sourceUrl,chapterSourceLabel:chapter.sourceLabel,
   chapterMedia:data.media||null,chapterIndex,chapterCategory:chapter.category,
   chapterStart:boundedPage===1,chapterPage:boundedPage,chapterLength:chapter.pageCount
  };
  storyPages.splice(0,storyPages.length,current);
  renderStory();renderStoryLibrary();
  return true;
 }catch(error){
  if(token===pageLoadToken){
   $("storyTitle").textContent=chapter.title;
   $("storyText").textContent="This page could not be loaded. Please check your connection and try again.";
   showToast("This reading page could not load. Please try again.");
  }
  return false;
 }
}
function renderReaderEmptyState(){
 $("readerLayout").classList.add("is-library-home");
 $("readingView").classList.add("library-home");
 $("storySidebar").setAttribute("aria-hidden","false");
 $("storyTitle").textContent="Choose a chapter";
 $("storySubtitle").textContent="Pick a story from the library to begin reading.";
 $("readerTag").textContent="READY TO READ";
 $("pageCount").textContent="No page selected";
 $("storyText").textContent="Your reading page will appear here after you choose a chapter. Only that page will be requested.";
 $("previousPage").disabled=true;$("nextPage").disabled=true;
 $("progressDots").innerHTML="";
 $("sourceNoteText").textContent="";
 $("readingTakeaway").textContent="";
 $("storyArt").innerHTML="";
 $("conceptExplorerToggle").disabled=true;
 $("storySpeakButton").disabled=true;
 document.querySelectorAll("[data-open-concepts]").forEach(button=>button.disabled=true);
}
async function ensureReadingReady(){
 if(!storyPages[0])$("storyText").textContent="Loading the chapter list…";
 await loadReaderAssets();
 try{
  await loadReadingCatalog();
  if(!$("readingView").classList.contains("active")||!location.hash.startsWith("#/reading"))return;
  if(!storyPages[0])renderReaderEmptyState();
 }catch(error){showToast("The reading library could not load. Please try again.");}
}
function lessonSlug(chapter){
  return chapter.title.toLowerCase().replace(/[’\']/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
}
function currentLessonRoute(){
 const current=storyPages[0];
 const chapter=current?readingChapters[activeChapterIndex]:null;
 return chapter?"#/reading/"+lessonSlug(chapter)+(currentPageNumber>1?"?page="+currentPageNumber:""):"#/reading";
}
function routeForView(view){
 if(view==="reading")return currentLessonRoute();
 const routes={home:"home",speak:"speech",flagSpotter:"flag-spotter",flagMemorizer:"flag-memorizer",values:"values"};
 const extraRoutes={rhymes:"rhymes",about:"about"};
 return "#/"+(routes[view]||extraRoutes[view]||view);
}
function activateView(view,scroll=true){
  if(view!=="reading")document.body.classList.remove("reader-immersive");
  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));
  const target=$(view+"View");if(target)target.classList.add("active");
  document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  document.querySelector(".main-nav").classList.remove("open");
  $("mobileMenu").setAttribute("aria-expanded","false");
  $("mobileMenu").setAttribute("aria-label","Open menu");
  $("mobileMenu").textContent="☰";
  if(scroll)window.scrollTo({top:0,behavior:"auto"});
}
async function navigate(view,options={}){
 const navigationToken=++routeChangeToken;
 if(view!=="reading"){
  pageLoadToken++;
  stopReading();
  closeChapterDrawer(false);
  closeSettingsDrawer(false);
 }
 activateView(view,options.scroll!==false);
 try{
  if(view==="reading"){await ensureReadingReady();if(navigationToken!==routeChangeToken)return;renderStoryLibrary();}
  else if(view==="home"){await loadReadingCatalog();if(navigationToken!==routeChangeToken)return;renderHomeLibrary();}
  else if(view==="rhymes"){await loadRhymesAssets();await loadReadingCatalog();if(navigationToken!==routeChangeToken)return;window.renderRhymesView?.();}
  else if(view==="speak")await loadSpeakingAssets();
  else if(view==="flagSpotter"||view==="flagMemorizer")await loadFlagAssets();
  else if(view==="about"){}
 }catch(error){if(navigationToken===routeChangeToken)showToast("This part of the learning garden could not load. Please try again.");}
 if(navigationToken!==routeChangeToken)return;
 const next=view==="reading"?currentLessonRoute():routeForView(view);
 if(options.replace)history.replaceState({view},"",next);
 else if(location.hash!==next)history.pushState({view},"",next);
}
function syncReadingRoute(replace=false){
  const next=currentLessonRoute();
  if(replace)history.replaceState({view:"reading"},"",next);
  else if(location.hash!==next)history.pushState({view:"reading"},"",next);
}
async function applyLocationRoute(){
 const navigationToken=++routeChangeToken;
 const raw=location.hash.slice(1);
 const clean=raw.startsWith("/")?raw.slice(1):raw;
 const [path,query=""]=clean.split("?");
 const parts=path.split("/").filter(Boolean);
 const route=parts[0]||"home";
 if(route==="reading"){
  activateView("reading",false);
  try{
   await loadReaderAssets();
   if(navigationToken!==routeChangeToken)return;
   await loadReadingCatalog();
   if(navigationToken!==routeChangeToken||!$("readingView").classList.contains("active"))return;
   if(!parts[1]){if(!storyPages[0])renderReaderEmptyState();return;}
   const slug=parts[1];
   let index=readingChapters.findIndex(chapter=>chapter.id===slug||lessonSlug(chapter)===slug);
   if(index<0){
    const dua=slug.match(/dua-(\d+)/i);
    if(dua)index=readingChapters.findIndex(chapter=>chapter.category==="sahifa"&&chapter.contentId==="sahifa-core-"+String(Number(dua[1])).padStart(3,"0"));
   }
   if(index<0)index=0;
   const chapter=readingChapters[index];
   const params=new URLSearchParams(query);
   const requestedPage=Math.max(1,Math.min(chapter.pageCount,Number(params.get("page"))||1));
   await loadReadingPage(index,requestedPage);
   if(navigationToken!==routeChangeToken)return;
   if(parts[1]!==lessonSlug(chapter))history.replaceState({view:"reading"},"",currentLessonRoute());
  }catch(error){if(navigationToken===routeChangeToken)showToast("The reading library could not load. Please try again.");}
  return;
 }
 const views={"home":"home","speech":"speak","flag-spotter":"flagSpotter","flag-memorizer":"flagMemorizer","values":"values","rhymes":"rhymes","about":"about"};
 const view=views[route]||"home";
 pageLoadToken++;
 stopReading();
 closeChapterDrawer(false);
 closeSettingsDrawer(false);
 activateView(view,false);
 try{
  if(view==="rhymes"){await loadRhymesAssets();await loadReadingCatalog();if(navigationToken!==routeChangeToken)return;window.renderRhymesView?.();}
  else if(view==="speak")await loadSpeakingAssets();
  else if(view==="flagSpotter"||view==="flagMemorizer")await loadFlagAssets();
 }catch(error){if(navigationToken===routeChangeToken)showToast("This activity could not load. Please try again.");}
 if(navigationToken!==routeChangeToken)return;
 if(view==="home")renderHomeLibrary();
 if(!raw)history.replaceState({view:"home"},"","#/home");
}
document.querySelectorAll("[data-view]").forEach(btn=>btn.addEventListener("click",()=>navigate(btn.dataset.view)));
document.querySelectorAll("[data-go]").forEach(btn=>btn.addEventListener("click",()=>navigate(btn.dataset.go)));
document.querySelectorAll("#learnerLanguage,#learnerLanguageGlobal").forEach(select=>select.addEventListener("change",()=>loadLearnerLanguage(select.value).catch(()=>showToast("Language support could not load. Please try again."))));
let savedLearnerLanguage="en";try{savedLearnerLanguage=localStorage.getItem("littleLanternsLearnerLanguage")||"en";}catch(error){}
if(savedLearnerLanguage!=="en")loadLearnerLanguage(savedLearnerLanguage).catch(()=>{});
window.addEventListener("popstate",applyLocationRoute);
window.addEventListener("hashchange",applyLocationRoute);
$("mobileMenu").addEventListener("click",()=>{
  const nav=document.querySelector(".main-nav");
  const opening=!nav.classList.contains("open");
  nav.classList.toggle("open",opening);
  $("mobileMenu").setAttribute("aria-expanded",String(opening));
  $("mobileMenu").setAttribute("aria-label",opening?"Close menu":"Open menu");
  $("mobileMenu").textContent=opening?"×":"☰";
});
$("parentButton").addEventListener("click",()=>$("parentModal").hidden=false);
$("closeModal").addEventListener("click",()=>$("parentModal").hidden=true);
$("gotIt").addEventListener("click",()=>$("parentModal").hidden=true);
renderStoryLibrary();
$("toggleWordBorders").checked=showWordBorders;
$("autoScrollToggle").checked=autoScrollEnabled;
document.querySelectorAll(".mode-button").forEach(btn=>btn.classList.toggle("active",btn.dataset.mode===mode));
applyLocationRoute();
loadReadingCatalog().then(renderHomeLibrary).catch(()=>{const host=$("homeStoryLibrary");if(host)host.innerHTML='<div class="home-no-results"><b>The story shelves could not load.</b><small>Please refresh and try again.</small></div>';});

// Editorial QA: every token is classified as reviewed syllables, known one-syllable,
// or REVIEW. Possessives are checked against their base word without losing the suffix.
window.littleLanternsQA={
  inspect(text){
    return text.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g)?.map(word=>{
      const info=tokenInfo(word);
      return {word,syllables:info.parts?info.parts.join("-")+(info.possessive?"'s":""):info.isKnownOne?"1":null,status:info.reviewed||info.isKnownOne?"reviewed":info.parts?"suggested — check pronunciation":"REVIEW"};
    })||[];
  },
  storyAudit(){
    return storyPages.flatMap((p,i)=>p.paragraphs.flatMap(t=>this.inspect(t).map(w=>({...w,page:i+1,chapter:p.chapterTitle||"A Special Dream"}))));
  },
  annotations:syllables
};