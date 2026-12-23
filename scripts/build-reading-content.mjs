import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import {createHash} from "node:crypto";

const root=process.cwd();
const sourcePath=path.join(root,"_tools","reading-content-source.js");
const source=fs.readFileSync(sourcePath,"utf8");
const context={window:{addEventListener(){}},console};
vm.runInNewContext(source+"\nglobalThis.__LITTLE_LANTERNS_DATA__={storyPages,readingChapters,chapterCategories};",context,{timeout:10000});
const {storyPages,readingChapters,chapterCategories}=context.__LITTLE_LANTERNS_DATA__;

const sahifaContext={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,"js","sahifa-content.js"),"utf8"),sahifaContext,{timeout:10000});
const duas=sahifaContext.window.LITTLE_LANTERNS_SAHIFA?.duas;
if(!Array.isArray(duas)||duas.length!==54)throw new Error("Expected the complete 54-supplication Sahifa source.");

const slug=value=>String(value||"chapter").normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"chapter";
const outputRoot=path.join(root,"content","reading");
fs.rmSync(outputRoot,{recursive:true,force:true});
fs.mkdirSync(path.join(outputRoot,"chapters"),{recursive:true});
const chapters=[];
const usedIds=new Set();
function addChapter(meta,pages){
 let id=slug(meta.title),suffix=2;
 while(usedIds.has(id))id=slug(meta.title)+"-"+suffix++;
 usedIds.add(id);
 const pageFiles=[];
 pages.forEach((page,index)=>{
  const pageId=String(index+1).padStart(3,"0");
  const relative="chapters/"+id+"/page-"+pageId+".json";
  const target=path.join(outputRoot,relative);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.writeFileSync(target,JSON.stringify({
   schemaVersion:1,chapterId:id,pageNumber:index+1,pageCount:pages.length,
   title:page.title||meta.title,paragraphs:Array.isArray(page.paragraphs)?page.paragraphs:[],
   ...(page.media?{media:page.media}:{})
  }));
  pageFiles.push(relative);
 });
 const {start,end,paragraphs:sourceParagraphs,...metadata}=meta;
 chapters.push({id,...metadata,pageCount:pages.length,pageFiles});
}
for(const chapter of readingChapters){
 if(chapter.category==="sahifa")continue;
 const pages=storyPages.slice(chapter.start,chapter.end+1);
 if(!pages.length)throw new Error("Chapter has no pages: "+chapter.title);
 addChapter(chapter,pages);
}

const enhancementSource=fs.readFileSync(path.join(root,"_tools","reading-enhancements-content-source.js"),"utf8");
const extraStart=enhancementSource.indexOf("const newChapters = ");
if(extraStart<0)throw new Error("Could not isolate supplemental chapter data.");
const extraLiteral=enhancementSource.slice(extraStart+"const newChapters = ".length).trim();
const extraContext={};
vm.runInNewContext("globalThis.__EXTRA_READING_CHAPTERS__="+extraLiteral,extraContext,{timeout:10000});
const extraChapters=extraContext.__EXTRA_READING_CHAPTERS__;
if(!Array.isArray(extraChapters)||extraChapters.length<1)throw new Error("No supplemental reading chapters were extracted.");
for(const chapter of extraChapters){
 const pages=(chapter.paragraphs||[]).map(paragraph=>({title:chapter.title,paragraphs:[paragraph]}));
 addChapter(chapter,pages);
}
const legacyRhymes=new Map();
for(const chapter of readingChapters){
 if(chapter.category!=="sahifa")continue;
 const match=String(chapter.title).match(/Dua\s*(\d+)/i);
 if(match&&chapter.rhyme)legacyRhymes.set(Number(match[1]),chapter.rhyme);
}
function splitSupplication(paragraphs){
 const result=[];let group=[],words=0;
 for(const paragraph of paragraphs||[]){
  const count=String(paragraph).trim().split(/\s+/).filter(Boolean).length;
  if(group.length&&(group.length>=5||words+count>480)){result.push(group);group=[];words=0;}
  group.push(paragraph);words+=count;
 }
 if(group.length)result.push(group);
 return result.length?result:[["The source text is being prepared."]];
}
for(const dua of duas){
 const groups=splitSupplication(dua.paragraphs);
 const pages=groups.map((paragraphs,index)=>({
  title:"Dua "+dua.number+(groups.length>1?" · Part "+(index+1):""),
  paragraphs
 }));
 addChapter({
  title:"Sahifa · Dua "+dua.number+": "+dua.title,icon:"🌙",category:"sahifa",
  tags:["sahifa","dua",...(dua.themes||[])],
  subtitle:"The complete English supplication, presented in its original sequence.",
  source:"Al-Sahifa al-Sajjadiyya, Supplication "+dua.number+". Full English translation from the duas.org edition; see About & Sources for attribution.",
  sourceUrl:dua.sourcePageUrl,sourceLabel:"Open English source at duas.org",art:"stars",
  takeaway:"Read slowly and reflect on the Imam’s words.",rhyme:legacyRhymes.get(dua.number)||"",
  contentId:dua.id,contentType:"primary-supplication"
 },pages);
}
const searchTerms=new Map();
for(const chapter of chapters){
 const addTerms=text=>{
  for(const word of String(text||"").toLowerCase().match(/[a-z0-9]+/g)||[]){
   if(word.length<2)continue;
   if(!searchTerms.has(word))searchTerms.set(word,new Set());
   searchTerms.get(word).add(chapter.id);
  }
 };
 addTerms([chapter.title,chapter.subtitle,chapter.takeaway,...(chapter.tags||[])].join(" "));
 for(const relative of chapter.pageFiles){
  const page=JSON.parse(fs.readFileSync(path.join(outputRoot,relative),"utf8"));
  addTerms(page.title);
  addTerms(page.paragraphs.join(" "));
 }
}
const searchTermsObject=Object.fromEntries([...searchTerms.entries()].map(([term,ids])=>[term,[...ids]]));
const digest=createHash("sha256");
digest.update(JSON.stringify(chapters));
for(const chapter of chapters)for(const relative of chapter.pageFiles)digest.update(fs.readFileSync(path.join(outputRoot,relative)));
digest.update(JSON.stringify(searchTermsObject));
const contentVersion=digest.digest("hex").slice(0,20);
const catalog={
 schemaVersion:1,version:contentVersion,
 categories:chapterCategories,
 chapterCount:chapters.length,
 pageCount:chapters.reduce((sum,c)=>sum+c.pageCount,0),
 chapters
};
const searchIndex={schemaVersion:1,version:contentVersion,terms:searchTermsObject};
fs.writeFileSync(path.join(outputRoot,"catalog.json"),JSON.stringify(catalog));
fs.writeFileSync(path.join(outputRoot,"search-index.json"),JSON.stringify(searchIndex));
console.log("Built "+chapters.length+" chapters, "+catalog.pageCount+" page files and an on-demand search index (version "+contentVersion+").");
