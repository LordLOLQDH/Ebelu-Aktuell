(()=>{"use strict";
const API="https://eopvkwhcgznvubesaszv.supabase.co/functions/v1/ebelu-api",KEY="sb_publishable_d3hVgDqwTuB63BtfumPwoQ_ngy2ig_c", $=id=>document.getElementById(id);
let me=null,calendarTimer=null,calendarEvents=[],visibleMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1),selectedDay=new Date();
const call=async(action,body={})=>{const r=await fetch(API,{method:"POST",cache:"no-store",headers:{"Content-Type":"application/json",apikey:KEY,Authorization:"Bearer "+KEY,"x-ebelu-user-session":(sessionStorage.getItem("ebelu_user_session")||"")},body:JSON.stringify({action,...body})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Anfrage fehlgeschlagen.");return d};
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const localValue=value=>{const d=new Date(value);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)};
const dateText=value=>new Date(value).toLocaleString("de-DE",{dateStyle:"medium",timeStyle:"short"});
const feedback=(id,msg,ok=false)=>{const n=$(id);if(n){n.textContent=msg;n.className=ok?"tools-ok":"tools-error"}};
function resetEvent(){$("calendar-form").reset();$("event-id").value="";feedback("calendar-feedback","")}
$("event-reset").addEventListener("click",resetEvent);
$("calendar-form").addEventListener("submit",async e=>{e.preventDefault();if(me?.role==="LEHRER")return;const button=$("event-save");button.disabled=true;try{const body={id:$("event-id").value,title:$("event-title").value.trim(),description:$("event-description").value.trim(),location:$("event-location").value.trim(),starts_at:new Date($("event-start").value).toISOString(),ends_at:$("event-end").value?new Date($("event-end").value).toISOString():null};const z=await call(body.id?"calendar-update":"calendar-create",body);feedback("calendar-feedback","Termin gespeichert.",true);resetEvent();await loadCalendar()}catch(err){feedback("calendar-feedback",err.message)}finally{button.disabled=false}});
const dayKey=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
function renderCalendarDay(){
 const host=$("calendar-list"),heading=$("calendar-selected-date");host.replaceChildren();
 heading.textContent="Termine am "+selectedDay.toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
 const events=calendarEvents.filter(ev=>dayKey(new Date(ev.starts_at))===dayKey(selectedDay));
 if(!events.length){host.append(el("p","tools-empty","Für diesen Tag sind keine Termine eingetragen."));return}
 events.forEach(ev=>{
  const card=el("article","tools-item"),title=el("strong","",ev.title),meta=el("div","tools-meta",dateText(ev.starts_at)+(ev.ends_at?" – "+dateText(ev.ends_at):"")+(ev.location?" · "+ev.location:"")+(ev.assignee?" · Zuständig: "+ev.assignee.username:"")),desc=el("p","",ev.description||"");
  card.append(title,meta);if(ev.description)card.append(desc);
  const actions=el("div","tools-actions"),edit=el("button","secondary","Bearbeiten"),del=el("button","secondary","Löschen");edit.type=del.type="button";
  edit.addEventListener("click",()=>{$("event-id").value=ev.id;$("event-title").value=ev.title;$("event-description").value=ev.description||"";$("event-location").value=ev.location||"";$("event-start").value=localValue(ev.starts_at);$("event-end").value=ev.ends_at?localValue(ev.ends_at):"";$("event-title").focus()});
  del.addEventListener("click",async()=>{if(!confirm("Diesen Termin wirklich löschen?"))return;try{await call("calendar-delete",{id:ev.id});await loadCalendar()}catch(err){alert(err.message)}});
  actions.append(edit,del);card.append(actions);host.append(card);
 });
}
function renderCalendar(){
 const host=$("calendar-grid"),label=$("calendar-month");host.replaceChildren();
 label.textContent=visibleMonth.toLocaleDateString("de-DE",{month:"long",year:"numeric"});
 const first=new Date(visibleMonth.getFullYear(),visibleMonth.getMonth(),1),offset=(first.getDay()+6)%7,total=new Date(visibleMonth.getFullYear(),visibleMonth.getMonth()+1,0).getDate(),cells=Math.ceil((offset+total)/7)*7;
 for(let i=0;i<cells;i++){
  const day=new Date(visibleMonth.getFullYear(),visibleMonth.getMonth(),i-offset+1),key=dayKey(day),events=calendarEvents.filter(ev=>dayKey(new Date(ev.starts_at))===key),btn=el("button","calendar-day"+(day.getMonth()!==visibleMonth.getMonth()?" is-outside":"")+(key===dayKey(new Date())?" is-today":"")+(key===dayKey(selectedDay)?" is-selected":"" ));
  btn.type="button";btn.setAttribute("aria-label",day.toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long"})+(events.length?", "+events.length+" Termine":""));
  btn.append(el("span","calendar-day-number",String(day.getDate())));
  if(events.length){const list=el("span","calendar-day-events");events.slice(0,2).forEach(ev=>list.append(el("span","calendar-day-event",new Date(ev.starts_at).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})+" "+ev.title)));if(events.length>2)list.append(el("span","calendar-day-more","+"+(events.length-2)+" weitere"));btn.append(list)}
  btn.addEventListener("click",()=>{selectedDay=day;visibleMonth=new Date(day.getFullYear(),day.getMonth(),1);renderCalendar();renderCalendarDay()});host.append(btn);
 }
}
async function loadCalendar(){const z=await call("calendar-list");calendarEvents=z.events||[];renderCalendar();renderCalendarDay()}
$("calendar-prev").addEventListener("click",()=>{visibleMonth=new Date(visibleMonth.getFullYear(),visibleMonth.getMonth()-1,1);selectedDay=new Date(visibleMonth.getFullYear(),visibleMonth.getMonth(),1);renderCalendar();renderCalendarDay()});
$("calendar-next").addEventListener("click",()=>{visibleMonth=new Date(visibleMonth.getFullYear(),visibleMonth.getMonth()+1,1);selectedDay=new Date(visibleMonth.getFullYear(),visibleMonth.getMonth(),1);renderCalendar();renderCalendarDay()});
$("calendar-today").addEventListener("click",()=>{selectedDay=new Date();visibleMonth=new Date(selectedDay.getFullYear(),selectedDay.getMonth(),1);renderCalendar();renderCalendarDay()});
let froheItems=[],froheFilter="all";
function renderFrohe(){
 const host=$("frohe-list");host.replaceChildren();
 const counts={all:froheItems.filter(x=>!x.deleted_at).length,pending:froheItems.filter(x=>!x.deleted_at&&x.status==="pending").length,approved:froheItems.filter(x=>!x.deleted_at&&x.status==="approved").length,rejected:froheItems.filter(x=>!x.deleted_at&&x.status==="rejected").length,trash:froheItems.filter(x=>!!x.deleted_at).length};
 document.querySelectorAll("[data-frohe-filter]").forEach(btn=>{const key=btn.dataset.froheFilter;btn.classList.toggle("active",key===froheFilter);btn.textContent=(btn.dataset.label||btn.textContent.split(" · ")[0])+" · "+(counts[key]??0)});
 const shown=froheItems.filter(x=>froheFilter==="trash"?!!x.deleted_at:!x.deleted_at&&(froheFilter==="all"||x.status===froheFilter));
 if(!shown.length){host.append(el("p","tools-empty",froheFilter==="trash"?"Der Papierkorb ist leer.":"In diesem Bereich gibt es gerade keine Einsendungen."));return}
 shown.forEach(x=>{
  const card=el("article","tools-item"),sentence=el("strong","", "„"+x.sentence+"“"),meta=el("div","tools-meta",dateText(x.submitted_at)+" · "+(x.is_anonymous?"Anonym":(x.author_name||"Ohne Namen"))+" · "+(x.deleted_at?"Im Papierkorb":x.status==="pending"?"Wartet auf Prüfung":x.status==="approved"?"Veröffentlicht":"Abgelehnt"));
  card.append(sentence,meta);const actions=el("div","tools-actions");
  if(x.deleted_at){
   const restore=el("button","primary","Wiederherstellen");restore.type="button";restore.addEventListener("click",async()=>{restore.disabled=true;try{await call("frohe-restore",{id:x.id});await loadFrohe()}catch(err){alert(err.message);restore.disabled=false}});
   const purge=el("button","secondary danger","Endgültig löschen");purge.type="button";purge.addEventListener("click",async()=>{if(!confirm("Diese Botschaft unwiderruflich löschen?"))return;purge.disabled=true;try{await call("frohe-purge",{id:x.id});await loadFrohe()}catch(err){alert(err.message);purge.disabled=false}});
   actions.append(restore,purge);
  }else{
   if(x.status!=="approved"){const yes=el("button","primary",x.status==="pending"?"Freigeben":"Veröffentlichen");yes.type="button";yes.addEventListener("click",()=>review(x.id,"approved"));actions.append(yes)}
   if(x.status!=="rejected"){const no=el("button","secondary",x.status==="approved"?"Veröffentlichung zurückziehen":"Ablehnen");no.type="button";no.addEventListener("click",()=>review(x.id,"rejected"));actions.append(no)}
   if(x.status!=="pending"){const again=el("button","secondary","Zurück in Prüfung");again.type="button";again.addEventListener("click",()=>review(x.id,"pending"));actions.append(again)}
   const del=el("button","secondary danger","In Papierkorb");del.type="button";del.addEventListener("click",async()=>{if(!confirm("Diese Botschaft in den Papierkorb verschieben? Sie kann wiederhergestellt werden."))return;del.disabled=true;try{await call("frohe-delete",{id:x.id});await loadFrohe()}catch(err){alert(err.message);del.disabled=false}});actions.append(del);
  }
  card.append(actions);host.append(card);
 });
}
let froheItems=[],froheFilter="all";
function renderFrohe(){
 const host=$("frohe-list");host.replaceChildren();
 const counts={all:froheItems.filter(x=>!x.deleted_at).length,pending:froheItems.filter(x=>!x.deleted_at&&x.status==="pending").length,approved:froheItems.filter(x=>!x.deleted_at&&x.status==="approved").length,rejected:froheItems.filter(x=>!x.deleted_at&&x.status==="rejected").length,trash:froheItems.filter(x=>!!x.deleted_at).length};
 document.querySelectorAll("[data-frohe-filter]").forEach(btn=>{const key=btn.dataset.froheFilter;btn.classList.toggle("active",key===froheFilter);btn.textContent=(btn.dataset.label||btn.textContent.split(" · ")[0])+" · "+(counts[key]??0)});
 const shown=froheItems.filter(x=>froheFilter==="trash"?!!x.deleted_at:!x.deleted_at&&(froheFilter==="all"||x.status===froheFilter));
 if(!shown.length){host.append(el("p","tools-empty",froheFilter==="trash"?"Der Papierkorb ist leer.":"In diesem Bereich gibt es gerade keine Einsendungen."));return}
 shown.forEach(x=>{
  const card=el("article","tools-item"),sentence=el("strong","", "„"+x.sentence+"“"),meta=el("div","tools-meta",dateText(x.submitted_at)+" · "+(x.is_anonymous?"Anonym":(x.author_name||"Ohne Namen"))+" · "+(x.deleted_at?"Im Papierkorb":x.status==="pending"?"Wartet auf Prüfung":x.status==="approved"?"Veröffentlicht":"Abgelehnt"));
  card.append(sentence,meta);const actions=el("div","tools-actions");
  if(x.deleted_at){
   const restore=el("button","primary","Wiederherstellen");restore.type="button";restore.addEventListener("click",async()=>{restore.disabled=true;try{await call("frohe-restore",{id:x.id});await loadFrohe()}catch(err){alert(err.message);restore.disabled=false}});
   const purge=el("button","secondary danger","Endgültig löschen");purge.type="button";purge.addEventListener("click",async()=>{if(!confirm("Diese Botschaft unwiderruflich löschen?"))return;purge.disabled=true;try{await call("frohe-purge",{id:x.id});await loadFrohe()}catch(err){alert(err.message);purge.disabled=false}});
   actions.append(restore,purge);
  }else{
   if(x.status!=="approved"){const yes=el("button","primary",x.status==="pending"?"Freigeben":"Veröffentlichen");yes.type="button";yes.addEventListener("click",()=>review(x.id,"approved"));actions.append(yes)}
   if(x.status!=="rejected"){const no=el("button","secondary",x.status==="approved"?"Veröffentlichung zurückziehen":"Ablehnen");no.type="button";no.addEventListener("click",()=>review(x.id,"rejected"));actions.append(no)}
   if(x.status!=="pending"){const again=el("button","secondary","Zurück in Prüfung");again.type="button";again.addEventListener("click",()=>review(x.id,"pending"));actions.append(again)}
   const del=el("button","secondary danger","In Papierkorb");del.type="button";del.addEventListener("click",async()=>{if(!confirm("Diese Botschaft in den Papierkorb verschieben? Sie kann wiederhergestellt werden."))return;del.disabled=true;try{await call("frohe-delete",{id:x.id});await loadFrohe()}catch(err){alert(err.message);del.disabled=false}});actions.append(del);
  }
  card.append(actions);host.append(card);
 });
}
async function loadFrohe(){const z=await call("frohe-admin-list");froheItems=z.submissions||[];renderFrohe()}
document.querySelectorAll("[data-frohe-filter]").forEach(btn=>btn.addEventListener("click",()=>{froheFilter=btn.dataset.froheFilter;renderFrohe()}));
async function review(id,status){try{await call("frohe-review",{id,status});await loadFrohe()}catch(err){alert(err.message)}}
let initialized=false;async function init(){if(initialized)return;if(!document.getElementById("frohe-status"))return;const token=sessionStorage.getItem("ebelu_user_session")||"";if(!token){$("frohe-status").textContent="Bitte zuerst im normalen Admin-Bereich anmelden.";return}try{const data=await call("user-data");me=data.user;if(me?.must_change_credentials){$("frohe-status").textContent="Bitte ändere zuerst deine Zugangsdaten im Admin-Bereich.";return}if(!["SUPERADMIN","ADMIN"].includes(me.role))throw new Error("Dieser Bereich ist nur für Admins und Superadmin freigegeben.");initialized=true;$("frohe-status").textContent="Angemeldet als "+me.username+" · "+me.role;await Promise.all([loadCalendar(),loadFrohe()]);calendarTimer=setInterval(()=>{if(!document.hidden&&document.querySelector('[data-admin-panel="calendar"].active'))loadCalendar().catch(()=>{})},30000)}catch(err){$("frohe-status").textContent=err.message+" · Bitte erneut im Admin-Bereich anmelden."}}
window.addEventListener("ebelu:admin-ready",init);init();
})();