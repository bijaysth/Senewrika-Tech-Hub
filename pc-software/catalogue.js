(() => {
const groups=window.PC_SOFTWARE_CATEGORIES||[];
const all=groups.flatMap((g,gi)=>g.items.map((item,i)=>({name:item[0],domain:item[1],license:item[2],platforms:item[3]||"",category:g.name,icon:g.icon,description:item[0]+" is listed as a "+g.name.toLowerCase()+" option. Visit the publisher or manufacturer's official website to check current features, supported versions and installation instructions.",id:"sw-"+gi+"-"+i})));
const $=id=>document.getElementById(id);
const search=$("softwareSearch"), category=$("softwareCategory"), license=$("softwareLicense"), grid=$("softwareGrid"), cats=$("categoryGrid"), heroSection=document.querySelector(".pc-hero"), catSection=document.querySelector(".pc-category-section"), listSection=document.querySelector(".pc-list-section"), clearBtn=$("clearFilters"), backBar=$("backBar"), backToCats=$("backToCategories");
if(!grid||!cats)return;
const aliasMap={"everything search":"everything","sumatra pdf":"sumatrapdf","onlyoffice desktop editors":"onlyoffice","avast free antivirus":"avast antivirus","avg antivirus free":"avg antivirus","avira free security":"avira security","eset home security":"eset nod32 antivirus"};
const seenAll=new Set();
const uniqueAll=all.filter(x=>{const raw=x.name.toLowerCase();if(raw==="testdisk & photorec")return false;const k=aliasMap[raw]||raw;if(seenAll.has(k))return false;seenAll.add(k);return true;});
$("softwareCount").textContent=uniqueAll.length;
groups.forEach(g=>{const o=document.createElement("option");o.value=g.name;o.textContent=g.name;category.append(o)});

function syncUrl(catName){
 const url=new URL(window.location.href);
 if(catName){url.searchParams.set("category",catName);}else{url.searchParams.delete("category");}
 window.history.pushState({category:catName||""},"",url.toString());
}

function openCategory(catName,pushUrl){
 category.value=catName||"";
 search.value="";
 license.value="";
 if(pushUrl)syncUrl(catName);
 render();
 window.scrollTo({top:0,behavior:"smooth"});
}

const CAT_ICONS={
 "Essential PC Software":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
 "Drivers & Utilities":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
 "Printer Software & Drivers":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7" rx="1"/></svg>',
 "Antivirus & Security":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5L19.5 5.5V11.3C19.5 16.1 16.3 19.7 12 21.5C7.7 19.7 4.5 16.1 4.5 11.3V5.5L12 2.5Z"/><path d="m9 12 2 2 4-4"/></svg>',
 "Photo & Video Editing":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-4.5-4.5L7 20"/></svg>',
 "Office & PDF Tools":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/></svg>',
 "Internet & Communication":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5a14.5 14.5 0 0 1 0 19M12 2.5a14.5 14.5 0 0 0 0 19"/></svg>',
 "File Management & Recovery":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z"/></svg>',
 "System Repair & Maintenance":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>',
 "Windows & Bootable Tools":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2.5"/></svg>'
};

function renderCategories(){
 cats.innerHTML="";
 groups.forEach(g=>{
  const isPrinter=g.name==="Printer Software & Drivers";
  const el=document.createElement(isPrinter?"a":"button");
  el.className="ms-cat-card";
  if(isPrinter){
   el.href="printer-software.html";
  }else{
   el.type="button";
   el.dataset.category=g.name;
   el.addEventListener("click",()=>openCategory(g.name,true));
  }

  const head=document.createElement("div");
  head.className="ms-cat-head";
  const ico=document.createElement("span");
  ico.setAttribute("aria-hidden","true");
  ico.innerHTML=CAT_ICONS[g.name]||g.icon;
  const title=document.createElement("strong");
  title.textContent=g.name;
  head.append(ico,title);

  const miniGrid=document.createElement("div");
  miniGrid.className="ms-cat-mini-grid";
  g.items.slice(0,8).forEach(item=>{
   const appObj={name:item[0],domain:item[1]};
   const mini=document.createElement("div");
   mini.className="ms-mini-item";
   const miniIco=document.createElement("span");
   miniIco.className="ms-mini-ico";
   const mImg=document.createElement("img");
   mImg.alt=item[0];
   mImg.loading="lazy";
   mImg.decoding="async";
   const srcs=logoSources(appObj);
   let sIdx=0;
   mImg.onerror=()=>{sIdx++;if(sIdx<srcs.length){mImg.src=srcs[sIdx];}else{mImg.remove();miniIco.textContent=item[0].trim().charAt(0).toUpperCase();}};
   mImg.src=srcs[sIdx];
   miniIco.append(mImg);
   const lbl=document.createElement("small");
   lbl.className="ms-mini-label";
   lbl.textContent=item[0];
   mini.append(miniIco,lbl);
   miniGrid.append(mini);
  });

  const countBadge=document.createElement("span");
  countBadge.className="ms-cat-count";
  countBadge.textContent=isPrinter?"Open Page →":("Open "+g.items.length+" Tools →");

  el.append(head,miniGrid,countBadge);
  cats.append(el);
 });
}

function logoSources(x){
 const slugs={"Google Chrome":"googlechrome","VLC Media Player":"vlcmediaplayer","Mozilla Firefox":"firefox","7-Zip":"7zip","WinRAR":"winrar","Microsoft PowerToys":"microsoftpowertoys","Everything Search":"everything","Notepad++":"notepadplusplus","Sumatra PDF":"sumatrapdf","ShareX":"sharex","Microsoft Edge":"microsoftedge","Brave Browser":"brave","Opera Browser":"opera","Adobe Acrobat Reader":"adobeacrobatreader","OBS Studio":"obsstudio","GIMP":"gimp","Blender":"blender","Audacity":"audacity","WhatsApp Desktop":"whatsapp","Discord":"discord","Zoom Workplace":"zoom","Microsoft Teams":"microsoftteams","Thunderbird":"thunderbird","LibreOffice":"libreoffice","Inkscape":"inkscape","Krita":"krita","HandBrake":"handbrake","Rufus":"rufus","VirtualBox":"virtualbox","Joplin":"joplin","Obsidian":"obsidian","Bitwarden":"bitwarden","Dropbox":"dropbox","Steam":"steam","Spotify":"spotify","GitHub Desktop":"github"};
 const host=new URL("https://"+x.domain).hostname;
 const sources=[];
 if(slugs[x.name])sources.push("https://cdn.simpleicons.org/"+slugs[x.name]);
 sources.push("https://www.google.com/s2/favicons?domain_url="+encodeURIComponent("https://"+host)+"&sz=128");
 sources.push("https://icons.duckduckgo.com/ip3/"+host+".ico");
 return sources;
}

function render(){
 const q=search.value.trim().toLowerCase(), c=category.value, l=license.value;
 const isCategoryPage=Boolean(c);
 const showResults=isCategoryPage||Boolean(q)||Boolean(l);

 if(heroSection)heroSection.hidden=isCategoryPage;
 if(backBar)backBar.hidden=!isCategoryPage;
 if(catSection)catSection.hidden=showResults;
 if(listSection)listSection.hidden=!showResults;
 if(clearBtn)clearBtn.textContent=isCategoryPage?"← All Categories":"Clear filters";

 if(!showResults){grid.innerHTML="";return;}

 const pool=c?all:uniqueAll;
 const items=pool.filter(x=>(!q||(x.name+" "+x.category+" "+x.platforms+" "+x.description).toLowerCase().includes(q))&&(!c||x.category===c)&&(!l||x.license===l));
 grid.innerHTML="";$("resultsHeading").textContent=c||"Search Results";
 $("resultsSummary").textContent="Showing "+items.length+" of "+pool.length+" software listings. Confirm compatibility and current download details on the official source.";
 $("noResults").hidden=items.length!==0;
 items.forEach(x=>{
  const card=document.createElement("article");card.className="pc-software-card";
  const top=document.createElement("div");top.className="pc-card-top";
  const logo=document.createElement("span");logo.className="pc-logo";logo.setAttribute("aria-label",x.name+" logo");
  const img=document.createElement("img");img.className="pc-brand-logo";img.alt=x.name+" official website icon";img.loading="lazy";img.decoding="async";
  const sources=logoSources(x);let sourceIndex=0;
  img.onerror=()=>{sourceIndex++;if(sourceIndex<sources.length){img.src=sources[sourceIndex]}else{img.remove();logo.textContent=x.name.trim().charAt(0).toUpperCase()}};
  img.src=sources[sourceIndex];logo.append(img);
  const h=document.createElement("h3");h.textContent=x.name;top.append(logo,h);
  const p=document.createElement("p");p.textContent=x.description;
  const actions=document.createElement("div");actions.className="pc-card-actions";
  const dl=document.createElement("a");dl.href="https://"+x.domain;dl.target="_blank";dl.rel="noopener noreferrer";dl.className="pc-download";dl.textContent="Download ↗";
  const a=document.createElement("a");a.href="https://"+x.domain;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Official website ↗";
  actions.append(dl,a);
  if(x.platforms){
   const plat=document.createElement("div");plat.className="pc-platform-note";plat.textContent=(x.category==="Essential PC Software"?"Type: ":"Platforms: ")+x.platforms;
   card.append(top,p,plat,actions);
  }else{
   card.append(top,p,actions);
  }
  grid.append(card);
 });
}

search.addEventListener("input",render);
license.addEventListener("change",render);
category.addEventListener("change",()=>{syncUrl(category.value);render();});
if(backToCats){backToCats.addEventListener("click",()=>openCategory("",true));}
if(clearBtn){
 clearBtn.addEventListener("click",()=>{
  if(category.value){openCategory("",true);}
  else{search.value="";license.value="";render();}
 });
}
window.addEventListener("popstate",()=>{
 const param=new URLSearchParams(window.location.search).get("category")||"";
 category.value=param;search.value="";license.value="";render();
});
const initialCat=new URLSearchParams(window.location.search).get("category")||"";
if(initialCat&&groups.some(g=>g.name===initialCat)){category.value=initialCat;}
renderCategories();render();
})();