import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root=process.cwd();
const sourcePath=path.join(root,"_tools","reading-content-source.js");
const source=fs.readFileSync(sourcePath,"utf8");
const context={window:{addEventListener(){}},console};
vm.runInNewContext(source+"\nglobalThis.__LITTLE_LANTERNS_DATA__={storyPages,readingChapters,chapterCategories};",context,{timeout:10000});
const {storyPages,readingChapters,chapterCategories}=context.__LITTLE_LANTERNS_DATA__;

const sahifaContext={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,"sahifa-content.js"),"utf8"),sahifaContext,{timeout:10000});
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

const enhancementSource=fs.readFileSync(path.join(root,"reading-enhancements.js"),"utf8");
const extraMarker="const newChapters = [";
const extraStart=enhancementSource.indexOf(extraMarker);
const extraEnd=enhancementSource.indexOf("  ];\n\n  const firstNewPage",extraStart);
if(extraStart<0||extraEnd<0)throw new Error("Could not isolate supplemental chapter data.");
const extraLiteral=enhancementSource.slice(extraStart+ "const newChapters = ".length,extraEnd+4);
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
const catalog={
 schemaVersion:1,version:process.env.GITHUB_SHA||new Date().toISOString(),
 categories:chapterCategories,
 chapterCount:chapters.length,
 pageCount:chapters.reduce((sum,c)=>sum+c.pageCount,0),
 chapters
};
fs.writeFileSync(path.join(outputRoot,"catalog.json"),JSON.stringify(catalog));
console.log("Built "+chapters.length+" chapters and "+catalog.pageCount+" page files; each page can be requested separately.");
