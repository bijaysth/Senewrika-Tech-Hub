(() => {
const group=(window.PC_SOFTWARE_CATEGORIES||[]).find(g=>g.name==="Printer Software & Drivers");
const grid=document.getElementById("printerGrid"), search=document.getElementById("printerSearch");
const empty=document.getElementById("printerEmpty"), count=document.getElementById("printerCount");
if(!group||!grid)return;
function render(){
 const q=search.value.trim().toLowerCase();
 const items=group.items.filter(x=>x.join(" ").toLowerCase().includes(q));
 grid.innerHTML="";count.textContent=items.length+" resources";empty.hidden=items.length>0;
 items.forEach(item=>{
  const [name,domain,license]=item, card=document.createElement("article");card.className="pc-software-card printer-card";
  const top=document.createElement("div");top.className="pc-card-top";
  const logo=document.createElement("span");logo.className="pc-logo";
  const img=document.createElement("img");img.className="pc-brand-logo";img.alt=name+" logo";img.loading="lazy";img.referrerPolicy="no-referrer";img.src="https://www.google.com/s2/favicons?domain="+encodeURIComponent(domain)+"&sz=128";img.onerror=()=>{img.remove();logo.textContent=name.slice(0,1)};logo.append(img);
  const h=document.createElement("h3");h.textContent=name;top.append(logo,h);
  const p=document.createElement("p");p.textContent="Official printer software or support resource. Open the manufacturer's website and select your exact printer model and operating system to find the correct driver or utility.";
  const tags=document.createElement("div");tags.className="pc-tags";
  [license,"Official manufacturer website"].forEach(t=>{const s=document.createElement("span");s.textContent=t;tags.append(s)});
  const actions=document.createElement("div");actions.className="pc-card-actions";
  const dl=document.createElement("a");dl.href="https://"+domain;dl.target="_blank";dl.rel="noopener noreferrer";dl.className="pc-download";dl.textContent="Download ↗";
  const a=document.createElement("a");a.href="https://"+domain;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Open official support ↗";
  actions.append(dl,a);card.append(top,p,tags,actions);grid.append(card);
 });
}
search.addEventListener("input",render);render();
})();