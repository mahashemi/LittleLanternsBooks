/* Reader presentation only. Narration, highlighting and speech state are owned by app.js. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const toolbar=document.querySelector(".audio-toolbar-main");
if(!toolbar)return;

/* The approved HTML already contains these groups. Configure them in place:
   moving their child buttons again breaks insertBefore's direct-child rule and
   can disturb the toolbar structure. */
const transport=toolbar.querySelector(".reader-transport-group");
if(transport){
  transport.setAttribute("role","group");
  transport.setAttribute("aria-label","Playback controls");
}
const size=toolbar.querySelector(".reader-inline-text-size");
if(size){
  size.setAttribute("role","group");
  size.setAttribute("aria-label","Reading text size");
}

const smaller=$("smallerText"),larger=$("largerText");
if(smaller&&larger){
  smaller.title="Smaller text";
  larger.title="Larger text";
}

const settings=$("settingsSidebar");
if(settings){
  const sizeGroup=settings.querySelector(".drawer-setting-group:has(#smallerText)");
  if(sizeGroup)sizeGroup.hidden=true;
  settings.querySelectorAll(".drawer-check").forEach(el=>{
    el.hidden=false;
    el.removeAttribute("aria-hidden");
  });
  const note=settings.querySelector(".drawer-section-heading small");
  if(note)note.textContent="Choose how words appear, follow along and select a narrator";
}

document.querySelectorAll(".audio-speed-control button").forEach(button=>{
  button.textContent=button.id==="slowerSpeech"?"−":"+";
});
const expand=$("toggleImmersive");
if(expand){
  expand.textContent="⛶";
  expand.setAttribute("aria-label","Expand the reader");
  expand.title="Expand the reader";
}
})();
