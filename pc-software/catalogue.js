(() => {
const groups=window.PC_SOFTWARE_CATEGORIES||[];
const all=groups.flatMap((g,gi)=>g.items.map((item,i)=>({name:item[0],domain:item[1],license:item[2],platforms:item[3]||"",category:g.name,icon:g.icon,description:item[0]+" is listed as a "+g.name.toLowerCase()+" option. Visit the publisher or manufacturer's official website to check current features, supported versions and installation instructions.",id:"sw-"+gi+"-"+i})));
const $=id=>document.getElementById(id);
const search=$("softwareSearch"), category=$("softwareCategory"), license=$("softwareLicense"), grid=$("softwareGrid"), cats=$("categoryGrid"), catSection=document.querySelector(".pc-category-section"), clearBtn=$("clearFilters");
if(!grid||!cats)return;
const aliasMap={"everything search":"everything","sumatra pdf":"sumatrapdf","onlyoffice desktop editors":"onlyoffice","avast free antivirus":"avast antivirus","avg antivirus free":"avg antivirus","avira free security":"avira security","eset home security":"eset nod32 antivirus"};
const seenAll=new Set();
const uniqueAll=all.filter(x=>{const raw=x.name.toLowerCase();if(raw==="testdisk & photorec")return false;const k=aliasMap[raw]||raw;if(seenAll.has(k))return false;seenAll.add(k);return true;});
$("softwareCount").textContent=uniqueAll.length;
groups.forEach(g=>{const o=document.createElement("option");o.value=g.name;o.textContent=g.name;category.append(o)});
function renderCategories(){
 cats.innerHTML="";
 groups.forEach(g=>{
  if(g.name==="Printer Software & Drivers"){
   const a=document.createElement("a");a.className="pc-category";a.href="printer-software.html";a.innerHTML="<span>"+g.icon+"</span><b>"+g.name+"</b><small>"+g.items.length+" listings · Open page ↗</small>";cats.append(a);return;
  }
  const b=document.createElement("button");b.className="pc-category";b.type="button";b.dataset.category=g.name;b.innerHTML="<span>"+g.icon+"</span><b>"+g.name+"</b><small>"+g.items.length+" listings</small>";b.addEventListener("click",()=>{category.value=g.name;render();document.querySelector(".pc-search-area").scrollIntoView({behavior:"smooth"})});cats.append(b);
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
 if(catSection)catSection.hidden=Boolean(c);
 if(clearBtn)clearBtn.textContent=c?"← All Categories":"Clear filters";
 const pool=c?all:uniqueAll;
 const items=pool.filter(x=>(!q||(x.name+" "+x.category+" "+x.platforms+" "+x.description).toLowerCase().includes(q))&&(!c||x.category===c)&&(!l||x.license===l));
 grid.innerHTML="";$("resultsHeading").textContent=c||"PC Software Directory";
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
 document.querySelectorAll(".pc-category").forEach(b=>b.classList.toggle("active",b.dataset.category===c));
}
[search,category,license].forEach(el=>el.addEventListener(el===search?"input":"change",render));
$("clearFilters").addEventListener("click",()=>{search.value="";category.value="";license.value="";render()});
renderCategories();render();
})();