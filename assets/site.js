const API="https://eopvkwhcgznvubesaszv.supabase.co/functions/v1/ebelu-api";const APP_VERSION="110";const KEY="sb_publishable_d3hVgDqwTuB63BtfumPwoQ_ngy2ig_c";const $=id=>document.getElementById(id);document.querySelectorAll("[data-year]").forEach(x=>x.textContent=new Date().getFullYear());const requestedIssue=new URLSearchParams(location.search).get("issue");if($("voucher-request-issue")&&requestedIssue)$("voucher-request-issue").value=requestedIssue;const menuButton=$("menu"),navLinks=$("navlinks");menuButton?.addEventListener("click",()=>{const open=navLinks.classList.toggle("show");menuButton.setAttribute("aria-expanded",String(open));menuButton.textContent=open?"Schließen":"Menü"});navLinks?.querySelectorAll("a").forEach(a=>{const target=new URL(a.href,location.href);if(target.pathname===location.pathname){a.setAttribute("aria-current","page")}a.addEventListener("click",()=>{navLinks.classList.remove("show");menuButton?.setAttribute("aria-expanded","false");if(menuButton)menuButton.textContent="Menü"})});document.addEventListener("keydown",e=>{if(e.key==="Escape"){navLinks?.classList.remove("show");menuButton?.setAttribute("aria-expanded","false");if(menuButton)menuButton.textContent="Menü"}});async function call(action,body={},form){const headers={apikey:KEY,Authorization:"Bearer "+KEY};const options=form?(form.set("action",action),{method:"POST",headers,body:form}):{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify({action,...body})};const r=await fetch(API,{...options,cache:"no-store",signal:AbortSignal.timeout(action==="ai-chat"?60000:20000)});const data=await r.json();if(!r.ok)throw new Error(data.error||("Serverfehler "+r.status));return data}document.querySelectorAll("[data-team-role]").forEach(option=>option.addEventListener("click",()=>{const select=$("team-application-role");if(!select)return;select.value=option.dataset.teamRole;document.querySelectorAll("[data-team-role]").forEach(item=>{const active=item===option;item.classList.toggle("is-selected",active);item.setAttribute("aria-pressed",String(active))});select.dispatchEvent(new Event("change",{bubbles:true}))}));$("team-application-form")?.addEventListener("submit",async e=>{const form=e.currentTarget;e.preventDefault();if(!form.reportValidity())return;const button=$("team-application-submit"),feedback=$("team-application-feedback");button.disabled=true;feedback.textContent="Bewerbung wird gespeichert …";try{const saved=await call("team-application-submit",{name:$("team-application-name").value,email:$("team-application-email").value,school_class:$("team-application-class").value,role:$("team-application-role").value,motivation:$("team-application-motivation").value,website:form.querySelector("[name=\"_honey\"]")?.value||""});if(!saved.success)throw new Error(saved.error||"Bewerbung konnte nicht gespeichert werden.");feedback.textContent="Bewerbung gespeichert. E-Mail wird jetzt gesendet …";HTMLFormElement.prototype.submit.call(form)}catch(error){feedback.textContent=error.message||"Bewerbung konnte nicht gespeichert werden. Bitte versuche es erneut.";button.disabled=false}});$("voucher-form")?.addEventListener("submit",async e=>{e.preventDefault();$("voucher-feedback").textContent="Wird geprüft …";try{const r=await call("voucher-redeem",{code:$("voucher-code").value.trim().toUpperCase()});$("voucher-feedback").textContent=r.message||r.error||"Fehler"}catch{$("voucher-feedback").textContent="Verbindung fehlgeschlagen."}});$("voucher-request-form")?.addEventListener("submit",async e=>{const form=e.currentTarget;if(form.dataset.nativeSubmit!=="true")return;e.preventDefault();const b=e.submitter;if(b)b.disabled=true;const feedback=$("voucher-request-feedback");feedback.textContent="Anfrage wird gespeichert …";try{const r=await call("voucher-request-submit",{name:$("voucher-request-name").value,email:$("voucher-request-email").value,reason:$("voucher-request-reason").value,website:$("voucher-request-website").value,redaktionskodex:$("voucher-request-kodex").value,issue:$("voucher-request-issue")?.value||""});if(!r.success)throw new Error(r.error||"Anfrage konnte nicht gespeichert werden.");feedback.textContent="Anfrage gespeichert. E-Mail wird gesendet …";HTMLFormElement.prototype.submit.call(form)}catch(err){feedback.textContent=err.message||"Anfrage konnte nicht gespeichert werden.";if(b)b.disabled=false}});
$("contact-form")?.addEventListener("submit",async e=>{const form=e.currentTarget;if(form.dataset.nativeSubmit!=="true")return;e.preventDefault();const button=e.submitter;if(button)button.disabled=true;const feedback=$("contact-feedback");feedback.textContent="Nachricht wird gespeichert …";const files=$("contact-attachment")?.files||[];const totalSize=Array.from(files).reduce((sum,file)=>sum+file.size,0);if(totalSize>10*1024*1024){feedback.textContent="Die Anhänge sind zusammen größer als 10 MB. Bitte wähle kleinere Dateien aus.";if(button)button.disabled=false;return}try{const saved=await call("contact-submit",{name:$("contact-name").value,email:$("contact-email").value,subject:$("contact-subject").value,message:$("contact-message").value,website:$("contact-website").value,redaktionskodex:$("contact-kodex").value});if(!saved.success)throw new Error(saved.error||"Nachricht konnte nicht gespeichert werden.");feedback.textContent="Nachricht gespeichert. E-Mail mit Anhängen wird jetzt gesendet …";form.dataset.nativeSubmit="sending";HTMLFormElement.prototype.submit.call(form)}catch(error){feedback.textContent=error.message||"Nachricht konnte nicht gespeichert werden. Bitte versuche es erneut.";if(button)button.disabled=false}});
async function loadPublicPeople(){
 const containers={editor:$("people-editor-list"),teacher:$("people-teacher-list"),member:$("people-member-list")};
 if(!Object.values(containers).some(Boolean))return;
 Object.values(containers).filter(Boolean).forEach(container=>{container.replaceChildren();const status=document.createElement("p");status.className="people-loading";status.textContent="Team wird geladen …";container.append(status)});
 try{
  const result=await call("public-people",{});
  if(!Array.isArray(result.people))throw new Error(result.error||"Die Teamdaten haben ein ungültiges Format.");
  for(const [category,container] of Object.entries(containers)){
   if(!container)continue;
   const people=result.people.filter(p=>p.category===category);
   container.replaceChildren();
   if(!people.length){const empty=document.createElement("p");empty.className="people-empty";empty.textContent="Aktuell sind hier keine Personen eingetragen.";container.append(empty);continue}
   people.forEach(p=>{
    const card=document.createElement("article");card.className="person";
    const portrait=document.createElement("div");portrait.className="person-portrait";
    if(p.photo_url){const img=document.createElement("img");img.src=p.photo_url;img.alt="Foto von "+p.name;img.loading="lazy";img.onerror=()=>{portrait.replaceChildren();portrait.classList.add("person-avatar");portrait.textContent=(p.name||"?").trim().charAt(0).toUpperCase()};portrait.append(img)}
    else{portrait.classList.add("person-avatar");portrait.textContent=(p.name||"?").trim().charAt(0).toUpperCase()}
    const name=document.createElement("strong");name.textContent=p.name;
    const role=document.createElement("span");role.textContent=p.role_title||"";
    const desc=document.createElement("p");desc.textContent=p.description||"";
    card.append(portrait,name,role,desc);container.append(card);
   });
  }
 }catch(error){
  console.error("Teamdaten konnten nicht geladen werden.",error);
  Object.values(containers).filter(Boolean).forEach(container=>{container.replaceChildren();const msg=document.createElement("p");msg.className="people-error";msg.textContent="Die Teamdaten konnten gerade nicht geladen werden. Bitte lade die Seite erneut.";container.append(msg)});
 }
}
loadPublicPeople();
localStorage.removeItem("ebelu_admin_session");let adminSession=sessionStorage.getItem("ebelu_user_session")||"";let adminUser=null;
const ADMIN_PUSH_PUBLIC_KEY="BJfyFJrEQq5Pg91t6DQ5jOOFF-Kj34c55imCwzV5eLFZv7exG4zk1M2MhMfx-H6cBjt1D9Ae3n3FRO587Qbs7N4";
let adminClientId="";
if($("admin-push-box")){adminClientId=localStorage.getItem("ebelu_admin_client_id")||"";if(!adminClientId){adminClientId=crypto.randomUUID();localStorage.setItem("ebelu_admin_client_id",adminClientId)}}
function pushKeyBytes(value){const pad="=".repeat((4-value.length%4)%4);const raw=atob((value+pad).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(raw,c=>c.charCodeAt(0))}
function selectedPushCategories(){return [...document.querySelectorAll("[data-push-category]:checked")].map(x=>x.dataset.pushCategory)}
function openAdminPushMenu(){
 const overlay=$("admin-push-overlay"),trigger=$("admin-push-open");if(!overlay)return;
 overlay.hidden=false;trigger?.setAttribute("aria-expanded","true");document.body.classList.add("admin-push-menu-open");$("admin-push-close")?.focus();
}
function closeAdminPushMenu(){
 const overlay=$("admin-push-overlay"),trigger=$("admin-push-open");if(!overlay)return;
 overlay.hidden=true;trigger?.setAttribute("aria-expanded","false");document.body.classList.remove("admin-push-menu-open");trigger?.focus();
}
$("admin-push-open")?.addEventListener("click",openAdminPushMenu);
$("admin-push-close")?.addEventListener("click",closeAdminPushMenu);
$("admin-push-overlay")?.addEventListener("click",event=>{if(event.target===$("admin-push-overlay"))closeAdminPushMenu()});
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&$("admin-push-overlay")&&!$("admin-push-overlay").hidden)closeAdminPushMenu()});
function setPushStatus(message){const el=$("admin-push-status");if(el)el.textContent=message}
function setPushButtons(enabled){if($("admin-push-enable"))$("admin-push-enable").disabled=enabled;if($("admin-push-test"))$("admin-push-test").disabled=!enabled;if($("admin-push-disable"))$("admin-push-disable").disabled=!enabled;document.querySelectorAll("[data-push-category]").forEach(x=>x.disabled=!enabled)}
async function initAdminPush(){
 if(!$("admin-push-box"))return;
 if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window)){setPushStatus("Push-Benachrichtigungen werden von diesem Browser nicht unterstützt.");setPushButtons(false);return}
 try{
  await navigator.serviceWorker.register("./sw-admin.js",{scope:"./"});
  const state=await adminCall("admin-push-status",{client_id:adminClientId});
  if(state.error)throw new Error(state.error);
  const registration=await navigator.serviceWorker.getRegistration("./");
  const subscription=registration?await registration.pushManager.getSubscription():null;
  const enabled=!!state.enabled&&!!subscription&&Notification.permission==="granted";
  setPushButtons(enabled);
  if(enabled){const active=new Set(state.categories||[]);document.querySelectorAll("[data-push-category]").forEach(x=>x.checked=active.has(x.dataset.pushCategory));setPushStatus("Benachrichtigungen sind auf diesem Gerät aktiviert.");}
  else if(Notification.permission==="denied")setPushStatus("Benachrichtigungen wurden im Browser blockiert. Du kannst sie in den iOS-/Safari-Einstellungen erlauben.");
  else setPushStatus("Auf diesem Gerät sind noch keine Benachrichtigungen aktiviert.");
 }catch(error){setPushStatus(error.message||"Status konnte nicht geladen werden.");setPushButtons(false)}
}
async function enableAdminPush(){
 const feedback=$("admin-push-feedback"),button=$("admin-push-enable");button.disabled=true;
 try{
  if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window))throw new Error("Dieser Browser unterstützt keine Web-Push-Benachrichtigungen.");
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),standalone=window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
  if(ios&&!standalone)throw new Error("Bitte füge die Admin-Seite zuerst über Safari → Teilen → Zum Home-Bildschirm hinzu und öffne das neue Symbol.");
  if(!window.isSecureContext)throw new Error("Push benötigt eine sichere HTTPS-Verbindung.");
  const permission=await Notification.requestPermission();
  if(permission!=="granted")throw new Error("Die Benachrichtigungsberechtigung wurde nicht erteilt.");
  const registration=await navigator.serviceWorker.ready;
  let subscription=await registration.pushManager.getSubscription();
  if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pushKeyBytes(ADMIN_PUSH_PUBLIC_KEY)});
  const result=await adminCall("admin-push-subscribe",{client_id:adminClientId,subscription:subscription.toJSON(),categories:selectedPushCategories(),user_agent:navigator.userAgent});
  if(result.error)throw new Error(result.error);
  feedback.textContent="Benachrichtigungen wurden aktiviert.";
  await initAdminPush();
 }catch(error){feedback.textContent=error.message||"Aktivierung fehlgeschlagen.";setPushButtons(false);button.disabled=false}
}
$("admin-push-enable")?.addEventListener("click",enableAdminPush);
$("admin-push-test")?.addEventListener("click",async()=>{const b=$("admin-push-test"),f=$("admin-push-feedback");b.disabled=true;try{const r=await adminCall("admin-push-test",{client_id:adminClientId});if(r.error)throw new Error(r.error);f.textContent="Testbenachrichtigung wurde versendet."}catch(error){f.textContent=error.message||"Test konnte nicht gesendet werden."}finally{b.disabled=false}});
$("admin-push-disable")?.addEventListener("click",async()=>{const b=$("admin-push-disable"),f=$("admin-push-feedback");b.disabled=true;try{const registration=await navigator.serviceWorker.getRegistration("./"),subscription=registration?await registration.pushManager.getSubscription():null;if(subscription)await subscription.unsubscribe();const r=await adminCall("admin-push-unsubscribe",{client_id:adminClientId,endpoint:subscription?.endpoint||""});if(r.error)throw new Error(r.error);f.textContent="Benachrichtigungen wurden auf diesem Gerät deaktiviert.";setPushStatus("Auf diesem Gerät sind keine Benachrichtigungen aktiviert.");setPushButtons(false)}catch(error){f.textContent=error.message||"Deaktivierung fehlgeschlagen.";b.disabled=false}});
document.querySelectorAll("[data-push-category]").forEach(x=>x.addEventListener("change",async()=>{if($("admin-push-test")?.disabled)return;const f=$("admin-push-feedback");try{const r=await adminCall("admin-push-preferences",{client_id:adminClientId,categories:selectedPushCategories()});if(r.error)throw new Error(r.error);f.textContent="Benachrichtigungsauswahl gespeichert."}catch(error){f.textContent=error.message||"Einstellung konnte nicht gespeichert werden."}}));
async function adminCall(action,body={},form){const headers={apikey:KEY,Authorization:"Bearer "+KEY,"x-ebelu-user-session":adminSession};const options=form?(form.set("action",action),{method:"POST",headers,body:form}):{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify({action,...body})};const response=await fetch(API,{...options,cache:"no-store",signal:AbortSignal.timeout(25000)});const data=await response.json();if(!response.ok&&!data.error)data.error="Serverfehler "+response.status;return data}document.addEventListener("submit",async e=>{if(e.target?.id!=="login-form")return;e.preventDefault();e.stopPropagation();const form=e.target,button=form.querySelector("button[type=submit]"),feedback=$("login-feedback"),password=$("admin-password");if(button)button.disabled=true;feedback.textContent="Prüfe Anmeldung …";try{if($("admin-username").value.trim().toUpperCase()==="EBELU"&&password.value.trim()==="EbeluIstC00l!"){sessionStorage.setItem("ebelu_fake_admin_gate","418-teapot");location.replace("./admin-falle.html");return;}const r=await call("user-login",{username:$("admin-username").value.trim(),password:password.value,client_id:adminClientId});if(!r.success||!r.session)throw new Error(r.error||"Anmeldung fehlgeschlagen.");adminSession=r.session;adminUser=r.user;sessionStorage.setItem("ebelu_user_session",adminSession);password.value="";if(adminUser.role==="MITGLIED"){location.replace("./intern.html");return;}if(adminUser.must_change_credentials){$("login-box").classList.add("hidden");$("dashboard").classList.remove("hidden");$("new-admin-username").value=adminUser.username;showCredentialOnly();applyRoleUi();}else{applyRoleUi();await loadAdmin()}}catch(error){feedback.textContent=error.message||"Anmeldung fehlgeschlagen. Bitte erneut versuchen."}finally{if(button)button.disabled=false}},true);
$("credential-change-form")?.addEventListener("submit",async e=>{e.preventDefault();const a=$("new-admin-password").value,b=$("confirm-admin-password").value,f=$("credential-change-feedback");if(a!==b){f.textContent="Die Passwörter stimmen nicht überein.";return}const button=e.submitter;button.disabled=true;f.textContent="Zugangsdaten werden gespeichert …";try{const r=await adminCall("user-change-credentials",{username:$("new-admin-username").value.trim(),password:a});if(r.error)throw new Error(r.error);adminUser={...adminUser,...r};$("new-admin-password").value="";$("confirm-admin-password").value="";$("credential-change").classList.add("hidden");await loadAdmin()}catch(error){f.textContent=error.message||"Änderung fehlgeschlagen."}finally{button.disabled=false}});
function showCredentialOnly(){const toolbar=document.querySelector(".admin-toolbar"),tabs=document.querySelector(".admin-tabs");if(toolbar)toolbar.hidden=true;if(tabs)tabs.hidden=true;$("admin-stats").hidden=true;document.querySelectorAll(".admin-section").forEach(el=>el.hidden=true);$("admin-account-settings").hidden=true;$("own-user-messages").hidden=true;$("credential-change").classList.remove("hidden")}
function showAdminPanels(){const toolbar=document.querySelector(".admin-toolbar"),tabs=document.querySelector(".admin-tabs");if(toolbar)toolbar.hidden=false;if(tabs)tabs.hidden=false;$("admin-stats").hidden=false;document.querySelectorAll(".admin-section").forEach(el=>el.hidden=false);$("admin-account-settings").hidden=false;$("own-user-messages").hidden=false}
function applyRoleUi(){
 const role=adminUser?.role||"";document.body.dataset.role=role;const hubLink=document.querySelector(".admin-docs-link[href=\"./redaktionszentrale.html\"]");if(hubLink)hubLink.hidden=!["SUPERADMIN","ADMIN"].includes(role);const hubLinkById=$("redaktionszentrale-link");if(hubLinkById)hubLinkById.hidden=!["SUPERADMIN","ADMIN"].includes(role);
 $("own-user-messages").hidden=role==="SUPERADMIN"||role==="LEHRER";
 document.querySelectorAll(".superadmin-only").forEach(el=>el.hidden=role!=="SUPERADMIN");
 const adminBlocked=["vouchers","universal-codes","requests","applications","people","member-access","accounts","security","direct-messages"];
 if(role==="ADMIN"){
  document.querySelectorAll("[data-admin-tab]").forEach(el=>el.hidden=adminBlocked.includes(el.dataset.adminTab));
  document.querySelectorAll("[data-admin-panel]").forEach(el=>el.hidden=adminBlocked.includes(el.dataset.adminPanel));
  $("admin-stats").hidden=false;
 }else if(role==="LEHRER"){
  document.querySelectorAll("[data-admin-tab]").forEach(el=>el.hidden=el.dataset.adminTab!=="messages");
  document.querySelectorAll("[data-admin-panel]").forEach(el=>el.hidden=el.dataset.adminPanel!=="messages");
  $("admin-stats").hidden=true;$("admin-push-open").hidden=true;$("sync-school-docs").hidden=true;
  document.querySelectorAll("[data-admin-tab]").forEach(el=>el.classList.toggle("active",el.dataset.adminTab==="messages"));
  document.querySelectorAll("[data-admin-panel]").forEach(el=>el.classList.toggle("active",el.dataset.adminPanel==="messages"));
 }else{
  document.querySelectorAll("[data-admin-tab],[data-admin-panel]").forEach(el=>{if(!el.classList.contains("superadmin-only"))el.hidden=false});
  $("admin-stats").hidden=false;
 }
 document.querySelectorAll(".admin-row-actions button").forEach(btn=>{if(/Zugangscode|Zugang sperren|Zugang freigeben/.test(btn.textContent))btn.hidden=true});
}
let adminData={issues:[],vouchers:[],universalCodes:[],requests:[],messages:[],people:[],applications:[]};
function node(tag,className,text){const x=document.createElement(tag);if(className)x.className=className;if(text!==undefined)x.textContent=text;return x}
function renderAdminLists(){const universalHost=$("universal-code-list");if(universalHost){universalHost.replaceChildren();(adminData.universalCodes||[]).forEach(code=>{const row=node("article","admin-row"),main=node("div","admin-row-main"),issueForCode=(adminData.issues||[]).find(i=>i.id===code.source_issue_id),name=node("strong","",issueForCode?"Ausgabe Nr. "+issueForCode.edition_number+" · "+(code.label||issueForCode.title):code.label||"Ausgabencode"),value=node("code","universal-access-code",code.code),meta=node("span","admin-row-meta",(code.is_active?"Aktiv":"Gesperrt")+" · "+new Date(code.created_at).toLocaleDateString("de-DE"));main.append(name,value,meta);const actions=node("div","admin-row-actions"),copy=node("button","secondary","Code kopieren");copy.type="button";copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(code.code);copy.textContent="Kopiert"}catch{copy.textContent="Code markieren"}});actions.append(copy);if(code.source_issue_id){const reset=node("button","secondary","Zurücksetzen");reset.type="button";reset.addEventListener("click",async()=>{if(!confirm("Diesen Zugangscode ersetzen? Der bisherige Code wird danach ungültig."))return;reset.disabled=true;try{const z=await adminCall("admin-issue-code",{id:code.source_issue_id});if(z.error)throw new Error(z.error);await loadAdmin();alert("Neuer Zugangscode:\\n\\n"+z.code)}catch(error){alert(error.message||"Code konnte nicht zurückgesetzt werden.")}finally{reset.disabled=false}});actions.append(reset);const toggle=node("button","secondary",code.is_active?"Sperren":"Aktivieren");toggle.type="button";toggle.addEventListener("click",async()=>{if(!confirm(code.is_active?"Diesen Zugangscode sperren?":"Diesen Zugangscode wieder aktivieren?"))return;toggle.disabled=true;try{const z=await adminCall("admin-issue-code-status",{id:code.id,is_active:!code.is_active});if(z.error)throw new Error(z.error);await loadAdmin()}catch(error){alert(error.message||"Status konnte nicht geändert werden.")}finally{toggle.disabled=false}});actions.append(toggle)}const del=node("button","secondary danger","Löschen");del.type="button";del.addEventListener("click",async()=>{if(!confirm("Diesen Zugangscode dauerhaft löschen? Er kann danach nicht mehr verwendet werden."))return;del.disabled=true;try{const z=await adminCall("admin-issue-code-delete",{id:code.id});if(z.error)throw new Error(z.error);await loadAdmin()}catch(error){alert(error.message||"Code konnte nicht gelöscht werden.")}finally{del.disabled=false}});actions.append(del);row.append(main,actions);universalHost.append(row)});if(!(adminData.universalCodes||[]).length)universalHost.append(node("p","admin-row-meta","Noch keine Ausgabencodes vorhanden."))}const personQuery=($("person-search")?.value||"").toLowerCase();$("person-list")?.replaceChildren();
 (adminData.people||[]).filter(p=>["editor","teacher"].includes(p.category)&&(p.name+" "+p.role_title+" "+p.category).toLowerCase().includes(personQuery)).forEach(p=>{
  const card=node("article","admin-row person-admin-row"),main=node("div","admin-row-main");
  if(p.photo_path){const img=node("img","admin-person-thumb");img.src="https://eopvkwhcgznvubesaszv.supabase.co/storage/v1/object/public/ebelu-people/"+p.photo_path.split("/").map(encodeURIComponent).join("/");img.alt="Foto "+p.name;main.append(img)}
  main.append(node("strong","",p.name),node("span","admin-row-meta",({editor:"Redaktion",teacher:"Lehrkraft",member:"Mitglied",admin:"Admin"}[p.category]||p.category)+" · "+(p.role_title||"Ohne Rollenangabe")),node("span","admin-row-meta",p.description||"Keine Beschreibung"));
  if(p.private_email||p.private_phone)main.append(node("span","admin-private-contact","Intern · "+[p.private_email,p.private_phone].filter(Boolean).join(" · ")));
  const actions=node("div","admin-row-actions"),edit=node("button","secondary","Bearbeiten");edit.type="button";edit.addEventListener("click",()=>editPerson(p));
  const del=node("button","secondary danger","Löschen");del.type="button";del.addEventListener("click",async()=>{if(!confirm(p.name+" wirklich löschen?"))return;del.disabled=true;const z=await adminCall("admin-person-delete",{id:p.id});if(z.error)alert(z.error);await loadAdmin()});
  const account=p.user_account||null;
  if(["editor","teacher","member"].includes(p.category)&&adminUser?.role==="SUPERADMIN"){
   main.append(node("span","admin-row-meta",account?(account.is_active?"Benutzerkonto aktiv · "+account.username+" · "+account.role:"Benutzerkonto gesperrt · "+account.username):p.account_exists?"Bereits ein anderes Systemkonto verknüpft":"Noch kein persönliches Benutzerkonto"));
   if(!account&&!p.account_exists){
    const create=node("button","secondary","Konto erstellen");create.type="button";
    create.addEventListener("click",async()=>{
     if(!confirm("Ein persönliches "+(p.category==="teacher"?"Lehrkräfte-":p.category==="member"?"Mitglieder-":"Team-")+"Konto für "+p.name+" erstellen?"))return;
     create.disabled=true;
     try{
      const z=await adminCall("admin-person-account-create",{person_id:p.id});
      if(z.error)throw new Error(z.error);
      $("member-account-result-name").textContent="Name: "+z.name+" · Rolle: "+z.role;
      $("member-account-result-username").textContent=z.username;
      $("member-account-result-password").textContent=z.password;
      $("member-account-create-result").classList.remove("hidden");
      $("member-account-create-feedback").textContent="Konto erstellt. Zugangsdaten jetzt kopieren und sicher weitergeben.";
      document.querySelector('[data-admin-tab="member-access"]')?.click();
      await loadAdmin();
     }catch(error){alert(error.message||"Konto konnte nicht erstellt werden.")}
     finally{create.disabled=false}
    });
    actions.append(create);
   }
  }else if(!["editor","teacher"].includes(p.category))main.append(node("span","admin-row-meta","Persönlicher Zugang wird über den Mitgliederbereich verwaltet."));
  actions.append(edit,del);card.append(main,actions);$("person-list").append(card);
 });
 const memberHost=$("member-access-list");
 if(memberHost){
  memberHost.replaceChildren();
  const memberQuery=($("member-access-search")?.value||"").toLowerCase();
  const eligible=(adminData.people||[]).filter(p=>p.category==="member"&&p.is_active&&(p.name+" "+p.role_title+" "+p.category).toLowerCase().includes(memberQuery));
  eligible.forEach(p=>{
   const account=p.user_account||p.member_account||null,row=node("article","admin-row"),main=node("div","admin-row-main"),actions=node("div","admin-row-actions");
   main.append(node("strong","",p.name),node("span","admin-row-meta",({editor:"Redaktion",member:"Mitglied",teacher:"Lehrkraft",admin:"Admin"}[p.category]||p.category)+" · "+(p.role_title||"")));
   if(adminUser?.role==="SUPERADMIN")main.append(node("span","admin-row-meta",p.user_account?(account.is_active?"Benutzerkonto aktiv · "+account.username:"Benutzerkonto gesperrt · "+account.username):p.account_exists?"Bereits ein anderes Systemkonto verknüpft":"Noch kein persönliches Benutzerkonto"));
   if(adminUser?.role==="SUPERADMIN"&&!p.user_account&&!p.account_exists){const issue=node("button","secondary","Konto erstellen");issue.type="button";issue.addEventListener("click",async()=>{if(!confirm("Ein persönliches Mitgliederkonto für "+p.name+" erstellen?"))return;issue.disabled=true;try{const z=await adminCall("admin-person-account-create",{person_id:p.id});if(z.error)throw new Error(z.error);$("member-account-result-name").textContent="Name: "+z.name+" · Rolle: "+z.role;$("member-account-result-username").textContent=z.username;$("member-account-result-password").textContent=z.password;$("member-account-create-result").classList.remove("hidden");$("member-account-create-feedback").textContent="Konto erstellt. Zugangsdaten jetzt kopieren und sicher weitergeben.";await loadAdmin()}catch(error){alert(error.message||"Konto konnte nicht erstellt werden.")}finally{issue.disabled=false}});
   actions.append(issue)}
   if(adminUser?.role==="SUPERADMIN"&&account&&!p.user_account){const toggle=node("button","secondary",account.is_active?"Zugang sperren":"Zugang freigeben");toggle.type="button";toggle.addEventListener("click",async()=>{if(!confirm(account.is_active?"Den Zugang von "+p.name+" sperren? Aktive Sitzungen werden beendet.":"Den Zugang von "+p.name+" wieder freigeben?"))return;toggle.disabled=true;try{const z=await adminCall("admin-member-account-status",{person_id:p.id,is_active:!account.is_active});if(z.error)throw new Error(z.error);await loadAdmin()}catch(error){alert(error.message||"Zugangsstatus konnte nicht geändert werden.")}finally{toggle.disabled=false}});actions.append(toggle)}
   row.append(main,actions);memberHost.append(row);
  });
  if(!eligible.length)memberHost.append(node("p","admin-row-meta","Keine aktiven Redaktions- oder Mitgliederkonten gefunden."));
 }
 const qIssue=($("issue-search")?.value||"").toLowerCase();
 $("issue-list").replaceChildren();
 adminData.issues.filter(i=>(i.title+" "+i.edition_number).toLowerCase().includes(qIssue)).forEach(i=>{
  const row=node("article","admin-row"),main=node("div","admin-row-main"),title=node("strong","", "Nr. "+i.edition_number+" · "+i.title),meta=node("span","admin-row-meta",(i.published?"Veröffentlicht":"Entwurf")+" · "+new Date(i.created_at).toLocaleDateString("de-DE"));
  main.append(title,meta);if(i.description)main.append(node("span","admin-row-meta",i.description));const issueCode=(adminData.universalCodes||[]).find(c=>c.source_issue_id===i.id);if(issueCode)main.append(node("code","universal-access-code","Zugangscode: "+issueCode.code));else main.append(node("span","admin-row-meta","Noch kein Zugangscode hinterlegt."));const actions=node("div","admin-row-actions");
  const edit=node("button","secondary","Bearbeiten");edit.type="button";edit.addEventListener("click",async()=>{const title=prompt("Titel der Ausgabe:",i.title);if(title===null)return;const edition_number=prompt("Ausgabennummer:",String(i.edition_number));if(edition_number===null)return;const description=prompt("Kurzbeschreibung:",i.description||"");if(description===null)return;edit.disabled=true;const z=await adminCall("admin-issue-update",{id:i.id,title,edition_number:Number(edition_number),description});if(z.error)alert(z.error);await loadAdmin()});
  actions.append(edit);
  const codeButton=node("button","secondary",issueCode?"Code zurücksetzen":"Code erstellen");codeButton.type="button";codeButton.addEventListener("click",async()=>{if(issueCode&&!confirm("Den bisherigen Zugangscode für diese Ausgabe ungültig machen und einen neuen erstellen?"))return;codeButton.disabled=true;try{const result=await adminCall("admin-issue-code",{id:i.id});if(result.error)throw new Error(result.error);await loadAdmin();const current=(adminData.universalCodes||[]).find(c=>c.source_issue_id===i.id);if(current)alert("Neuer Zugangscode für "+i.title+":\n\n"+current.code)}catch(error){alert(error.message||"Code konnte nicht erstellt werden.")}finally{codeButton.disabled=false}});actions.append(codeButton);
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
 $("team-application-list")?.replaceChildren();
 (adminData.applications||[]).forEach(q=>{
  const card=node("article","admin-card"),head=node("div","admin-card-head"),title=node("strong","",q.name),status=node("span","admin-status "+(q.status==="pending"?"is-active":"is-used"),q.status==="pending"?"Offen":q.status==="accepted"?"Angenommen":"Abgelehnt"),meta=node("p","admin-row-meta",({editor:"Redakteur",member:"Mitglied"}[q.role]||q.role)+" · "+(q.school_class||"Klasse nicht angegeben")+" · "+q.email+" · "+new Date(q.created_at).toLocaleString("de-DE")),motivation=node("p","admin-card-copy",q.motivation);
  head.append(title,status);card.append(head,meta,motivation);const actions=node("div","admin-row-actions");
  if(q.status==="pending"){for(const [value,label,cls] of [["accepted","Annehmen","primary"],["rejected","Ablehnen","secondary danger"]]){const b=node("button",cls,label);b.type="button";b.addEventListener("click",async()=>{b.disabled=true;const z=await adminCall("admin-team-application-process",{id:q.id,status:value});if(z.error){$("team-application-admin-feedback").textContent=z.error;return}if(value==="accepted"&&z.member_code)alert("Persönlicher Mitglieder-Zugangscode für "+q.name+":\n\n"+z.member_code+"\n\nBitte sicher an die Person weitergeben. Der Code wird nur einmal angezeigt.");await loadAdmin()});actions.append(b)}}
  const del=node("button","secondary danger","Löschen");del.type="button";del.addEventListener("click",async()=>{if(!confirm("Diese Bewerbung dauerhaft löschen?"))return;del.disabled=true;const z=await adminCall("admin-team-application-delete",{id:q.id});if(z.error)$("team-application-admin-feedback").textContent=z.error;await loadAdmin()});actions.append(del);card.append(actions);$("team-application-list")?.append(card);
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
function editPerson(p){if(p.category==="member")document.querySelector('[data-admin-tab="people"]')?.click();$("person-id").value=p.id;$("person-category").value=p.category;$("person-name").value=p.name;$("person-role").value=p.role_title||"";$("person-description").value=p.description||"";$("person-email").value=p.private_email||"";$("person-phone").value=p.private_phone||"";$("person-order").value=p.sort_order??100;$("person-active").checked=!!p.is_active;$("person-photo").value="";$("person-remove-photo").value="false";$("person-photo-current").textContent=p.photo_path?"Vorhandenes Foto gespeichert. Ein neues Bild ersetzt es.":"Noch kein Foto hinterlegt.";$("person-form").scrollIntoView({behavior:"smooth",block:"start"})}
function resetPersonForm(){$("person-form")?.reset();$("person-id").value="";$("person-remove-photo").value="false";$("person-order").value="100";$("person-active").checked=true;$("person-photo-current").textContent="Noch kein Foto ausgewählt."}
$("person-form")?.addEventListener("submit",async e=>{e.preventDefault();const b=$("person-save");b.disabled=true;$("person-feedback").textContent="Person wird gespeichert …";try{const f=new FormData();for(const [key,id] of Object.entries({id:"person-id",category:"person-category",name:"person-name",role_title:"person-role",description:"person-description",private_email:"person-email",private_phone:"person-phone",sort_order:"person-order"}))f.set(key,$(id).value.trim());f.set("is_active",String($("person-active").checked));f.set("remove_photo",$("person-remove-photo").value);const photo=$("person-photo").files[0];if(photo)f.set("photo",photo);const z=await adminCall("admin-person-save",{},f);if(!z.success)throw new Error(z.error||"Speichern fehlgeschlagen.");$("person-feedback").textContent="Gespeichert. Die Teamseite aktualisiert sich automatisch.";if(z.member_code)alert("Persönlicher Zugangscode für "+z.person.name+":\n\n"+z.member_code+"\n\nBitte sicher weitergeben. Der Code wird nur einmal angezeigt.");resetPersonForm();await loadAdmin()}catch(err){$("person-feedback").textContent=err.message||"Speichern fehlgeschlagen."}finally{b.disabled=false}});
$("person-reset")?.addEventListener("click",resetPersonForm);
$("person-photo-remove")?.addEventListener("click",()=>{$("person-remove-photo").value="true";$("person-photo").value="";$("person-photo-current").textContent="Das vorhandene Foto wird beim Speichern entfernt."});
$("person-search")?.addEventListener("input",renderAdminLists);$("member-access-search")?.addEventListener("input",renderAdminLists);
function renderOwnMessages(messages){const host=$("own-user-message-list");if(!host)return;host.replaceChildren();if(!messages.length){host.append(node("p","admin-row-meta","Du hast aktuell keine persönlichen Mitteilungen."));return}messages.forEach(m=>{const card=node("article","admin-card"),head=node("div","admin-card-head"),title=node("strong","",m.title),badge=node("span","admin-status "+(m.message_type==="WARNING"?"is-used":m.message_type==="IMPORTANT"?"is-active":""),m.message_type==="WARNING"?"Warnung":m.message_type==="IMPORTANT"?"Wichtig":"Hinweis"),body=node("p","admin-card-copy",m.message),meta=node("p","admin-row-meta",new Date(m.created_at).toLocaleString("de-DE"));head.append(title,badge);card.append(head,body,meta);if(!m.is_read){const button=node("button","secondary","Als gelesen markieren");button.type="button";button.addEventListener("click",async()=>{button.disabled=true;const z=await adminCall("user-message-read",{id:m.id});if(z.error){button.disabled=false;return}const refreshed=await adminCall("user-data");renderOwnMessages(refreshed.messages||[])});card.append(button)}host.append(card)})}
$("admin-account-settings-form")?.addEventListener("submit",async e=>{e.preventDefault();const password=$("admin-settings-password").value,confirmPassword=$("admin-settings-confirm").value,feedback=$("admin-settings-feedback"),button=e.submitter;if(password!==confirmPassword){feedback.textContent="Die Passwörter stimmen nicht überein.";return}button.disabled=true;try{const z=await adminCall("user-change-credentials",{username:$("admin-settings-username").value.trim(),password});if(z.error)throw new Error(z.error);adminUser={...adminUser,...z};$("admin-settings-password").value="";$("admin-settings-confirm").value="";feedback.textContent="Deine Zugangsdaten wurden geändert."}catch(err){feedback.textContent=err.message||"Änderung fehlgeschlagen."}finally{button.disabled=false}});
async function loadAdmin(){
 const role=adminUser?.role||"",teacher=role==="LEHRER",admin=role==="ADMIN",superadmin=role==="SUPERADMIN";
 const [r,vr,mr,pr,ar,self]=await Promise.all([
  teacher?Promise.resolve({issues:[]}):adminCall("admin-list").catch(error=>({error:error.message||"Ausgaben konnten nicht geladen werden."})),
  !superadmin?Promise.resolve({requests:[]}):adminCall("admin-voucher-requests").catch(error=>({error:error.message||"Gutscheinanfragen konnten nicht geladen werden."})),
  adminCall("admin-messages").catch(error=>({error:error.message||"Nachrichten konnten nicht geladen werden."})),
  !superadmin?Promise.resolve({people:[]}):adminCall("admin-people-list").catch(error=>({error:error.message||"Personen konnten nicht geladen werden."})),
  !superadmin?Promise.resolve({applications:[]}):adminCall("admin-team-applications").catch(error=>({error:error.message||"Bewerbungen konnten nicht geladen werden."})),
  adminCall("user-data").catch(error=>({error:error.message||"Kontodaten konnten nicht geladen werden."}))
 ]);
 if(r.error&&/Anmeldung erforderlich|session|401/i.test(r.error)){adminSession="";adminUser=null;sessionStorage.removeItem("ebelu_user_session");$("login-box").classList.remove("hidden");$("dashboard").classList.add("hidden");$("login-feedback").textContent=r.error;return}
 $("login-box").classList.add("hidden");$("dashboard").classList.remove("hidden");$("credential-change").classList.add("hidden");showAdminPanels();
 if(self.user)adminUser=self.user;$("admin-settings-username").value=adminUser?.username||"";renderOwnMessages(self.messages||[]);
 adminData={issues:r.issues||[],vouchers:r.vouchers||[],universalCodes:r.universalCodes||[],requests:vr.requests||[],messages:mr.messages||[],people:pr.people||[],applications:ar.applications||[]};
 if($("person-feedback"))$("person-feedback").textContent=pr.error||"";
 renderAdminLists();applyRoleUi();if(adminUser?.role==="SUPERADMIN")await loadSuperadminTools();
 const problems=[r.error,vr.error,mr.error,pr.error,ar.error,self.error].filter(Boolean);
 $("admin-last-updated").textContent=(problems.length?"Teilweise geladen · ":"") +"Zuletzt aktualisiert: "+new Date().toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});
 if(adminUser?.role!=="LEHRER")initAdminPush();
 if(problems.length&&$("person-feedback")&&!pr.error)$("person-feedback").textContent="Einige andere Verwaltungsbereiche konnten nicht geladen werden: "+problems.join(" ");
 window.dispatchEvent(new Event("ebelu:admin-ready"));
 if(location.hash==="#redaktionszentrale")document.querySelector('[data-admin-tab="editorial-hub"]')?.click();
}

async function loadSuperadminTools(){
 if(adminUser?.role!=="SUPERADMIN")return;
 const versionResult=await adminCall("superadmin-version-check",{version:APP_VERSION});const results=await Promise.all([adminCall("superadmin-users-list"),adminCall("superadmin-security-logs"),adminCall("superadmin-user-sessions")]);
 const u=results[0],l=results[1],s=results[2],users=u.users||[],host=$("user-account-list");
 host?.replaceChildren();
 if(host){if(u.error)host.append(node("p","admin-row-meta",u.error));users.forEach(user=>{
  const card=node("article","admin-row"),main=node("div","admin-row-main"),actions=node("div","admin-row-actions");
  main.append(node("strong","",user.username+" · "+user.role),node("span","admin-row-meta",(user.person?.name?user.person.name+" · ":"")+(user.is_active?"Aktiv":"Gesperrt")+(user.must_change_credentials?" · Zugangsdaten müssen geändert werden":"")+(user.last_login_at?" · Letzter Login "+new Date(user.last_login_at).toLocaleString("de-DE"):" · Noch kein Login")));
  const edit=node("button","secondary","Benutzername ändern");edit.type="button";edit.addEventListener("click",async()=>{const username=prompt("Neuer Benutzername:",user.username);if(username===null)return;const z=await adminCall("superadmin-user-update",{id:user.id,username:username.trim(),role:user.role,is_active:user.is_active,person_id:user.person_id||null});if(z.error)alert(z.error);else await loadSuperadminTools()});
  const roleSelect=document.createElement("select");roleSelect.setAttribute("aria-label","Rolle für "+user.username+" auswählen");["SUPERADMIN","ADMIN","LEHRER","MITGLIED"].forEach(role=>{const option=document.createElement("option");option.value=role;option.textContent=role;roleSelect.append(option)});roleSelect.value=user.role;roleSelect.className="admin-role-select";
  const roleSave=node("button","secondary","Rolle speichern");roleSave.type="button";roleSave.disabled=true;roleSelect.addEventListener("change",()=>{roleSave.disabled=roleSelect.value===user.role});roleSave.addEventListener("click",async()=>{const nextRole=roleSelect.value;if(nextRole===user.role)return;if(!confirm("Rolle von "+user.username+" wirklich von "+user.role+" zu "+nextRole+" ändern? Die aktive Sitzung wird beendet; beim nächsten Login muss das Konto seine Zugangsdaten neu festlegen."))return;roleSave.disabled=true;const z=await adminCall("superadmin-user-update",{id:user.id,username:user.username,role:nextRole,is_active:user.is_active,person_id:user.person_id||null});if(z.error){alert(z.error);roleSave.disabled=false}else{alert("Rolle geändert. Das Konto muss sich erneut anmelden.");await loadSuperadminTools()}});
  const reset=node("button","secondary","Passwort zurücksetzen");reset.type="button";reset.addEventListener("click",async()=>{const password=prompt("Neues Start-Passwort (mindestens 12 Zeichen):");if(password===null)return;if(password.length<12){alert("Mindestens 12 Zeichen erforderlich.");return}if(!confirm("Passwort zurücksetzen und alle Sitzungen beenden?"))return;const z=await adminCall("superadmin-password-reset",{id:user.id,password});if(z.error)alert(z.error);else{alert("Neues Start-Passwort gesetzt. Beim nächsten Login müssen die Zugangsdaten geändert werden.");await loadSuperadminTools()}});
  const ips=node("button","secondary","IP-Verlauf");ips.type="button";ips.addEventListener("click",async()=>{const result=await adminCall("superadmin-known-ips",{user_id:user.id});if(result.error){alert(result.error);return}const details=(result.ips||[]).map(x=>String(x.ip_hash||"").slice(0,16)+" · zuerst "+new Date(x.first_seen_at).toLocaleString("de-DE")+" · zuletzt "+new Date(x.last_seen_at).toLocaleString("de-DE"));alert(details.length?details.join("\n"):"Für dieses Konto ist noch kein IP-Verlauf vorhanden.")});
  const toggle=node("button","secondary",user.is_active?"Sperren":"Freigeben");toggle.type="button";toggle.addEventListener("click",async()=>{const z=await adminCall("superadmin-user-update",{id:user.id,username:user.username,role:user.role,is_active:!user.is_active,person_id:user.person_id||null});if(z.error)alert(z.error);else await loadSuperadminTools()});
  const del=node("button","secondary danger","Konto löschen");del.type="button";del.addEventListener("click",async()=>{if(!confirm("Konto "+user.username+" dauerhaft löschen? Sitzungen und persönliche Kontodaten dieses Kontos werden ebenfalls gelöscht. Das öffentliche Team-/Mitgliederprofil bleibt bestehen."))return;if(!confirm("Wirklich endgültig löschen? Diese Aktion kann nicht rückgängig gemacht werden."))return;del.disabled=true;try{const z=await adminCall("superadmin-user-delete",{id:user.id});if(z.error)throw new Error(z.error);await loadSuperadminTools();}catch(error){alert(error.message||"Konto konnte nicht gelöscht werden.")}finally{del.disabled=false}});
  actions.append(edit,roleSelect,roleSave,reset,ips,toggle,del);card.append(main,actions);host.append(card);
 })}
 const recipient=$("message-recipient");if(recipient){recipient.replaceChildren();users.filter(x=>x.is_active).forEach(user=>{const o=document.createElement("option");o.value=user.id;o.textContent=user.username+" · "+user.role;recipient.append(o)})}
 const personSelect=$("user-create-person");if(personSelect){personSelect.replaceChildren();const blank=document.createElement("option");blank.value="";blank.textContent="Kein Teamprofil";personSelect.append(blank);(adminData.people||[]).forEach(person=>{const option=document.createElement("option");option.value=person.id;const profileRole=person.user_account?.role||(person.category==="editor"?"ADMIN":person.category==="teacher"?"LEHRER":person.category==="member"?"MITGLIED":String(person.category||"").toUpperCase());option.textContent=person.name+" · "+profileRole;personSelect.append(option)})}
 const logs=$("security-log-list");logs?.replaceChildren();if(logs){if(l.error)logs.append(node("p","admin-row-meta",l.error));(l.logs||[]).forEach(item=>{const card=node("article","admin-row"),main=node("div","admin-row-main");const versionText=item.event_type==="app_version_updated"&&item.details?.version?" · Aktualisiert auf Version "+item.details.version+(item.details.previous_version?" (vorher "+item.details.previous_version+")":""):"";main.append(node("strong","",item.event_type==="app_version_updated"?"Website aktualisiert"+versionText:item.event_type+" · "+(item.username_snapshot||"Unbekannt")),node("span","admin-row-meta",(item.success?"Erfolgreich":"Fehlgeschlagen")+" · "+new Date(item.created_at).toLocaleString("de-DE")+(item.event_type==="app_version_updated"?"":" · IP-Fingerabdruck "+String(item.ip_hash||"").slice(0,12))));card.append(main);logs.append(card)})}
 const sessions=$("user-session-list");sessions?.replaceChildren();if(sessions){if(s.error)sessions.append(node("p","admin-row-meta",s.error));(s.sessions||[]).forEach(item=>{const user=users.find(x=>x.id===item.user_id),card=node("article","admin-row"),main=node("div","admin-row-main");main.append(node("strong","",(user?.username||"Unbekannt")+" · "+(user?.role||"")),node("span","admin-row-meta","Login "+new Date(item.created_at).toLocaleString("de-DE")+" · Letzte Aktivität "+new Date(item.last_seen_at).toLocaleString("de-DE")+" · Ablauf "+new Date(item.expires_at).toLocaleString("de-DE")),node("span","admin-row-meta",item.user_agent||"Gerät unbekannt"));const end=node("button","secondary danger","Sitzung beenden");end.type="button";end.addEventListener("click",async()=>{if(!confirm("Diese Sitzung beenden?"))return;const z=await adminCall("superadmin-session-revoke",{id:item.id});if(z.error)alert(z.error);else await loadSuperadminTools()});card.append(main,end);sessions.append(card)})}
 await loadSentDirectMessages();
}

async function loadSentDirectMessages(){
 const host=$("sent-user-message-list");if(!host||adminUser?.role!=="SUPERADMIN")return;
 host.replaceChildren();
 const result=await adminCall("superadmin-message-list");
 if(result.error){host.append(node("p","admin-row-meta",result.error));return}
 const messages=result.messages||[];
 if(!messages.length){host.append(node("p","admin-row-meta","Bisher wurden keine direkten Mitteilungen versendet."));return}
 messages.forEach(message=>{
  const card=node("article","admin-row"),main=node("div","admin-row-main"),actions=node("div","admin-row-actions");
  const recipient=message.recipient?.username||"Gelöschtes Konto";
  main.append(node("strong","",message.title+" → "+recipient+" · "+(message.recipient?.role||"")));
  main.append(node("span","admin-row-meta",message.message_type==="WARNING"?"Warnung":message.message_type==="IMPORTANT"?"Wichtig":"Hinweis"));
  main.append(node("p","admin-row-meta",message.message));
  main.append(node("span","admin-row-meta", "Gesendet: "+new Date(message.created_at).toLocaleString("de-DE")));
  main.append(node("span","admin-row-meta",message.is_read?"Gelesen am "+(message.read_at?new Date(message.read_at).toLocaleString("de-DE"):"Zeitpunkt unbekannt"):"Noch nicht gelesen"));
  const edit=node("button","secondary","Bearbeiten");edit.type="button";
  edit.addEventListener("click",async()=>{
   const title=prompt("Titel der Mitteilung:",message.title);if(title===null)return;
   const body=prompt("Nachricht bearbeiten:",message.message);if(body===null)return;
   const currentType=message.message_type==="WARNING"?"WARNING":message.message_type==="IMPORTANT"?"IMPORTANT":"NOTE";
   const type=prompt("Art: NOTE, WARNING oder IMPORTANT",currentType);if(type===null)return;
   try{const z=await adminCall("superadmin-message-edit",{id:message.id,title:title.trim(),message:body.trim(),message_type:type.trim().toUpperCase()});if(z.error)throw new Error(z.error);await loadSentDirectMessages()}catch(err){alert(err.message||"Mitteilung konnte nicht bearbeitet werden.")}
  });
  const del=node("button","secondary danger","Löschen");del.type="button";
  del.addEventListener("click",async()=>{if(!confirm("Diese Mitteilung dauerhaft löschen?"))return;del.disabled=true;try{const z=await adminCall("superadmin-message-delete",{id:message.id});if(z.error)throw new Error(z.error);await loadSentDirectMessages()}catch(err){alert(err.message||"Mitteilung konnte nicht gelöscht werden.")}finally{del.disabled=false}});
  actions.append(edit,del);card.append(main,actions);host.append(card);
 });
}

$("member-account-create-form")?.addEventListener("submit",async e=>{e.preventDefault();const form=$("member-account-create-form"),feedback=$("member-account-create-feedback"),button=e.submitter,name=$("member-account-name").value.trim();if(name.length<2){feedback.textContent="Bitte einen vollständigen Namen eingeben.";return}if($("member-account-create-result"))$("member-account-create-result").classList.add("hidden");button.disabled=true;feedback.textContent="Mitgliederkonto wird sicher erstellt …";try{const z=await adminCall("admin-member-account-create",{name});if(z.error)throw new Error(z.error);$("member-account-result-name").textContent="Name: "+z.name;$("member-account-result-username").textContent=z.username;$("member-account-result-password").textContent=z.password;$("member-account-create-result").classList.remove("hidden");form.reset();feedback.textContent="Konto wurde erstellt. Zugangsdaten jetzt kopieren und sicher weitergeben.";await loadAdmin()}catch(error){feedback.textContent=error.message||"Mitgliederkonto konnte nicht erstellt werden."}finally{button.disabled=false}});
$("member-account-copy")?.addEventListener("click",async()=>{const value="EBELU Aktuell – Mitgliederzugang\nName: "+$("member-account-result-name").textContent.replace(/^Name: /,"")+"\nBenutzername: "+$("member-account-result-username").textContent+"\nStartpasswort: "+$("member-account-result-password").textContent+"\nBitte beim ersten Login ein eigenes Passwort festlegen.";try{await navigator.clipboard.writeText(value);$("member-account-create-feedback").textContent="Zugangsdaten wurden kopiert."}catch{$("member-account-create-feedback").textContent="Kopieren nicht möglich. Bitte Zugangsdaten manuell notieren."}});
$("member-account-result-close")?.addEventListener("click",()=>{$("member-account-result-username").textContent="";$("member-account-result-password").textContent="";$("member-account-result-name").textContent="";$("member-account-create-result").classList.add("hidden")});
$("user-create-form")?.addEventListener("submit",async e=>{e.preventDefault();const f=$("user-create-feedback"),button=e.submitter,username=$("user-create-username").value.trim(),password=$("user-create-password").value,role=$("user-create-role").value.trim().toUpperCase();if(!/^[A-Za-z0-9._-]{3,32}$/.test(username)){f.textContent="Benutzername: 3–32 Zeichen; Buchstaben, Zahlen, Punkt, Unterstrich oder Bindestrich.";return}if(password.length<12||password.length>128){f.textContent="Das Startpasswort muss 12 bis 128 Zeichen lang sein.";return}if(!["SUPERADMIN","ADMIN","LEHRER","MITGLIED"].includes(role)){f.textContent="Bitte eine gültige Rolle auswählen.";return}button.disabled=true;try{const z=await adminCall("superadmin-user-create",{username,password,role,person_id:$("user-create-person").value||null});if(z.error)throw new Error(z.error);$("user-create-form").reset();f.textContent="Konto erstellt. Die Zugangsdaten müssen beim ersten Login geändert werden.";await loadSuperadminTools()}catch(err){f.textContent=err.message||"Konto konnte nicht erstellt werden."}finally{button.disabled=false}});
$("user-message-form")?.addEventListener("submit",async e=>{e.preventDefault();const f=$("user-message-feedback"),button=e.submitter;button.disabled=true;try{const z=await adminCall("superadmin-send-message",{user_id:$("message-recipient").value,message_type:$("message-type").value,title:$("message-title").value.trim(),message:$("message-body").value.trim()});if(z.error)throw new Error(z.error);$("user-message-form").reset();f.textContent="Mitteilung wurde versendet.";await loadSentDirectMessages()}catch(err){f.textContent=err.message||"Mitteilung konnte nicht gesendet werden."}finally{button.disabled=false}});
$("security-refresh")?.addEventListener("click",loadSuperadminTools);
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
$("upload-form")?.addEventListener("submit",async e=>{e.preventDefault();const button=e.submitter||$("upload-form").querySelector("button[type=submit],button:not([type])");if(button)button.disabled=true;const f=new FormData();f.set("title",$("edition-title").value);f.set("edition_number",$("edition-number").value);f.set("description",$("edition-description").value);f.set("pdf",$("edition-pdf").files[0]);$("upload-feedback").textContent="PDF und Ausgabe werden gespeichert …";$("new-code").classList.add("hidden");try{const r=await adminCall("admin-upload",{},f);if(r.error)throw new Error(r.error);$("upload-feedback").textContent=r.codeWarning||"Ausgabe gespeichert, noch nicht veröffentlicht. Der Zugangscode wurde gespeichert.";$("new-code").classList.remove("hidden");$("new-code-value").textContent=r.accessCode||"Code bitte unter Ausgabencodes erstellen.";e.target.reset();await loadAdmin()}catch(error){$("upload-feedback").textContent=error.message||"Upload fehlgeschlagen. Bitte erneut versuchen."}finally{if(button)button.disabled=false}});$("logout")?.addEventListener("click",()=>{adminCall("user-logout").catch(()=>{});adminSession="";adminUser=null;sessionStorage.removeItem("ebelu_user_session");$("dashboard").classList.add("hidden");$("login-box").classList.remove("hidden")});
if(window.pdfjsLib){window.pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";}
async function renderPdfFirstPage(url,container){
 if(!url){container.textContent="Vorschau nicht verfügbar";return}
 if(!window.pdfjsLib){container.textContent="PDF.js konnte nicht geladen werden. Bitte Seite neu laden.";return}
 try{
  const pdf=await window.pdfjsLib.getDocument({url}).promise;
  const page=await pdf.getPage(1);
  const base=page.getViewport({scale:1});
  const dpr=Math.min(3,window.devicePixelRatio||1);
  const scale=Math.min(4,Math.max(1.5,((container.clientWidth||300)*dpr)/base.width));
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
async function restoreAdminSession(){if(!adminSession||!$("login-box"))return;try{const r=await adminCall("user-data");if(r.error)throw new Error(r.error);adminUser=r.user;if(adminUser?.role==="MITGLIED"){location.replace("./intern.html");return}if(adminUser?.must_change_credentials){$("login-box").classList.add("hidden");$("dashboard").classList.remove("hidden");$("new-admin-username").value=adminUser.username;showCredentialOnly();applyRoleUi();return}applyRoleUi();await loadAdmin()}catch{adminSession="";adminUser=null;sessionStorage.removeItem("ebelu_user_session")}}restoreAdminSession();loadPublishedIssues();loadIssueDetail();

/* Ebelu KI-Assistent */
(()=>{
 const launcher=document.createElement("button");launcher.id="ebelu-ai-launcher";launcher.type="button";launcher.setAttribute("aria-label","Ebelu KI-Assistent öffnen");launcher.innerHTML='<span class="ebelu-ai-mark">E</span><span>Frag Ebelu AI</span>';
 const panel=document.createElement("section");panel.id="ebelu-ai-panel";panel.className="ebelu-ai-panel";panel.hidden=true;panel.setAttribute("aria-label","KI-Assistent");
 panel.innerHTML='<div class="ebelu-ai-head"><div><strong>EBELU AI</strong><small>Schulfragen · Zeitung · Lernen</small></div><button type="button" class="ebelu-ai-close" aria-label="Schließen">×</button></div><div class="ebelu-ai-notice">Ich bin ein KI-Assistent. Prüfe wichtige Informationen bitte zusätzlich.</div><div class="ebelu-ai-messages" id="ebelu-ai-messages" aria-live="polite"><div class="ebelu-ai-bubble bot">Hallo! Ich kann dir bei Schulthemen helfen und bekannte Inhalte aus Ebelu Aktuell erklären. Was möchtest du wissen?</div></div><div class="ebelu-ai-attachments" id="ebelu-ai-attachments" hidden></div><form id="ebelu-ai-form" class="ebelu-ai-form"><label class="ebelu-ai-upload" for="ebelu-ai-files" aria-label="Bilder hinzufügen" title="Bilder hinzufügen">＋</label><input id="ebelu-ai-files" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden><textarea id="ebelu-ai-input" rows="1" placeholder="Schreib deine Frage …"></textarea><button type="submit" class="primary" id="ebelu-ai-send">Senden</button></form>';
 document.body.append(launcher,panel);
 const messages=panel.querySelector("#ebelu-ai-messages"),form=panel.querySelector("#ebelu-ai-form"),input=panel.querySelector("#ebelu-ai-input"),send=panel.querySelector("#ebelu-ai-send"),fileInput=panel.querySelector("#ebelu-ai-files"),attachments=panel.querySelector("#ebelu-ai-attachments"),history=[];
 let chosenImages=[];
 function escapeHTML(value){return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[ch]));}
 const safeURL=value=>{try{const u=new URL(value,location.href);return ["http:","https:"].includes(u.protocol)?u.href:null}catch{return null}};
 function inlineMD(raw){let s=escapeHTML(raw).replace(/\\([*_~])/g,"$1"),codes=[];
 s=s.replace(/\x60([^\x60]+)\x60/g,(_,code)=>{const token="@@CODE"+codes.length+"@@";codes.push("<code>"+code+"</code>");return token});
 s=s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,(_,label,url)=>{const safe=safeURL(url);return safe?'<a href="'+safe+'" target="_blank" rel="noopener noreferrer">'+label+'</a>':label});
 s=s.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>");
 s=s.replace(/\*([^*\n]+)\*/g,"<em>$1</em>").replace(/_([^_\n]+)_/g,"<em>$1</em>");
 s=s.replace(/~~([^~]+)~~/g,"<del>$1</del>");
 s=s.replace(/@@CODE(\d+)@@/g,(_,i)=>codes[Number(i)]||"");return s}
 function renderMarkdown(text){
 const normalized=String(text||"").replace(/\r/g,"").replace(/\\?<br\s*\/?\s*>/gi,"\n").replace(/&lt;br\s*\/?&gt;/gi,"\n").replace(/^[ \t]*[•●▪]\s*/gm,"- ");
 const lines=normalized.split("\n"),out=[];let i=0;
 const cellsOf=row=>{let value=row.trim();if(value.startsWith("|"))value=value.slice(1);if(value.endsWith("|")&&!value.endsWith("\\|"))value=value.slice(0,-1);return value.replace(/\\\|/g,"@@PIPE@@").split("|").map(cell=>cell.replace(/@@PIPE@@/g,"|").trim())};
 const isTableLine=row=>row.includes("|");
 const separator=row=>{const cells=cellsOf(row);return cells.length>0&&cells.every(cell=>/^:?-{3,}:?$/.test(cell))?cells.map(cell=>cell.startsWith(":")?(cell.endsWith(":")?"center":"left"):(cell.endsWith(":")?"right":"left")):null};
 while(i<lines.length){
 let line=lines[i];if(!line.trim()){i++;continue}
 if(/^\s*\x60\x60\x60/.test(line)){const lang=line.trim().slice(3).trim();let code=[];i++;while(i<lines.length&&!/^\s*\x60\x60\x60/.test(lines[i]))code.push(lines[i++]);if(i<lines.length)i++;out.push('<pre class="md-code"><code'+(lang?' data-language="'+escapeHTML(lang)+'"':'')+'>'+escapeHTML(code.join("\n"))+'</code></pre>');continue}
 const firstPipe=line.indexOf("|"),tableHeader=line.trim().startsWith("|")?line:(firstPipe>0?line.slice(firstPipe):line),tableLead=firstPipe>0&&!line.trim().startsWith("|")?line.slice(0,firstPipe).trim():"";
 if(i+1<lines.length&&isTableLine(tableHeader)&&isTableLine(lines[i+1])&&separator(lines[i+1])){
 if(tableLead)out.push("<p>"+inlineMD(tableLead)+"</p>");
 const headers=cellsOf(tableHeader),alignments=separator(lines[i+1]);i+=2;const rows=[];
 while(i<lines.length&&lines[i].trim()&&isTableLine(lines[i])){rows.push(cellsOf(lines[i]));i++}
 const th=headers.map((cell,index)=>'<th style="text-align:'+ (alignments[index]||"left") +'">'+inlineMD(cell)+'</th>').join("");
 const body=rows.map(row=>'<tr>'+headers.map((_,index)=>'<td style="text-align:'+ (alignments[index]||"left") +'">'+inlineMD(row[index]||"")+'</td>').join("")+'</tr>').join("");
 out.push('<div class="md-table-wrap"><table class="md-table"><thead><tr>'+th+'</tr></thead><tbody>'+body+'</tbody></table></div>');continue
 }
 if(/^\s*([-*_])\1\1\s*$/.test(line)){out.push("<hr>");i++;continue}
 const hm=line.match(/^(#{1,6})\s+(.+)$/);if(hm){const level=hm[1].length;out.push("<h"+level+">"+inlineMD(hm[2])+"</h"+level+">");i++;continue}
 if(/^>\s?/.test(line)){let q=[];while(i<lines.length&&/^>\s?/.test(lines[i]))q.push(lines[i++].replace(/^>\s?/,""));out.push("<blockquote>"+q.map(x=>"<p>"+inlineMD(x)+"</p>").join("")+"</blockquote>");continue}
 if(/^\s*[-*+]\s+/.test(line)){let items=[];while(i<lines.length&&/^\s*[-*+]\s+/.test(lines[i]))items.push(lines[i++].replace(/^\s*[-*+]\s+/,""));out.push("<ul>"+items.map(x=>"<li>"+inlineMD(x)+"</li>").join("")+"</ul>");continue}
 if(/^\s*\d+[.)]\s+/.test(line)){let items=[];while(i<lines.length&&/^\s*\d+[.)]\s+/.test(lines[i]))items.push(lines[i++].replace(/^\s*\d+[.)]\s+/,""));out.push("<ol>"+items.map(x=>"<li>"+inlineMD(x)+"</li>").join("")+"</ol>");continue}
 let para=[line];i++;while(i<lines.length&&lines[i].trim()&&!/^(#{1,6}\s|>\s?|\s*[-*+]\s+|\s*\d+[.)]\s+|\s*\x60\x60\x60)/.test(lines[i]))para.push(lines[i++]);out.push("<p>"+para.map(inlineMD).join("<br>")+"</p>");
 }return out.join("")
 }
 const add=(text,who)=>{const el=document.createElement("div");el.className="ebelu-ai-bubble "+who;if(who==="bot")el.innerHTML=renderMarkdown(text);else el.textContent=text;messages.append(el);messages.scrollTop=messages.scrollHeight;return el};
 const renderAttachments=()=>{attachments.replaceChildren();attachments.hidden=!chosenImages.length;chosenImages.forEach((item,index)=>{const wrap=document.createElement("div");wrap.className="ebelu-ai-attachment";const img=document.createElement("img");img.src=item.preview;img.alt="Ausgewähltes Bild "+(index+1);const remove=document.createElement("button");remove.type="button";remove.textContent="×";remove.setAttribute("aria-label","Bild entfernen");remove.addEventListener("click",()=>{chosenImages.splice(index,1);renderAttachments()});wrap.append(img,remove);attachments.append(wrap)})};
 const compressImage=file=>new Promise((resolve,reject)=>{if(!/^image\/(jpeg|png|webp)$/.test(file.type)){reject(new Error("Bitte nur JPG-, PNG- oder WebP-Bilder auswählen."));return}const reader=new FileReader();reader.onerror=()=>reject(new Error("Bild konnte nicht gelesen werden."));reader.onload=()=>{const image=new Image();image.onerror=()=>reject(new Error("Bild konnte nicht geöffnet werden."));image.onload=()=>{const scale=Math.min(1,1600/Math.max(image.width,image.height));const canvas=document.createElement("canvas");canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);const data=canvas.toDataURL("image/jpeg",.76);if(data.length>1400000){reject(new Error("Das Bild ist zu groß. Bitte wähle ein kleineres Bild."));return}resolve({data,preview:data})};image.src=reader.result};reader.readAsDataURL(file)});
 const open=()=>{panel.hidden=false;launcher.hidden=true;requestAnimationFrame(()=>{messages.scrollTop=messages.scrollHeight;input.focus({preventScroll:true})})},close=()=>{panel.hidden=true;launcher.hidden=false};
 launcher.addEventListener("click",open);const docsHelpButton=document.querySelector("#docs-ai-open");docsHelpButton?.addEventListener("click",e=>{e.preventDefault();input.value="Ich bin auf der Docs-Seite von Ebelu Aktuell. Bitte hilf mir Schritt für Schritt bei meinem Anliegen.";open();requestAnimationFrame(()=>{input.focus();input.setSelectionRange(input.value.length,input.value.length)})});panel.querySelector(".ebelu-ai-close").addEventListener("click",e=>{e.preventDefault();close()});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden)close()});
 fileInput.addEventListener("change",async()=>{const files=Array.from(fileInput.files||[]);fileInput.value="";if(chosenImages.length+files.length>5){alert("Du kannst höchstens 5 Bilder gleichzeitig hinzufügen.");return}try{for(const file of files)chosenImages.push(await compressImage(file));renderAttachments()}catch(err){alert(err.message||"Bild konnte nicht hinzugefügt werden.")}});
 form.addEventListener("submit",async e=>{e.preventDefault();const prompt=input.value.trim();if((!prompt&&!chosenImages.length)||send.disabled)return;const userText=prompt||"Bitte beschreibe dieses Bild.";add(userText,"user");if(chosenImages.length){const gallery=document.createElement("div");gallery.className="ebelu-ai-user-images";chosenImages.forEach(item=>{const img=document.createElement("img");img.src=item.preview;img.alt="Hochgeladenes Bild";gallery.append(img)});messages.append(gallery);messages.scrollTop=messages.scrollHeight}
 const content=[{type:"text",text:userText},...chosenImages.map(item=>({type:"image_url",image_url:{url:item.data}}))];history.push({role:"user",content:chosenImages.length?content:userText});while(history.length>8)history.shift();chosenImages=[];renderAttachments();input.value="";send.disabled=true;send.textContent="…";const pending=add("Ich schaue mir das an …","bot");try{const request=call("ai-chat",{messages:history});history[history.length-1]={role:"user",content:userText};const result=await request;if(!result.success)throw new Error(result.error||"Keine Antwort erhalten.");pending.innerHTML=renderMarkdown(result.answer);history.push({role:"assistant",content:result.answer});while(history.length>10)history.shift()}catch(err){pending.textContent=err.message||"Der KI-Assistent ist gerade nicht erreichbar."}finally{send.disabled=false;send.textContent="Senden";input.focus()}});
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


/* ===== Ebelu Aktuell: touch feedback, reveal motion and image interaction ===== */
(()=>{
 if(window.__ebeluInteractionsReady)return;window.__ebeluInteractionsReady=true;
 const reduce=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
 const haptic=(strong=false)=>{try{if(!reduce&&navigator.vibrate)navigator.vibrate(strong?[18,25,12]:10)}catch{}};
 const pressables='button,.button,.topic-card,.person,.card,.footer-links a,.admin-tab,[data-team-role],summary';
 document.addEventListener("pointerdown",e=>{
  const target=e.target.closest(pressables);if(!target)return;
  haptic(target.matches("button,.button")?false:false);
  if(target.matches("button,.button,.topic-card")){target.classList.add("ea-press-feedback");setTimeout(()=>target.classList.remove("ea-press-feedback"),180)}
  if(!target.matches("button,.button"))return;
  const rect=target.getBoundingClientRect(),size=Math.max(rect.width,rect.height)*.55;
  const ripple=document.createElement("span");ripple.className="ea-ripple";ripple.style.width=ripple.style.height=size+"px";
  ripple.style.left=(e.clientX-rect.left-size/2)+"px";ripple.style.top=(e.clientY-rect.top-size/2)+"px";
  const old= getComputedStyle(target).position;if(old==="static")target.classList.add("ea-pressable");
  target.append(ripple);setTimeout(()=>ripple.remove(),650);
 },{passive:true});
 document.addEventListener("click",e=>{if(e.target.closest("a,button,[role=button],summary"))haptic(false)});
 if(!reduce&&"IntersectionObserver"in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add("ea-visible");observer.unobserve(entry.target)}
  }),{threshold:.12,rootMargin:"0px 0px -35px 0px"});
  document.querySelectorAll("main section,.topic-card,.person,.archive-panel,.values-list>div").forEach(el=>{
   if(el.getBoundingClientRect().top>window.innerHeight*.82){el.classList.add("ea-reveal");observer.observe(el)}
  });
 }
 if(window.matchMedia?.("(hover:hover) and (pointer:fine)").matches&&!reduce){
  document.querySelectorAll(".topic-card,.person,.card").forEach(card=>{
   card.addEventListener("pointermove",e=>{
    const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    card.style.transform="perspective(850px) rotateX("+(-y*3)+"deg) rotateY("+(x*3)+"deg) translateY(-3px)";
   });
   card.addEventListener("pointerleave",()=>card.style.removeProperty("transform"));
  });
 }
 const viewer=document.createElement("div");viewer.className="ea-image-viewer";viewer.setAttribute("role","dialog");viewer.setAttribute("aria-modal","true");viewer.setAttribute("aria-label","Bildansicht");
 const large=document.createElement("img");large.alt="";const close=document.createElement("button");close.type="button";close.setAttribute("aria-label","Bildansicht schließen");close.textContent="×";viewer.append(large,close);document.body.append(viewer);
 const closeViewer=()=>{viewer.classList.remove("is-open");document.body.style.removeProperty("overflow");large.removeAttribute("src")};
 close.addEventListener("click",closeViewer);viewer.addEventListener("click",e=>{if(e.target===viewer)closeViewer()});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&viewer.classList.contains("is-open"))closeViewer()});
 document.addEventListener("click",e=>{
  const img=e.target.closest(".front-cover img,.person img,.card img");
  if(!img||!img.src||img.closest("a"))return;
  viewer.classList.add("is-open");large.src=img.currentSrc||img.src;large.alt=img.alt||"Vergrößerte Ansicht";document.body.style.overflow="hidden";haptic(true);
 });
})();


