const API="https://eopvkwhcgznvubesaszv.supabase.co/functions/v1/ebelu-api";const KEY="sb_publishable_d3hVgDqwTuB63BtfumPwoQ_ngy2ig_c";const $=id=>document.getElementById(id);document.querySelectorAll("[data-year]").forEach(x=>x.textContent=new Date().getFullYear());const requestedIssue=new URLSearchParams(location.search).get("issue");if($("voucher-request-issue")&&requestedIssue)$("voucher-request-issue").value=requestedIssue;const menuButton=$("menu"),navLinks=$("navlinks");menuButton?.addEventListener("click",()=>{const open=navLinks.classList.toggle("show");menuButton.setAttribute("aria-expanded",String(open));menuButton.textContent=open?"Schließen":"Menü"});navLinks?.querySelectorAll("a").forEach(a=>{const target=new URL(a.href,location.href);if(target.pathname===location.pathname){a.setAttribute("aria-current","page")}a.addEventListener("click",()=>{navLinks.classList.remove("show");menuButton?.setAttribute("aria-expanded","false");if(menuButton)menuButton.textContent="Menü"})});document.addEventListener("keydown",e=>{if(e.key==="Escape"){navLinks?.classList.remove("show");menuButton?.setAttribute("aria-expanded","false");if(menuButton)menuButton.textContent="Menü"}});async function call(action,body={},form){const headers={apikey:KEY,Authorization:"Bearer "+KEY};const options=form?(form.set("action",action),{method:"POST",headers,body:form}):{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify({action,...body})};const r=await fetch(API,{...options,signal:AbortSignal.timeout(15000)});const data=await r.json();if(!r.ok)throw new Error(data.error||("Serverfehler "+r.status));return data}$("voucher-form")?.addEventListener("submit",async e=>{e.preventDefault();$("voucher-feedback").textContent="Wird geprüft …";try{const r=await call("voucher-redeem",{code:$("voucher-code").value.trim().toUpperCase()});$("voucher-feedback").textContent=r.message||r.error||"Fehler"}catch{$("voucher-feedback").textContent="Verbindung fehlgeschlagen."}});$("voucher-request-form")?.addEventListener("submit",async e=>{const form=e.currentTarget;if(form.dataset.nativeSubmit!=="true")return;e.preventDefault();const b=e.submitter;if(b)b.disabled=true;const feedback=$("voucher-request-feedback");feedback.textContent="Anfrage wird gespeichert …";try{const r=await call("voucher-request-submit",{name:$("voucher-request-name").value,email:$("voucher-request-email").value,reason:$("voucher-request-reason").value,website:$("voucher-request-website").value,redaktionskodex:$("voucher-request-kodex").value,issue:$("voucher-request-issue")?.value||""});if(!r.success)throw new Error(r.error||"Anfrage konnte nicht gespeichert werden.");feedback.textContent="Anfrage gespeichert. E-Mail wird gesendet …";HTMLFormElement.prototype.submit.call(form)}catch(err){feedback.textContent=err.message||"Anfrage konnte nicht gespeichert werden.";if(b)b.disabled=false}});
$("contact-form")?.addEventListener("submit",async e=>{const form=e.currentTarget;if(form.dataset.nativeSubmit!=="true")return;e.preventDefault();const button=e.submitter;if(button)button.disabled=true;const feedback=$("contact-feedback");feedback.textContent="Nachricht wird gespeichert …";const files=$("contact-attachment")?.files||[];const totalSize=Array.from(files).reduce((sum,file)=>sum+file.size,0);if(totalSize>10*1024*1024){feedback.textContent="Die Anhänge sind zusammen größer als 10 MB. Bitte wähle kleinere Dateien aus.";if(button)button.disabled=false;return}try{const saved=await call("contact-submit",{name:$("contact-name").value,email:$("contact-email").value,subject:$("contact-subject").value,message:$("contact-message").value,website:$("contact-website").value,redaktionskodex:$("contact-kodex").value});if(!saved.success)throw new Error(saved.error||"Nachricht konnte nicht gespeichert werden.");feedback.textContent="Nachricht gespeichert. E-Mail mit Anhängen wird jetzt gesendet …";form.dataset.nativeSubmit="sending";HTMLFormElement.prototype.submit.call(form)}catch(error){feedback.textContent=error.message||"Nachricht konnte nicht gespeichert werden. Bitte versuche es erneut.";if(button)button.disabled=false}});let adminSession=localStorage.getItem("ebelu_admin_session")||"";async function adminCall(action,body={},form){const headers={apikey:KEY,Authorization:"Bearer "+KEY,"x-ebelu-admin-session":adminSession};if(form){form.set("action",action);const r=await fetch(API,{method:"POST",headers,body:form});return r.json()}const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify({action,...body})});return r.json()}$("login-form")?.addEventListener("submit",async e=>{e.preventDefault();$("login-feedback").textContent="Prüfe Anmeldung …";const p=$("admin-password").value;try{const r=await call("admin-login",{password:p});if(!r.success){$("login-feedback").textContent=r.error||"Anmeldung fehlgeschlagen.";return}adminSession=r.token;localStorage.setItem("ebelu_admin_session",adminSession);$("admin-password").value="";await loadAdmin()}catch{$("login-feedback").textContent="Verbindung fehlgeschlagen."}});let adminData={issues:[],vouchers:[],requests:[],messages:[]};
function node(tag,className,text){const x=document.createElement(tag);if(className)x.className=className;if(text!==undefined)x.textContent=text;return x}
function renderAdminLists(){
 const qIssue=($("issue-search")?.value||"").toLowerCase();
 $("issue-list").replaceChildren();
 adminData.issues.filter(i=>(i.title+" "+i.edition_number).toLowerCase().includes(qIssue)).forEach(i=>{
  const row=node("article","admin-row"),main=node("div","admin-row-main"),title=node("strong","", "Nr. "+i.edition_number+" · "+i.title),meta=node("span","admin-row-meta",(i.published?"Veröffentlicht":"Entwurf")+" · "+new Date(i.created_at).toLocaleDateString("de-DE"));
  main.append(title,meta);if(i.description)main.append(node("span","admin-row-meta",i.description));const actions=node("div","admin-row-actions");
  const edit=node("button","secondary","Bearbeiten");edit.type="button";edit.addEventListener("click",async()=>{const title=prompt("Titel der Ausgabe:",i.title);if(title===null)return;const edition_number=prompt("Ausgabennummer:",String(i.edition_number));if(edition_number===null)return;const description=prompt("Kurzbeschreibung:",i.description||"");if(description===null)return;edit.disabled=true;const z=await adminCall("admin-issue-update",{id:i.id,title,edition_number:Number(edition_number),description});if(z.error)alert(z.error);await loadAdmin()});
  actions.append(edit);
  const toggle=node("button","secondary",i.published?"Offline nehmen":"Veröffentlichen");toggle.type="button";toggle.addEventListener("click",async()=>{toggle.disabled=true;const z=await adminCall("admin-publish",{id:i.id,published:!i.published});if(z.error)alert(z.error);await loadAdmin()});
  const del=node("button","secondary danger","Löschen");del.type="button";del.addEventListener("click",async()=>{if(!confirm("Diese Ausgabe samt PDF dauerhaft löschen?"))return;del.disabled=true;const z=await adminCall("admin-issue-delete",{id:i.id});if(z.error)alert(z.error);await loadAdmin()});
  actions.append(toggle,del);row.append(main,actions);$("issue-list").append(row)
 });
 const qVoucher=($("voucher-search")?.value||"").toLowerCase();$("voucher-list").replaceChildren();
 adminData.vouchers.filter(v=>((v.assigned_name||"Nicht zugeordnet")+" "+(v.assigned_email||"")+" "+(v.redeemed_at?"eingelöst":v.revoked_at?"gesperrt":"offen")).toLowerCase().includes(qVoucher)).forEach(v=>{
  const row=node("article","admin-row"),main=node("div","admin-row-main"),name=node("strong","",v.assigned_name||"Noch nicht zugeordnet"),email=node("span","admin-row-meta",v.assigned_email||"Keine E-Mail hinterlegt"),status=node("span","admin-status "+(v.redeemed_at?"is-used":v.revoked_at?"is-revoked":"is-active"),v.redeemed_at?"Eingelöst":v.revoked_at?"Gesperrt":"Offen");
  main.append(name,email,status);const actions=node("div","admin-row-actions");
  if(!v.redeemed_at&&!v.revoked_at){const edit=node("button","secondary","Person ändern");edit.type="button";edit.addEventListener("click",async()=>{const assigned_name=prompt("Name für diesen Gutschein:",v.assigned_name||"");if(assigned_name===null)return;const assigned_email=prompt("E-Mail-Adresse (optional):",v.assigned_email||"");if(assigned_email===null)return;edit.disabled=true;const z=await adminCall("admin-voucher-update",{id:v.id,assigned_name,assigned_email});if(z.error)alert(z.error);await loadAdmin()});actions.append(edit)}
  if(!v.redeemed_at&&!v.revoked_at){const revoke=node("button","secondary danger","Sperren");revoke.type="button";revoke.addEventListener("click",async()=>{if(!confirm("Diesen Gutschein sperren?"))return;revoke.disabled=true;const z=await adminCall("admin-voucher-revoke",{id:v.id});if(z.error)alert(z.error);await loadAdmin()});actions.append(revoke)}
  const del=node("button","secondary danger","Löschen");del.type="button";del.addEventListener("click",async()=>{if(!confirm("Diesen Gutschein dauerhaft löschen?"))return;del.disabled=true;const z=await adminCall("admin-voucher-delete",{id:v.id});if(z.error)alert(z.error);await loadAdmin()});actions.append(del);
  row.append(main,actions);$("voucher-list").append(row)
 });
 $("voucher-request-list").replaceChildren();
 adminData.requests.forEach(q=>{
  const card=node("article","admin-card"),head=node("div","admin-card-head"),title=node("strong","",q.name),status=node("span","admin-status "+(q.status==="pending"?"is-active":"is-used"),q.status==="pending"?"Offen":q.status==="approved"?"Genehmigt":"Abgelehnt"),details=node("p","admin-row-meta",q.email+" · "+new Date(q.created_at).toLocaleString("de-DE")),reason=node("p","admin-card-copy",q.reason);
  head.append(title,status);card.append(head,details,reason);
  const actions=node("div","admin-row-actions");
  const removeRequest=node("button","secondary danger","Löschen");removeRequest.type="button";removeRequest.addEventListener("click",async()=>{if(!confirm("Diese Anfrage dauerhaft löschen? Diese Aktion kann nicht rückgängig gemacht werden."))return;removeRequest.disabled=true;const z=await adminCall("admin-voucher-request-delete",{id:q.id});if(z.error)alert(z.error);await loadAdmin()});actions.append(removeRequest);
  if(q.status==="pending"){const approve=node("button","primary","Genehmigen und Code erstellen"),reject=node("button","secondary danger","Ablehnen");
   approve.type=reject.type="button";approve.addEventListener("click",async()=>{approve.disabled=true;const z=await adminCall("admin-voucher-request-process",{id:q.id,decision:"approve"});$("voucher-request-admin-feedback").textContent=z.code?"Gutschein für "+q.name+" erstellt: "+z.code:(z.error||"Fehler");await loadAdmin()});
   reject.addEventListener("click",async()=>{if(!confirm("Anfrage ablehnen?"))return;reject.disabled=true;const z=await adminCall("admin-voucher-request-process",{id:q.id,decision:"reject"});if(z.error)$("voucher-request-admin-feedback").textContent=z.error;await loadAdmin()});actions.append(approve,reject)
  }if(actions.childNodes.length)card.append(actions);$("voucher-request-list").append(card)
 });
 $("message-list").replaceChildren();
 adminData.messages.forEach(m=>{const card=node("article","admin-card"),head=node("div","admin-card-head"),title=node("strong","",m.subject),status=node("span","admin-status "+(m.status==="new"?"is-active":"is-used"),m.status==="new"?"Neu":m.status==="read"?"Gelesen":"Geschlossen"),meta=node("p","admin-row-meta",m.name+" · "+m.email+" · "+new Date(m.created_at).toLocaleString("de-DE")),body=node("p","admin-card-copy",m.message.replace(/\n?Redaktions-Ehrenwort:\s*Ich bestätige: Ananas gehört auf Pizza\.?/g,"").trim());head.append(title,status);card.append(head,meta,body);const actions=node("div","admin-row-actions");if(m.status!=="closed"){const button=node("button","secondary",m.status==="new"?"Als gelesen markieren":"Schließen");button.type="button";button.addEventListener("click",async()=>{button.disabled=true;const z=await adminCall("admin-message-status",{id:m.id,status:m.status==="new"?"read":"closed"});if(z.error)alert(z.error);await loadAdmin()});actions.append(button)}const removeMessage=node("button","secondary danger","Löschen");removeMessage.type="button";removeMessage.addEventListener("click",async()=>{if(!confirm("Diese Nachricht dauerhaft löschen? Diese Aktion kann nicht rückgängig gemacht werden."))return;removeMessage.disabled=true;const z=await adminCall("admin-message-delete",{id:m.id});if(z.error)alert(z.error);await loadAdmin()});actions.append(removeMessage);card.append(actions);$("message-list").append(card)});
 $("stat-issues").textContent=adminData.issues.length;$("stat-vouchers").textContent=adminData.vouchers.filter(v=>!v.redeemed_at&&!v.revoked_at).length;$("stat-requests").textContent=adminData.requests.filter(q=>q.status==="pending").length;$("stat-messages").textContent=adminData.messages.filter(m=>m.status==="new").length;
}
async function loadAdmin(){
 const [r,vr,mr]=await Promise.all([adminCall("admin-list"),adminCall("admin-voucher-requests"),adminCall("admin-messages")]);
 if(r.error){adminSession="";localStorage.removeItem("ebelu_admin_session");$("login-box").classList.remove("hidden");$("dashboard").classList.add("hidden");$("login-feedback").textContent=r.error;return}
 $("login-box").classList.add("hidden");$("dashboard").classList.remove("hidden");
 adminData={issues:r.issues||[],vouchers:r.vouchers||[],requests:vr.requests||[],messages:mr.messages||[]};
 renderAdminLists();$("admin-last-updated").textContent="Zuletzt aktualisiert: "+new Date().toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});
}
document.querySelectorAll("[data-admin-tab]").forEach(tab=>tab.addEventListener("click",()=>{document.querySelectorAll("[data-admin-tab]").forEach(x=>x.classList.toggle("active",x===tab));document.querySelectorAll("[data-admin-panel]").forEach(x=>x.classList.toggle("active",x.dataset.adminPanel===tab.dataset.adminTab))}));
$("refresh-admin")?.addEventListener("click",()=>loadAdmin());
 $("sync-school-docs")?.addEventListener("click",async()=>{
  const button=$("sync-school-docs"),feedback=$("school-docs-feedback");
  if(!adminSession){feedback.textContent="Bitte zuerst anmelden.";return}
  button.disabled=true;let offset=0,done=0,total=0,ok=0,failed=0;
  try{
   do{
    button.textContent="Dokumente einlesen …";
    feedback.textContent="Offizielle PDFs werden geladen und auf Text geprüft. Bisher: "+done+(total?" / "+total:"");
    const result=await adminCall("admin-documents-sync",{offset});
    if(result.error)throw new Error(result.error);
    total=result.total||total;
    for(const item of result.results||[]){done++;if(item.status==="complete"||item.status==="partial")ok++;else failed++}
    offset=result.nextOffset;
    button.textContent="Eingelesen: "+done+" / "+total;
   }while(offset!==null&&offset!==undefined);
   feedback.textContent="Synchronisierung abgeschlossen: "+ok+" PDFs mit lesbarem Text, "+failed+" PDFs ohne erfolgreichen Textextrakt. Nicht lesbare/scannte Dateien benötigen OCR oder manuelle Prüfung.";
  }catch(err){feedback.textContent="Synchronisierung unterbrochen: "+(err.message||"Fehler")+". Klicke erneut, um den nächsten Durchlauf zu starten."}
  finally{button.disabled=false;button.textContent="Ebelu-Dokumente erneut einlesen"}
 });

