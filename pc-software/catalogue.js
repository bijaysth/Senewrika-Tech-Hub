(() => {
const groups=window.PC_SOFTWARE_CATEGORIES||[];
const all=groups.flatMap((g,gi)=>g.items.map((item,i)=>({name:item[0],domain:item[1],license:item[2],platforms:item[3]||"",category:g.name,icon:g.icon,description:item[0]+" is listed as a "+g.name.toLowerCase()+" option. Visit the publisher or manufacturer's official website to check current features, supported versions and installation instructions.",id:"sw-"+gi+"-"+i})));
const $=id=>document.getElementById(id);
const search=$("softwareSearch"), category=$("softwareCategory"), license=$("softwareLicense"), grid=$("softwareGrid"), cats=$("categoryGrid"), heroSection=document.querySelector(".pc-hero, .dir-slider"), catSection=document.querySelector(".pc-category-section"), listSection=document.querySelector(".pc-list-section"), clearBtn=$("clearFilters"), backBar=$("backBar"), backToCats=$("backToCategories");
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
 "Windows & Bootable Tools":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2.5"/></svg>',
 "Developer & Coding Tools":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="14" y1="4" x2="10" y2="20"/></svg>',
 "Audio, Music & Screen Recording":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
 "CAD, 3D Modeling & Architecture":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
 "Gaming Utilities & Launchers":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="4"/></svg>',
 "Cloud Backup & Virtualization":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>',
 "Education, Typing & Keyboard Tools":'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>'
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
 const printerLogos=[[/^HP/i,"assets/printers/hp.svg"],[/^Canon/i,"assets/printers/canon.svg"],[/^Epson/i,"assets/printers/epson.svg"],[/^Brother/i,"assets/printers/brother.svg"],[/^Xerox/i,"assets/printers/xerox.svg"],[/^Samsung/i,"assets/printers/samsung.svg"],[/^Pantum/i,"assets/printers/pantum.svg"],[/^Ricoh/i,"assets/printers/ricoh.svg"],[/^Kyocera/i,"assets/printers/kyocera.svg"],[/^Lexmark/i,"assets/printers/lexmark.svg"],[/^Konica/i,"assets/printers/konica.svg"],[/^Toshiba/i,"assets/printers/toshiba.svg"],[/^Sharp/i,"assets/printers/sharp.svg"],[/^Fujifilm/i,"assets/printers/fujifilm.svg"],[/^OKI/i,"assets/printers/oki.svg"],[/^Zebra/i,"assets/printers/zebra.svg"],[/^Dymo/i,"assets/printers/dymo.svg"],[/^TSC/i,"assets/printers/tsc.svg"],[/^Star/i,"assets/printers/star.svg"],[/^Kodak/i,"assets/printers/kodak.svg"],[/^Godex/i,"assets/printers/zebra.svg"]];
 const slugs={"Google Chrome":"googlechrome","VLC Media Player":"vlcmediaplayer","Mozilla Firefox":"firefox","7-Zip":"7zip","WinRAR":"winrar","Microsoft PowerToys":"microsoftpowertoys","Everything Search":"everything","Notepad++":"notepadplusplus","Sumatra PDF":"sumatrapdf","ShareX":"sharex","Microsoft Edge":"microsoftedge","Brave Browser":"brave","Opera Browser":"opera","Adobe Acrobat Reader":"adobeacrobatreader","OBS Studio":"obsstudio","GIMP":"gimp","Blender":"blender","Audacity":"audacity","WhatsApp Desktop":"whatsapp","Discord":"discord","Zoom Workplace":"zoom","Microsoft Teams":"microsoftteams","Thunderbird":"thunderbird","LibreOffice":"libreoffice","Inkscape":"inkscape","Krita":"krita","HandBrake":"handbrake","Rufus":"rufus","VirtualBox":"virtualbox","Joplin":"joplin","Obsidian":"obsidian","Bitwarden":"bitwarden","Dropbox":"dropbox","Steam":"steam","Spotify":"spotify","GitHub Desktop":"github"};
 const host=new URL("https://"+x.domain).hostname;
 const sources=[];
 for(const [rx,src] of printerLogos){if(rx.test(x.name)){sources.push(src);break;}}
 if(slugs[x.name])sources.push("https://cdn.simpleicons.org/"+slugs[x.name]);
 sources.push("https://www.google.com/s2/favicons?domain_url="+encodeURIComponent("https://"+host)+"&sz=128");
 sources.push("https://icons.duckduckgo.com/ip3/"+host+".ico");
 return sources;
}

function getCategoryBannerConfig(catName, count) {
 if (!catName) {
  return {
   eyebrow: "Windows Software &amp; Drivers Hub",
   titleHtml: "PC Software<br><span>&amp; Utilities</span>",
   lead: "Essential browsers, office suites, editing tools, bootable utilities & system drivers in one organized hub.",
   statsHtml: '<div class="dir-stat-cell"><strong><b>' + uniqueAll.length + '</b>+</strong><span>PC Softwares</span></div><div class="dir-stat-cell"><strong>' + groups.length + '</strong><span>Categories</span></div><div class="dir-stat-cell"><strong>Direct</strong><span>Verified Links</span></div>',
   slides: [
    { src: "assets/pc-banner-2.jpg", alt: "Windows PC software and dual monitor creative workstation" },
    { src: "assets/pc-banner-3.jpg", alt: "Windows utilities, bootable USB tools and telemetry" },
    { src: "assets/pc-software-banner.jpg", alt: "PC and printer software suite banner" }
   ]
  };
 }

 const map = {
  "Essential PC Software": {
   eyebrow: "PC SOFTWARE · ESSENTIAL SUITE",
   lead: "Trusted browsers, media players, PDF readers, file compressors, security & productivity apps for every Windows PC.",
   slides: [
    { src: "assets/banners/pc-essential.svg", alt: "Essential Windows PC browsers and productivity apps banner" },
    { src: "assets/pc-banner-2.jpg", alt: "Modern desktop creative and utility workstation" },
    { src: "assets/official-banner-1.jpg", alt: "Verified everyday PC software suite" }
   ]
  },
  "Drivers & Utilities": {
   eyebrow: "SYSTEM DRIVERS &amp; HARDWARE",
   lead: "Chipset, GPU graphics, BIOS & hardware telemetry utilities from Intel, AMD, NVIDIA, Dell, Lenovo and HP.",
   slides: [
    { src: "assets/banners/pc-drivers.svg", alt: "PC hardware chipset drivers and telemetry showcase" },
    { src: "assets/pc-banner-3.jpg", alt: "System driver packages and diagnostic modules" },
    { src: "assets/gadgets/zenbook-a16-1.jpg", alt: "Modern Windows PC laptop platform" }
   ]
  },
  "Antivirus & Security": {
   eyebrow: "PC SECURITY &amp; PROTECTION",
   lead: "Real-time malware shields, ransomware blockers, firewall suites & trusted cybersecurity tools for Windows.",
   slides: [
    { src: "assets/banners/pc-security.svg", alt: "PC antivirus and threat shield graphic" },
    { src: "assets/tech-tips-banner-1.jpg", alt: "Cybersecurity padlock and system protection glow" },
    { src: "assets/official-banner-1.jpg", alt: "Verified antivirus and safe utilities" }
   ]
  },
  "Photo & Video Editing": {
   eyebrow: "CREATIVE STUDIO · PHOTO &amp; VIDEO",
   lead: "Industry-leading photo retouching, color grading, 3D graphics, screen editing & motion VFX software.",
   slides: [
    { src: "assets/banners/pc-editing.svg", alt: "Photo and video editing studio timeline UI" },
    { src: "assets/ai-banner-2.jpg", alt: "Creative grading workstation laptop" },
    { src: "assets/pc-banner-2.jpg", alt: "Dual monitor creative editing setup" }
   ]
  },
  "Office & PDF Tools": {
   eyebrow: "OFFICE SUITES &amp; PDF EDITORS",
   lead: "Word processing, spreadsheets, presentations, PDF readers, converters & e-book libraries for work and study.",
   slides: [
    { src: "assets/banners/pc-office.svg", alt: "Office document and PDF software studio graphic" },
    { src: "assets/pc-software-banner.jpg", alt: "Office suite and document software catalog" },
    { src: "assets/official-banner-1.jpg", alt: "Official office and cloud productivity apps" }
   ]
  },
  "Internet & Communication": {
   eyebrow: "BROWSERS &amp; COMMUNICATION",
   lead: "Fast privacy-focused web browsers, email clients, HD video conferencing & desktop messaging apps.",
   slides: [
    { src: "assets/banners/pc-essential.svg", alt: "Web browsers and communication suite banner" },
    { src: "assets/ai-banner-1.jpg", alt: "Connected cloud communication workspace" },
    { src: "assets/tech-tips-banner-1.jpg", alt: "Secure online browsing and networking" }
   ]
  },
  "File Management & Recovery": {
   eyebrow: "ARCHIVING &amp; DATA RECOVERY",
   lead: "High-speed file archivers, folder sync tools, partition recovery & storage analyzer suites.",
   slides: [
    { src: "assets/banners/pc-bootable.svg", alt: "Storage USB, file archive and data recovery illustration" },
    { src: "assets/pc-banner-3.jpg", alt: "USB drive utilities and system storage telemetry" },
    { src: "assets/mobile-banner-2.jpg", alt: "Memory chip and storage controller macro" }
   ]
  },
  "System Repair & Maintenance": {
   eyebrow: "PC DIAGNOSTICS &amp; CLEANUP",
   lead: "Hardware temperature sensors, SSD health monitors, CPU/GPU benchmarks & startup cleanup tools.",
   slides: [
    { src: "assets/banners/pc-drivers.svg", alt: "System health telemetry and hardware monitor banner" },
    { src: "assets/mobile-banner-2.jpg", alt: "Precision hardware diagnostics waveform" },
    { src: "assets/pc-banner-3.jpg", alt: "Windows maintenance and repair toolkit" }
   ]
  },
  "Windows & Bootable Tools": {
   eyebrow: "BOOTABLE USB &amp; WINDOWS LAB",
   lead: "ISO flashers, live bootable rescue USBs, partition wizards, backup cloners & Windows setup assistants.",
   slides: [
    { src: "assets/banners/pc-bootable.svg", alt: "Bootable USB drive and Windows setup visual" },
    { src: "assets/pc-banner-3.jpg", alt: "USB-C flash drives and Windows system modules" },
    { src: "assets/pc-banner-2.jpg", alt: "Windows desktop and installation workstation" }
   ]
  },
  "Developer & Coding Tools": {
   eyebrow: "DEVELOPER IDEs &amp; CODE LAB",
   lead: "Code editors, Git clients, Docker containers, databases, terminal suites, game engines & API testers.",
   slides: [
    { src: "assets/banners/pc-dev.svg", alt: "Developer IDE, terminal and code workspace graphic" },
    { src: "assets/ai-banner-1.jpg", alt: "Intelligent software engineering environment" },
    { src: "assets/pc-banner-2.jpg", alt: "Dual monitor workstation for coding and builds" }
   ]
  },
  "Audio, Music & Screen Recording": {
   eyebrow: "STUDIO AUDIO &amp; RECORDING",
   lead: "DAW workstations, screen capture suites, noise cancellation, virtual mixers, DJ consoles & lossless players.",
   slides: [
    { src: "assets/banners/pc-audio.svg", alt: "Studio audio equalizer and recording workstation visual" },
    { src: "assets/ai-banner-2.jpg", alt: "Creative multimedia audio waveform studio" },
    { src: "assets/pc-banner-2.jpg", alt: "Creator workstation and recording desk" }
   ]
  },
  "CAD, 3D Modeling & Architecture": {
   eyebrow: "3D CAD, BIM &amp; ENGINEERING",
   lead: "Parametric 3D CAD, PCB circuit design, 3D slicer tools, architectural visualization & mesh sculpting.",
   slides: [
    { src: "assets/banners/pc-cad.svg", alt: "3D CAD isometric wireframe and architecture visual" },
    { src: "assets/pc-banner-2.jpg", alt: "Dual screen 3D rendering workstation" },
    { src: "assets/ai-banner-3.jpg", alt: "Precision hardware engineering geometry" }
   ]
  },
  "Gaming Utilities & Launchers": {
   eyebrow: "PC GAMING &amp; PERFORMANCE",
   lead: "Official game stores, FPS monitors, emulators, mod managers, controller mappers & streaming helpers.",
   slides: [
    { src: "assets/banners/pc-gaming.svg", alt: "PC gaming controller, FPS overlay and launcher artwork" },
    { src: "assets/android-app-banner-1.jpg", alt: "Vibrant high-FPS gaming visuals" },
    { src: "assets/gadgets/steam-deck-2-1.svg", alt: "Modern PC gaming performance showcase" }
   ]
  },
  "Cloud Backup & Virtualization": {
   eyebrow: "CLOUD SYNC &amp; VIRTUAL MACHINES",
   lead: "Cloud drives, encrypted backups, VM hypervisors, containers, Android emulators & CLI cloud SDKs.",
   slides: [
    { src: "assets/banners/pc-cloud.svg", alt: "Cloud backup sync and virtualization servers graphic" },
    { src: "assets/pc-banner-3.jpg", alt: "Storage infrastructure and virtual environments" },
    { src: "assets/official-banner-1.jpg", alt: "Verified cloud platforms and vaults" }
   ]
  },
  "Education, Typing & Keyboard Tools": {
   eyebrow: "LEARNING, TYPING &amp; INPUT LAB",
   lead: "Touch-typing tutors, Nepali/Indic keyboard tools, interactive whiteboards, flashcards & STEM simulators.",
   slides: [
    { src: "assets/banners/pc-education.svg", alt: "Education, STEM learning and typing tutor visual" },
    { src: "assets/tech-tips-banner-1.jpg", alt: "Clean digital study and productivity desk" },
    { src: "assets/pc-software-banner.jpg", alt: "Study software and document tools" }
   ]
  }
 };

 const entry = map[catName] || map["Essential PC Software"];
 const parts = catName.split(" ");
 const headStart = parts.slice(0, Math.max(1, parts.length - 1)).join(" ");
 const headEnd = parts.length > 1 ? parts[parts.length - 1] : "";
 return {
  eyebrow: entry.eyebrow,
  titleHtml: headEnd ? (headStart + "<br><span>" + headEnd + "</span>") : ("<span>" + catName + "</span>"),
  lead: entry.lead,
  statsHtml: '<div class="dir-stat-cell"><strong><b>' + count + '</b></strong><span>Tools In Category</span></div><div class="dir-stat-cell"><strong>Direct</strong><span>Download Ready</span></div>',
  slides: entry.slides
 };
}

let lastBannerKey = null;
function render(){
 const q=search.value.trim().toLowerCase(), c=category.value, l=license.value;
 const isCategoryPage=Boolean(c);
 const showResults=isCategoryPage||Boolean(q)||Boolean(l);

 const catCount = c ? all.filter(x => x.category === c).length : uniqueAll.length;
 const bannerKey = c || "__overview__";
 if (heroSection) {
  heroSection.hidden = false;
  if (window.updateDirSlider && lastBannerKey !== bannerKey) {
   lastBannerKey = bannerKey;
   window.updateDirSlider(heroSection, getCategoryBannerConfig(c, catCount));
  }
 }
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
  actions.append(dl);
  card.append(top,p,actions);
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