/* ===== BIG FUN: a cheeky animated newspaper that dashes across the screen ===== */
(()=>{
 if(window.__ebeluChaosReady||document.body.classList.contains("admin-page"))return;
 window.__ebeluChaosReady=true;
 const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
 const runner=document.createElement("div");runner.className="ea-chaos-runner";runner.setAttribute("role","button");runner.tabIndex=0;runner.setAttribute("aria-label","Eilmeldung anklicken für eine Überraschung");
 runner.innerHTML='<span class="ea-chaos-icon" aria-hidden="true">🗞️</span><span><strong>ACHTUNG, SCHULWELT!</strong><small>Eine Zeitung hat gerade ihren eigenen Kopf.</small></span>';
 const close=document.createElement("button");close.className="ea-chaos-close";close.type="button";close.textContent="×";close.setAttribute("aria-label","Animation schließen");runner.append(close);document.body.append(runner);
 const toast=document.createElement("div");toast.className="ea-chaos-toast";toast.setAttribute("aria-live","polite");document.body.append(toast);
 let timer=null,toastTimer=null,disabled=false;
 const jokes=["Breaking: Der Pausengong hat heute frei. Vertretung: ein sehr motivierter Toaster.","Eilmeldung: Diese Website hat gerade kurz die Kontrolle übernommen.","Sensation: Jemand hat „nur fünf Minuten“ gesagt. Es wurden 47.","Live aus dem Lehrerzimmer: Der Drucker hat wieder eigene Pläne.","Wissenschaft bestätigt: Hausaufgaben verschwinden nicht durch Anstarren."];
 const confetti=()=>{if(reduced)return;for(let i=0;i<34;i++){const p=document.createElement("i");p.className="ea-confetti";p.style.left=(Math.random()*100)+"vw";p.style.setProperty("--drift",(Math.random()*220-110)+"px");p.style.setProperty("--fall",(1.2+Math.random()*1.5)+"s");p.style.setProperty("--spin",(Math.random()*360)+"deg");p.style.background=["#0866ad","#ffdf45","#ff6b6b","#62c99a","#a78bfa"][i%5];document.body.append(p);setTimeout(()=>p.remove(),3000)}};
 const surprise=()=>{toast.textContent=jokes[Math.floor(Math.random()*jokes.length)];toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),4300);confetti();try{navigator.vibrate?.([20,30,15])}catch{}};
 const fly=()=>{if(disabled||document.hidden)return;runner.classList.remove("go");void runner.offsetWidth;runner.classList.add("go");setTimeout(()=>runner.classList.remove("go"),6000)};
 runner.addEventListener("click",e=>{if(e.target===close)return;surprise()});runner.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();surprise()}});
 close.addEventListener("click",e=>{e.stopPropagation();disabled=true;runner.classList.remove("go");clearInterval(timer)});
 if(!reduced){timer=setInterval(fly,26000);setTimeout(fly,9000)}
})();