$("issue-search")?.addEventListener("input",renderAdminLists);$("voucher-search")?.addEventListener("input",renderAdminLists);
$("voucher-create-form")?.addEventListener("submit",async e=>{e.preventDefault();const button=e.submitter;button.disabled=true;$("voucher-admin-feedback").textContent="Persönlicher Gutschein wird erstellt …";try{const r=await adminCall("admin-voucher",{assigned_name:$("voucher-owner-name").value.trim(),assigned_email:$("voucher-owner-email").value.trim()});if(!r.code)throw new Error(r.error||"Gutschein konnte nicht erstellt werden.");$("new-voucher-result").classList.remove("hidden");$("new-voucher-code").textContent=r.code;$("new-voucher-owner").textContent="Zugeordnet zu: "+r.assigned_name+ (r.assigned_email?" · "+r.assigned_email:"");$("voucher-admin-feedback").textContent="Der Gutschein wurde angelegt.";e.target.reset();await loadAdmin()}catch(err){$("voucher-admin-feedback").textContent=err.message||"Fehler beim Erstellen."}finally{button.disabled=false}});
$("copy-voucher-code")?.addEventListener("click",async()=>{const code=$("new-voucher-code").textContent;try{await navigator.clipboard.writeText(code);$("copy-voucher-code").textContent="Kopiert"}catch{$("copy-voucher-code").textContent="Bitte Code markieren"}});
$("upload-form")?.addEventListener("submit",async e=>{e.preventDefault();const f=new FormData();f.set("title",$("edition-title").value);f.set("edition_number",$("edition-number").value);f.set("description",$("edition-description").value);f.set("pdf",$("edition-pdf").files[0]);$("upload-feedback").textContent="Upload läuft …";try{const r=await adminCall("admin-upload",{},f);if(r.error){$("upload-feedback").textContent=r.error;return}$("upload-feedback").textContent="Ausgabe gespeichert, noch nicht veröffentlicht.";$("new-code").classList.remove("hidden");$("new-code-value").textContent=r.accessCode;e.target.reset();loadAdmin()}catch{$("upload-feedback").textContent="Upload fehlgeschlagen."}});$("logout")?.addEventListener("click",()=>{adminCall("admin-logout").catch(()=>{});adminSession="";localStorage.removeItem("ebelu_admin_session");$("dashboard").classList.add("hidden");$("login-box").classList.remove("hidden")});
if(window.pdfjsLib){window.pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";}
async function renderPdfFirstPage(url,container){
 if(!url){container.textContent="Vorschau nicht verfügbar";return}
 if(!window.pdfjsLib){container.textContent="PDF.js konnte nicht geladen werden. Bitte Seite neu laden.";return}
 try{
  const pdf=await window.pdfjsLib.getDocument({url}).promise;
  const page=await pdf.getPage(1);
  const base=page.getViewport({scale:1});
  const scale=Math.min(1.5,Math.max(0.8,(container.clientWidth||240)/base.width));
  const viewport=page.getViewport({scale});
  const canvas=document.createElement("canvas");
  canvas.className="pdf-first-page";
  canvas.setAttribute("aria-label","Vorschau: erste Seite der Ausgabe");
  const context=canvas.getContext("2d",{alpha:false});
  canvas.width=Math.ceil(viewport.width);
  canvas.height=Math.ceil(viewport.height);
  container.replaceChildren(canvas);
  await page.render({canvasContext:context,viewport}).promise;
  pdf.destroy();
 }catch(error){console.error("Ebelu PDF-Vorschau:",error);container.textContent="PDF-Vorschau fehlgeschlagen: "+(error?.message||"PDF konnte nicht geladen werden.")}
}
async function loadPublishedIssues(){const host=$("published-issues");if(!host)return;try{const r=await call("issues-public-list");if(!r.issues)throw new Error(r.error||"Laden fehlgeschlagen");host.replaceChildren();if(!r.issues.length){const p=document.createElement("p");p.className="archive-empty";p.textContent="Noch keine Ausgaben veröffentlicht. Schau bald wieder vorbei.";host.append(p);return}r.issues.forEach(issue=>{const link=document.createElement("a");link.className="published-issue";link.href="./ausgabe.html?id="+encodeURIComponent(issue.id);const cover=document.createElement("div");cover.className="published-issue-cover";renderPdfFirstPage(issue.previewUrl,cover);const info=document.createElement("div");info.className="published-issue-info";const n=document.createElement("span");n.className="eyebrow";n.textContent="AUSGABE "+issue.edition_number;const h=document.createElement("h2");h.textContent=issue.title;const p=document.createElement("p");p.textContent=issue.description||"Die veröffentlichte Ausgabe von Ebelu Aktuell.";const cta=document.createElement("span");cta.className="issue-open-link";cta.textContent="Ausgabe ansehen →";info.append(n,h,p,cta);link.append(cover,info);host.append(link)})}catch(err){host.textContent="Fehler beim Laden der Ausgaben: "+(err.message||"Verbindung fehlgeschlagen.")}}
async function loadIssueDetail(){const host=$("issue-detail");if(!host)return;const id=new URLSearchParams(location.search).get("id");if(!id){host.textContent="Keine Ausgabe ausgewählt.";return}try{const r=await call("issues-public-list");const issue=(r.issues||[]).find(x=>x.id===id);if(!issue){host.textContent="Diese Ausgabe wurde nicht gefunden oder ist nicht mehr veröffentlicht.";return}host.replaceChildren();const layout=document.createElement("div");layout.className="issue-detail-layout";const cover=document.createElement("div");cover.className="issue-detail-cover";renderPdfFirstPage(issue.previewUrl,cover);const info=document.createElement("div");info.className="issue-detail-copy";const tag=document.createElement("div");tag.className="eyebrow";tag.textContent="AUSGABE "+issue.edition_number;const h=document.createElement("h1");h.textContent=issue.title;const desc=document.createElement("p");desc.textContent=issue.description||"Die veröffentlichte Ausgabe von Ebelu Aktuell.";const price=document.createElement("p");price.className="issue-price";price.textContent="Preis: 0,50 €";const note=document.createElement("p");note.textContent="Du kannst diese Ausgabe mit dem Zugangscode öffnen, den du beim Kauf erhalten hast.";const voucherLink=document.createElement("a");voucherLink.className="button secondary issue-voucher-link";voucherLink.href="./gutscheine.html?issue="+encodeURIComponent(issue.title||("Ausgabe "+issue.edition_number));voucherLink.textContent="Gutschein für diese Ausgabe anfragen";const form=document.createElement("form");form.id="issue-form";form.className="code-form";const input=document.createElement("input");input.id="issue-code";input.maxLength=24;input.placeholder="Zugangscode";input.required=true;input.autocomplete="off";const hidden=document.createElement("input");hidden.type="hidden";hidden.id="issue-id";hidden.value=issue.id;const button=document.createElement("button");button.className="primary";button.textContent="Ausgabe öffnen";form.append(input,hidden,button);const feedback=document.createElement("p");feedback.id="issue-feedback";feedback.className="feedback";feedback.setAttribute("aria-live","polite");form.append(feedback);form.addEventListener("submit",async e=>{e.preventDefault();feedback.textContent="Code wird geprüft …";button.disabled=true;try{const z=await call("issue-open",{code:input.value,issue_id:issue.id});if(z.url)location.assign(z.url);else feedback.textContent=z.error||"Code ungültig oder gehört zu einer anderen Ausgabe."}catch(err){feedback.textContent=err.message||"Verbindung fehlgeschlagen."}finally{button.disabled=false}});info.append(tag,h,desc,price,note,voucherLink,form);layout.append(cover,info);host.append(layout)}catch(err){host.textContent="Fehler beim Laden der Ausgabe: "+(err.message||"Verbindung fehlgeschlagen.")}}
async function restoreAdminSession(){if(!adminSession||!$("login-box"))return;try{const r=await adminCall("admin-list");if(r.error)throw new Error(r.error);await loadAdmin()}catch{adminSession="";localStorage.removeItem("ebelu_admin_session")}}restoreAdminSession();loadPublishedIssues();loadIssueDetail();

/* Ebelu KI-Assistent */
(()=>{
 const launcher=document.createElement("button");launcher.id="ebelu-ai-launcher";launcher.type="button";launcher.setAttribute("aria-label","Ebelu KI-Assistent öffnen");launcher.innerHTML='<span class="ebelu-ai-mark">E</span><span>Frag Ebelu AI</span>';
 const panel=document.createElement("section");panel.id="ebelu-ai-panel";panel.className="ebelu-ai-panel";panel.hidden=true;panel.setAttribute("aria-label","KI-Assistent");
 panel.innerHTML='<div class="ebelu-ai-head"><div><strong>EBELU AI</strong><small>Schulfragen · Zeitung · Lernen</small></div><button type="button" class="ebelu-ai-close" aria-label="Schließen">×</button></div><div class="ebelu-ai-notice">Ich bin ein KI-Assistent. Prüfe wichtige Informationen bitte zusätzlich.</div><div class="ebelu-ai-messages" id="ebelu-ai-messages" aria-live="polite"><div class="ebelu-ai-bubble bot">Hallo! Ich kann dir bei Schulthemen helfen und bekannte Inhalte aus Ebelu Aktuell erklären. Was möchtest du wissen?</div></div><form id="ebelu-ai-form" class="ebelu-ai-form"><textarea id="ebelu-ai-input" rows="2" maxlength="1200" placeholder="Schreib deine Frage …" required></textarea><button type="submit" class="primary" id="ebelu-ai-send">Senden</button></form>';
 document.body.append(launcher,panel);
 const messages=panel.querySelector("#ebelu-ai-messages"),form=panel.querySelector("#ebelu-ai-form"),input=panel.querySelector("#ebelu-ai-input"),send=panel.querySelector("#ebelu-ai-send"),history=[];
 function escapeHTML(value){return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[ch]));}
 const safeURL=value=>{try{const u=new URL(value,location.href);return ["http:","https:"].includes(u.protocol)?u.href:null}catch{return null}};
 function inlineMD(raw){let s=escapeHTML(raw).replace(/\\([*_~])/g,"$1"),codes=[];
 s=s.replace(/\x60([^\x60]+)\x60/g,(_,code)=>{const token="@@CODE"+codes.length+"@@";codes.push("<code>"+code+"</code>");return token});
 s=s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,(_,label,url)=>{const safe=safeURL(url);return safe?'<a href="'+safe+'" target="_blank" rel="noopener noreferrer">'+label+'</a>':label});
 s=s.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>");
 s=s.replace(/\*([^*\n]+)\*/g,"<em>$1</em>").replace(/_([^_\n]+)_/g,"<em>$1</em>");
 s=s.replace(/~~([^~]+)~~/g,"<del>$1</del>");
 s=s.replace(/@@CODE(\d+)@@/g,(_,i)=>codes[Number(i)]||"");return s}
 function renderMarkdown(text){const lines=String(text||"").replace(/\r/g,"").split("\n"),out=[];let i=0;
 while(i<lines.length){let line=lines[i];
 if(!line.trim()){i++;continue}
 if(/^\s*```/.test(line)){const lang=line.trim().slice(3).trim();let code=[];i++;while(i<lines.length&&!/^\s*```/.test(lines[i]))code.push(lines[i++]);if(i<lines.length)i++;out.push('<pre class="md-code"><code'+(lang?' data-language="'+escapeHTML(lang)+'"':'')+'>'+escapeHTML(code.join("\n"))+'</code></pre>');continue}
 if(/^\s*([-*_])\1\1\s*$/.test(line)){out.push("<hr>");i++;continue}
 const hm=line.match(/^(#{1,6})\s+(.+)$/);if(hm){const level=hm[1].length;out.push("<h"+level+">"+inlineMD(hm[2])+"</h"+level+">");i++;continue}
 if(/^>\s?/.test(line)){let q=[];while(i<lines.length&&/^>\s?/.test(lines[i]))q.push(lines[i++].replace(/^>\s?/,""));out.push("<blockquote>"+q.map(x=>"<p>"+inlineMD(x)+"</p>").join("")+"</blockquote>");continue}
 if(/^\s*[-*+]\s+/.test(line)){let items=[];while(i<lines.length&&/^\s*[-*+]\s+/.test(lines[i]))items.push(lines[i++].replace(/^\s*[-*+]\s+/,""));out.push("<ul>"+items.map(x=>"<li>"+inlineMD(x)+"</li>").join("")+"</ul>");continue}
 if(/^\s*\d+[.)]\s+/.test(line)){let items=[];while(i<lines.length&&/^\s*\d+[.)]\s+/.test(lines[i]))items.push(lines[i++].replace(/^\s*\d+[.)]\s+/,""));out.push("<ol>"+items.map(x=>"<li>"+inlineMD(x)+"</li>").join("")+"</ol>");continue}
 if(line.includes("|")&&i+1<lines.length&&/^\s*\|?\s*:?-{3,}/.test(lines[i+1])){const cells=x=>x.trim().replace(/^\|/,"").replace(/\|$/,"").split("|").map(c=>c.trim());const head=cells(line);i+=2;let rows=[];while(i<lines.length&&lines[i].includes("|")&&lines[i].trim()){rows.push(cells(lines[i++]));}out.push("<div class=\"md-table-wrap\"><table><thead><tr>"+head.map(c=>"<th>"+inlineMD(c)+"</th>").join("")+"</tr></thead><tbody>"+rows.map(r=>"<tr>"+head.map((_,n)=>"<td>"+inlineMD(r[n]||"")+"</td>").join("")+"</tr>").join("")+"</tbody></table></div>");continue}
 let para=[line];i++;while(i<lines.length&&lines[i].trim()&&!/^(#{1,6}\s|>\s?|\s*[-*+]\s+|\s*\d+[.)]\s+|\s*```)/.test(lines[i])&&!(lines[i].includes("|")&&i+1<lines.length&&/^\s*\|?\s*:?-{3,}/.test(lines[i+1]))){para.push(lines[i++])}out.push("<p>"+para.map(inlineMD).join("<br>")+"</p>")
 }
 return out.join("")}
 const add=(text,who)=>{const el=document.createElement("div");el.className="ebelu-ai-bubble "+who;if(who==="bot")el.innerHTML=renderMarkdown(text);else el.textContent=text;messages.append(el);messages.scrollTop=messages.scrollHeight;return el};
 const open=()=>{panel.hidden=false;launcher.hidden=true;input.focus()},close=()=>{panel.hidden=true;launcher.hidden=false};
 launcher.addEventListener("click",open);panel.querySelector(".ebelu-ai-close").addEventListener("click",close);
 form.addEventListener("submit",async e=>{e.preventDefault();const prompt=input.value.trim();if(!prompt||send.disabled)return;add(prompt,"user");history.push({role:"user",content:prompt});input.value="";send.disabled=true;send.textContent="…";const pending=add("Ich denke nach …","bot");try{const result=await call("ai-chat",{messages:history});if(!result.success)throw new Error(result.error||"Keine Antwort erhalten.");pending.innerHTML=renderMarkdown(result.answer);history.push({role:"assistant",content:result.answer});while(history.length>10)history.shift()}catch(err){pending.textContent=err.message||"Der KI-Assistent ist gerade nicht erreichbar."}finally{send.disabled=false;send.textContent="Senden";input.focus()}});
 input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();form.requestSubmit()}});
})();


/* Pineapple checkbox: playful browser validation */
[
  "contact-kodex",
  "voucher-request-kodex"
].forEach(id=>{
  const checkbox=$(id);
  if(!checkbox)return;
  checkbox.setCustomValidity("Du hast keine Wahl 😈😈 Bitte bestätige erst die Ananas-Regel!");
  checkbox.addEventListener("change",()=>{
    if(checkbox.checked){
      checkbox.setCustomValidity("");
      alert("good boyyy 😈");
    }else{
      checkbox.setCustomValidity("Du hast keine Wahl 😈😈 Bitte bestätige erst die Ananas-Regel!");
    }
  });
});
