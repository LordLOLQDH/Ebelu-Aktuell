import { createClient } from "npm:@supabase/supabase-js@2";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const FUNCTION_URL = SUPABASE_URL + "/functions/v1/ebelu-api";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ORIGIN = "*";
const cors = {"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info, x-ebelu-admin-session","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store, max-age=0","Pragma":"no-cache"}});
const db=createClient(SUPABASE_URL,SERVICE,{auth:{persistSession:false,autoRefreshToken:false}});
const PUSH_VAPID_PUBLIC_KEY="BJfyFJrEQq5Pg91t6DQ5jOOFF-Kj34c55imCwzV5eLFZv7exG4zk1M2MhMfx-H6cBjt1D9Ae3n3FRO587Qbs7N4";
const PUSH_CATEGORIES=["applications","messages","voucher_requests","logins","security","issues","voucher_activity"];
async function sendAdminPush(category:string,title:string,message:string,url="./admin.html",excludeClientId="",onlyClientId=""):Promise<number>{
 try{
  const {data:rows,error}=await db.from("ebelu_push_subscriptions").select("id,subscription,client_id,categories");
  if(error)throw error;
  const targets=(rows||[]).filter((row:Record<string,unknown>)=>Array.isArray(row.categories)&&(row.categories as string[]).includes(category)&&(!excludeClientId||row.client_id!==excludeClientId)&&(!onlyClientId||row.client_id===onlyClientId));
  if(!targets.length)return 0;
  const {data:privateKey,error:keyError}=await db.rpc("ebelu_get_push_private_key");
  if(keyError||typeof privateKey!=="string"||!privateKey)throw keyError||new Error("VAPID private key missing");
  const webpush=(await import("npm:web-push@3.6.7")).default;
  webpush.setVapidDetails("mailto:ebelu-aktuell@gmx.net",PUSH_VAPID_PUBLIC_KEY,privateKey);
  let delivered=0;
  await Promise.all(targets.map(async(row:Record<string,unknown>)=>{
   try{await webpush.sendNotification(row.subscription,JSON.stringify({title,body:message,url,tag:"ebelu-"+category}),{TTL:3600});delivered++;}
   catch(error){const status=Number((error as Record<string,unknown>)?.statusCode||0);if(status===404||status===410)await db.from("ebelu_push_subscriptions").delete().eq("id",row.id);console.error("Admin push delivery failed",status,String(error).slice(0,180));}
  }));
  return delivered;
 }catch(error){console.error("Admin push error",category,String(error).slice(0,250));return -1;}
}

async function sha(s:string){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");}
function code(){return [...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,"0")).join("").toUpperCase();}
function voucherCode(){const letters="ABCDEFGHJKLMNPQRSTUVWXYZ",digits="0123456789";const bytes=crypto.getRandomValues(new Uint8Array(6));return [...bytes.slice(0,3)].map(x=>letters[x%letters.length]).join("")+"-"+[...bytes.slice(3)].map(x=>digits[x%10]).join("");}
function safeEqual(a:string,b:string){const x=new TextEncoder().encode(a),y=new TextEncoder().encode(b);if(x.length!==y.length)return false;let d=0;for(let i=0;i<x.length;i++)d|=x[i]^y[i];return d===0;}
function clientKey(req:Request){return req.headers.get("cf-connecting-ip")||req.headers.get("x-real-ip")||"unknown";}
async function createIssueTicket(issueId:string){
 const token=[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,"0")).join("");
 const {error}=await db.from("ebelu_issue_tickets").insert({token_hash:await sha(token),issue_id:issueId,expires_at:new Date(Date.now()+10*60*1000).toISOString()});
 if(error)throw new Error("Einmal-Link konnte nicht erstellt werden.");
 return FUNCTION_URL+"?ticket="+token;
}
async function limited(prefix:string,req:Request){const {data,error}=await db.rpc("ebelu_consume_rate_limit",{p_key_hash:await sha(prefix+":"+clientKey(req))});if(error){console.error("Rate limit RPC failed",error);return true;}return data===true;}
async function isAdmin(req:Request){
 const expected=Deno.env.get("EBELU_AKTUELL_PASSWORT")||"";
 const token=req.headers.get("x-ebelu-admin-session")||"";
 if(!expected||token.length<32)return false;
 const {data,error}=await db.from("ebelu_admin_sessions").select("id,password_hash,expires_at").eq("token_hash",await sha(token)).maybeSingle();
 if(error||!data)return false;
 if(data.password_hash!==await sha(expected)||new Date(data.expires_at).getTime()<=Date.now()){
  await db.from("ebelu_admin_sessions").delete().eq("id",data.id);
  return false;
 }
 return true;
}

function decodeNewsText(value:string){
 return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/&nbsp;/g," ").replace(/\s+/g," ").trim();
}
async function fetchNewsText(url:string){
 const response=await fetch(url,{headers:{"User-Agent":"EbeluAktuellBot/1.0 (school magazine news context)","Accept":"application/rss+xml, application/xml, text/html;q=0.9, */*;q=0.8"},signal:AbortSignal.timeout(4500)});
 if(!response.ok)throw new Error("Newsquelle HTTP "+response.status);
 return (await response.text()).slice(0,900000);
}
async function readRss(url:string,label:string){
 try{
  const xml=await fetchNewsText(url),items=[...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].slice(0,6);
  return label+":\n"+items.map(match=>{
   const item=match[1],field=(name:string)=>{const m=item.match(new RegExp("<"+name+"(?:\\s[^>]*)?>([\\s\\S]*?)<\/"+name+">","i"));return m?decodeNewsText(m[1]):""};
   const title=field("title"),link=field("link"),date=field("pubDate"),description=field("description");
   return title? "- "+title+(date?" ("+date+")":"")+(description?" — "+description.slice(0,350):"")+(link?"\n  Quelle: "+link:""):"";
  }).filter(Boolean).join("\n")||label+": keine Meldungen im Feed.";
 }catch(error){console.error("News feed unavailable",label,String(error));return label+": derzeit nicht abrufbar."}
}
async function readEbeluNews(){
 try{
  const html=await fetchNewsText("https://ebelu.de/news-termine/schulnews");
  const seen=new Set<string>(),items:string[]=[];
  for(const match of html.matchAll(/<a\b[^>]*href=["']([^"']*\/news-termine\/schulnews\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
   const href=match[1],title=decodeNewsText(match[2]);
   if(title.length<12||seen.has(href))continue;
   seen.add(href);
   const url=new URL(href,"https://ebelu.de").href;
   if(!url.startsWith("https://ebelu.de/"))continue;
   items.push("- "+title.slice(0,500)+"\n  Quelle: "+url);
   if(items.length>=7)break;
  }
  return "Offizielle Ebelu-Schulnews (abgerufen "+new Date().toISOString()+"):\n"+(items.join("\n")||"Keine Artikel konnten aus der Schulnews-Seite gelesen werden.")+"\nÜbersicht: https://ebelu.de/news-termine/schulnews";
 }catch(error){console.error("Ebelu news unavailable",String(error));return "Offizielle Ebelu-Schulnews: derzeit nicht abrufbar."}
}
const EBELU_STAFF=`Redaktion von Ebelu Aktuell (laut eigener Redaktionsseite):
- Adam: Initiator, Organisation und Administration; technische und organisatorische Abläufe.
- Nisa: Redaktion; Mitarbeit an Perspektiven und Inhalten.
- Emilie-Sophie: Redaktion; Themen, Texte und Gestaltung.
- Theresa: Redaktion; Ideen und redaktionelle Perspektiven.
- Jakob Sommer: betreuende Lehrkraft und Unterstützung der Schülerzeitung.

Schulleitung laut offizieller Ebelu-Seite:
- Mario Zecher: Schulleiter.
- Michael Menholz: stellvertretender Schulleiter.
- Jochen Schalt: Abteilungsleiter MINT und Sport.
- Dr. Rolf Hartkamp: Abteilungsleiter Sprachen und Gesellschaftswissenschaften.

Öffentliche Lehrkräfte-Liste des Ebelu, Schuljahr 2026/27 (Namen und Fachkürzel gemäß offizieller PDF):
Andrea Amann (MU, E); Simon Amend (D, MU); Sarah Anders (L, G, L); Harald Barrios (G, GK, GK); Regina Beckel (GK, D, L); Francesca Bello (L, I, GR); Johannes Bendl (D, PET, M); Stefanie Berg (D, E); Olivia Bernardino (E, WIWI); Florian Bischof (S, M, GEO); Lena Conrad (E, G, GK); Katharina Dargan (G, D); Nina Doll (D, S); Jan Draeger (M, PH); Birgit Ernst (D, F); Thomas Faust (L, G); Jana Fevrier (E, L, F); Björn Fuchs (M, PH); Nele Gerhard (D, MU); Maike Gerlinger (L, D, GR); Wiebke Gräf (S, F); Nina Hafemann (G, E); Dr. Rolf Hartkamp (L, G); Sara Hörsch (F, E); Stefan Joisten (PÄ, PH, M); Astrid Jordan (KR, D); Andre Kamlah (POLI, M); Theodor-Fjodor Kaßberger (GR, G, L); Karolin Köttig (M, BIO); Nicolas Kronenberg (SM, PET); Carolin Kuhn (E, ERL, ERL); Mathias Lang (D, G); Christian Linke (G, POLI, SM); Tatjana Massa-Hawa (G, EVR); Michael Menholz (E, ETH, F); Annette Mohs (E, BK); Lena Moormann-Schmitz (E, S); Christin Müller (D, E); Claudius Müller (SM, CH); Sophia Müller-Werther (D, G); Matthias Nassauer (G, MU); Uwe Neumann (D, GR, L); Sandra Niehaves (D, MU); Nicole Ott (BIO, M); Christiane Paasch (BIO, CH); Antje Peter (BK, BIO); Akshata Pingale (D); Kristina Rapp (GEO, BIO); Jochen Schalt (PH, M); Loreta Schillock (D); Sintgund Seif (G, BK); Dirk Siegel (F, MU); Jakob Sommer (PET, D); Melanie Stäb (E, M); Johannes Steymans (D, D, G); Anuschka Strasmann (BK); Kerstin Theobaldt (E, D); Dorea Wink (PET, M); Regine Winkle (G, GK, D); Mario Zecher (MU, D); Christian Zink (S, E, EK); Susan Zwißler (CH, BIO).
Die offizielle Lehrkräfte-PDF ist die maßgebliche Quelle für die Liste; Fachkürzel bei Bedarf erklären, nicht raten. Personal kann sich ändern: bei Fragen zu aktueller Zugehörigkeit die Live-Quelle prüfen. Keine privaten Kontaktdaten ausgeben oder E-Mail-Adressen ableiten.`;
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method==="GET"){
  const token=new globalThis.URL(req.url).searchParams.get("ticket")||"";
  if(!/^[a-f0-9]{64}$/.test(token))return json({error:"Dieser Einmal-Link ist ungültig."},400);
  const now=new Date().toISOString();
  const {data:ticket,error:ticketError}=await db.from("ebelu_issue_tickets").update({consumed_at:now}).eq("token_hash",await sha(token)).is("consumed_at",null).gt("expires_at",now).select("issue_id").maybeSingle();
  if(ticketError)return json({error:"Einmal-Link konnte nicht geprüft werden."},503);
  if(!ticket)return json({error:"Dieser Link wurde bereits verwendet oder ist abgelaufen."},410);
  const {data:issue,error:issueError}=await db.from("ebelu_issues").select("title,file_path").eq("id",ticket.issue_id).maybeSingle();
  if(issueError||!issue)return json({error:"Ausgabe nicht gefunden."},404);
  const {data:file,error:fileError}=await db.storage.from("ebelu-issues").download(issue.file_path);
  if(fileError||!file)return json({error:"PDF konnte nicht geladen werden."},503);
  const filename=(String(issue.title||"Ebelu-Aktuell").replace(/[^a-zA-Z0-9äöüÄÖÜß_-]+/g,"-").slice(0,80)||"Ebelu-Aktuell")+".pdf";
  return new Response(await file.arrayBuffer(),{status:200,headers:{...cors,"Content-Type":"application/pdf","Content-Disposition":'inline; filename="'+filename+'"',"Cache-Control":"no-store, max-age=0","Pragma":"no-cache","X-Content-Type-Options":"nosniff"}});
 }
 if(req.method!=="POST")return json({error:"Method not allowed"},405);
 const origin=req.headers.get("Origin");if(origin&&origin!=="https://lordlolqdh.github.io"&&origin!=="https://ebelu-aktuell.pntr.dev")return json({error:"Origin not allowed"},403);
 try{
  const len=Number(req.headers.get("Content-Length")||0);if(len>16*1024*1024)return json({error:"Datei zu groß."},413);
  const ct=req.headers.get("Content-Type")||"";let body:Record<string,unknown>={};let form:FormData|null=null;
  if(ct.includes("multipart/form-data"))form=await req.formData();else body=await req.json();
  const action=String(form?.get("action")||body.action||"");
  if(action==="admin-login"){
   const expected=Deno.env.get("EBELU_AKTUELL_PASSWORT")||"";
   if(!expected)return json({error:"Das Admin-Passwort ist auf dem Server nicht eingerichtet. Bitte das vorhandene Secret EBELU_AKTUELL_PASSWORT prüfen."},503);
   if(!safeEqual(String(body.password||""),expected))return json({error:"Das eingegebene Admin-Passwort ist falsch."},401);
   const token=code()+code();const {error}=await db.from("ebelu_admin_sessions").insert({token_hash:await sha(token),password_hash:await sha(expected),expires_at:new Date(Date.now()+36500*86400000).toISOString()});if(error)return json({error:"Anmeldung konnte nicht gespeichert werden."},500);const clientId=String(body.client_id||"");if(/^[0-9a-f-]{36}$/i.test(clientId))await sendAdminPush("logins","Neuer Admin-Login","Ein Admin hat sich auf einem anderen Gerät angemeldet.","./admin.html",clientId);return json({success:true,token});
  }
  if(action==="ai-chat"){
   if(!await limited("ai-chat",req))return json({error:"Zu viele Nachrichten. Bitte warte kurz und versuche es erneut."},429);
   const incoming=Array.isArray(body.messages)?body.messages:[];
   const messages=incoming.slice(-10).filter((m:Record<string,unknown>)=>(m.role==="user"||m.role==="assistant")&&(typeof m.content==="string"||Array.isArray(m.content))).map((m:Record<string,unknown>)=>{
    if(typeof m.content==="string")return {role:m.role,content:m.content};
    const parts=(m.content as unknown[]).filter((part:unknown)=>part&&typeof part==="object").map((part:Record<string,unknown>)=>{
     if(part.type==="text"&&typeof part.text==="string")return {type:"text",text:String(part.text).slice(0,5000)};
     if(part.type==="image_url"&&part.image_url&&typeof part.image_url==="object"){
      const url=String((part.image_url as Record<string,unknown>).url||"");
      if(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(url)&&url.length<=1500000)return {type:"image_url",image_url:{url}};
     }
     return null;
    }).filter(Boolean);
    return {role:m.role,content:parts};
   });
   if(!messages.length||messages[messages.length-1].role!=="user")return json({error:"Bitte gib zuerst eine Frage ein."},400);
   const lastContent=messages[messages.length-1].content;
   const lastText=typeof lastContent==="string"?lastContent:lastContent.filter((p:Record<string,unknown>)=>p.type==="text").map((p:Record<string,unknown>)=>p.text).join(" ");
   const hasImages=Array.isArray(lastContent)&&lastContent.some((p:Record<string,unknown>)=>p.type==="image_url");
   if(lastText.trim().length<2&&!hasImages)return json({error:"Bitte gib eine Frage ein oder lade ein Bild hoch."},400);
   const imageCount=messages.reduce((n:number,m:Record<string,unknown>)=>n+(Array.isArray(m.content)?m.content.filter((p:Record<string,unknown>)=>p.type==="image_url").length:0),0);
   if(imageCount>5)return json({error:"Bitte lade höchstens 5 Bilder pro Anfrage hoch."},400);
   const {data:recentIssues}=await db.from("ebelu_issues").select("title,edition_number,description").eq("published",true).order("edition_number",{ascending:false}).limit(12);
   const issueContext=(recentIssues||[]).map((i:Record<string,unknown>)=>"Ausgabe "+i.edition_number+": "+i.title+" – "+(i.description||"Keine Beschreibung")).join("\n");
   const [schoolNews,germanNews,worldNews]=await Promise.all([
    readEbeluNews(),
    readRss("https://www.tagesschau.de/infoservices/alle-meldungen-100~rss2.xml","Tagesschau – Deutschland und Nachrichten"),
    readRss("https://feeds.bbci.co.uk/news/world/rss.xml","BBC News – Welt")
   ]);
   const liveNewsContext=[schoolNews,germanNews,worldNews].join("\n\n");
   const system="Du bist der freundliche, gut informierte KI-Assistent von Ebelu Aktuell, einer Schülerzeitung am Eberhard-Ludwigs-Gymnasium (Ebelu) in Stuttgart. Antworte auf Deutsch, verständlich, freundlich und altersgerecht. Hilf bei Schulthemen, erkläre Begriffe und unterstütze beim Lernen, ohne Hausaufgaben nur stumpf zu erledigen. Wenn Bilder angehängt sind, analysiere sie sorgfältig und beschreibe nur, was tatsächlich erkennbar ist.\n\nDu kennst die unten aufgeführte Redaktion, betreuende Lehrkraft, Schulleitung und die öffentlich veröffentlichte Lehrkräfte-Liste des Schuljahrs 2026/27. Nutze diese Informationen für Fragen zu Personen, Rollen und Fächern. Unterscheide die Schülerzeitungsredaktion klar von der Lehrerschaft. Behaupte nicht, dass du Personen persönlich kennst. Die Lehrkräfte-Liste kann sich ändern; bei Zweifeln auf die offizielle Quelle verweisen. Gib keine privaten Kontaktdaten preis und leite keine E-Mail-Adressen ab.\n\nDu erhältst bei jeder Anfrage aktuelle Meldungen aus der offiziellen Ebelu-Schulnews-Seite, von Tagesschau und BBC World. Nutze sie bei Fragen nach aktuellen Neuigkeiten, Weltgeschehen, Schulereignissen und Themenideen. Wenn es passt, weise auch von dir aus kurz auf eine relevante aktuelle Meldung hin, aber lenke nicht jede Unterhaltung auf Nachrichten um. Nenne bei aktuellen Nachrichten immer Datum, Quelle und einen direkten Link. Trenne bestätigte Fakten von Einordnung und Unsicherheit. Die Feeds liefern meist nur Überschriften und Kurzbeschreibungen: gib nicht vor, den vollständigen Artikel gelesen zu haben. Wenn eine Quelle nicht abrufbar ist, sage das offen. Erfinde keine aktuellen Nachrichten. Bei politischen Themen neutral bleiben und unterschiedliche belegte Perspektiven fair darstellen.\n\nBei Fragen zu Ebelu Aktuell darfst du veröffentlichte Ausgaben nur anhand der unten aufgeführten Ausgaben-Metadaten beschreiben; du hast keinen Zugriff auf vollständige PDF-Artikel. Erfinde keine Artikel, Termine, Personen oder Schulregeln. Wenn du etwas nicht weißt, sage es offen und verweise auf die Redaktion. Gib keine privaten Daten von Schülern preis. Bei persönlichen Krisen oder Gefahren verweise auf eine vertrauenswürdige erwachsene Person.\n\n"+EBELU_STAFF+"\n\nBekannte veröffentlichte Ausgaben:\n"+(issueContext||"Noch keine veröffentlichten Ausgaben verfügbar.")+"\n\nAktuelle Nachrichtenquellen (live bei dieser Anfrage abgerufen; Stand "+new Date().toISOString()+"):\n"+liveNewsContext;
   const providers=[
    {name:"Groq",key:Deno.env.get("GROQ-EBELU")||Deno.env.get("GROQ_EBELU")||"",url:"https://api.groq.com/openai/v1/chat/completions",model:hasImages?"qwen/qwen3.8-27b":"openai/gpt-oss-120b"},
    {name:"OpenRouter",key:Deno.env.get("OPENROUTER_EBELU")||"",url:"https://openrouter.ai/api/v1/chat/completions",model:Deno.env.get("OPENROUTER_EBELU_MODEL")||"meta-llama/llama-3.3-70b-instruct"},
    {name:"Cerebras",key:Deno.env.get("CEREBRAS_EBELU")||"",url:"https://api.cerebras.ai/v1/chat/completions",model:Deno.env.get("CEREBRAS_EBELU_MODEL")||"llama-3.3-70b"},
    {name:"Together",key:Deno.env.get("TOGETHER_EBELU")||"",url:"https://api.together.xyz/v1/chat/completions",model:Deno.env.get("TOGETHER_EBELU_MODEL")||"meta-llama/Llama-3.3-70B-Instruct-Turbo"}
   ].filter(p=>p.key);
   if(!providers.length)return json({error:"Kein KI-Anbieter ist konfiguriert. Bitte mindestens GROQ-EBELU oder einen Backup-Key hinterlegen."},503);
   const failures:string[]=[];
   for(const provider of providers){
    if(hasImages&&provider.name!=="Groq")continue;
    try{
     const response=await fetch(provider.url,{method:"POST",headers:{"Authorization":"Bearer "+provider.key,"Content-Type":"application/json"},body:JSON.stringify({model:provider.model,messages:[{role:"system",content:system},...messages],max_tokens:2400,temperature:0.5}),signal:AbortSignal.timeout(45000)});
     if(!response.ok){const detail=await response.text();console.error("AI provider failure",provider.name,response.status,detail.slice(0,300));failures.push(provider.name+": HTTP "+response.status);continue;}
     const result=await response.json();const answer=result?.choices?.[0]?.message?.content;
     if(typeof answer!=="string"||!answer.trim()){failures.push(provider.name+": empty response");continue;}
     return json({success:true,answer:answer.trim(),provider:provider.name});
    }catch(err){console.error("AI provider error",provider.name,String(err));failures.push(provider.name+": network/timeout");}
   }
   if(hasImages)return json({error:"Die Bildanalyse ist gerade nicht verfügbar. Bitte versuche es später erneut."},503);
   const configured=providers.map(p=>p.name);const missing=["OpenRouter","Cerebras","Together"].filter(n=>!configured.includes(n));return json({error:"Alle konfigurierten KI-Anbieter sind fehlgeschlagen. Versucht: "+(configured.join(", ")||"keine")+". Nicht eingerichtet: "+(missing.join(", ")||"keine")+". Backup-Anbieter benötigen ihre API-Secrets in Supabase."},502);
  }
  if(action==="issue-open"){
   if(!await limited("issue",req))return json({error:"Zu viele Versuche. Bitte später erneut versuchen."},429);
   const c=String(body.code||"").trim().toUpperCase();
   const issueId=String(body.issue_id||"").trim();
   if(!/^[0-9a-f-]{36}$/i.test(issueId))return json({error:"Ausgabe nicht gefunden."},400);
   const {data:issue}=await db.from("ebelu_issues").select("id,title").eq("published",true).eq("id",issueId).maybeSingle();
   if(!issue)return json({error:"Diese Ausgabe ist nicht veröffentlicht oder wurde nicht gefunden."},404);
   if(/^[A-Z]{3}-[0-9]{3}$/.test(c)){
    const token=[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,"0")).join("");
    const tokenHash=await sha(token);
    const {error:ticketError}=await db.from("ebelu_issue_tickets").insert({token_hash:tokenHash,issue_id:issue.id,expires_at:new Date(Date.now()+10*60*1000).toISOString()});
    if(ticketError)return json({error:"Einmal-Link konnte nicht erstellt werden."},503);
    const {data:redeemed,error:redeemError}=await db.from("ebelu_vouchers").update({redeemed_at:new Date().toISOString(),redeemed_by:issue.id}).eq("code_hash",await sha(c)).is("redeemed_at",null).is("revoked_at",null).select("id").maybeSingle();
    if(redeemError||!redeemed){await db.from("ebelu_issue_tickets").delete().eq("token_hash",tokenHash);if(redeemError)return json({error:"Gutschein konnte nicht geprüft werden."},503);return json({error:"Gutschein bereits verwendet, gesperrt oder ungültig. Jeder Gutschein kann nur eine Ausgabe einmalig freischalten."},409);}
    await db.from("ebelu_audit_log").insert({actor:null,action:"voucher_redeemed_for_issue",target_id:issue.id});
    await sendAdminPush("voucher_activity","Gutschein eingelöst","Ein Gutschein hat eine Ausgabe freigeschaltet.","./admin.html");
    return json({title:issue.title,url:FUNCTION_URL+"?ticket="+token,expiresIn:600,access:"voucher"});
   }
   if(!/^[A-F0-9]{24}$/.test(c))return json({error:"Bitte einen gültigen Zugangscode oder Gutschein im Format ABC-123 eingeben."},400);
   const {data:matched}=await db.from("ebelu_issues").select("id").eq("code_hash",await sha(c)).eq("published",true).eq("id",issueId).maybeSingle();
   if(!matched)return json({error:"Code ungültig oder Ausgabe nicht freigegeben."},404);
   const ticketUrl=await createIssueTicket(issue.id);
   return json({title:issue.title,url:ticketUrl,expiresIn:600,access:"issue-code"});
  }
  if(action==="contact-submit"){
   if(!await limited("contact",req))return json({error:"Zu viele Nachrichten. Bitte später erneut versuchen."},429);
   const name=String(body.name||"").trim(),email=String(body.email||"").trim(),subject=String(body.subject||"").trim(),message=String(body.message||"").trim();
   if(name.length<2||name.length>80||!/^\S+@\S+\.\S+$/.test(email)||email.length>254||subject.length<2||subject.length>120||message.length<10||message.length>3000)return json({error:"Bitte überprüfe deine Angaben."},400);
   if(String(body.website||"").trim())return json({success:true,message:"Nachricht erhalten."});
   const {error}=await db.from("ebelu_contact_messages").insert({name,email,subject,message});
   if(error)return json({error:"Nachricht konnte nicht gespeichert werden. Bitte später erneut versuchen."},503);
   await sendAdminPush("messages","Neue Kontaktanfrage","Eine neue Nachricht ist bei Ebelu Aktuell eingegangen.","./admin.html");
   return json({success:true,message:"Danke! Deine Nachricht wurde an die Redaktion übermittelt."},201);
  }
  if(action==="team-application-submit"){
   if(!await limited("team-application",req))return json({error:"Zu viele Bewerbungen. Bitte später erneut versuchen."},429);
   const name=String(body.name||"").trim(),email=String(body.email||"").trim(),school_class=String(body.school_class||"").trim(),role=String(body.role||"").trim(),motivation=String(body.motivation||"").trim();
   if(name.length<2||name.length>100||!/^\S+@\S+\.\S+$/.test(email)||email.length>254||school_class.length>40||!["editor","member"].includes(role)||motivation.length<10||motivation.length>1500)return json({error:"Bitte überprüfe deine Angaben."},400);
   if(String(body.website||"").trim())return json({success:true,message:"Bewerbung erhalten."});
   const {error}=await db.from("ebelu_team_applications").insert({name,email,school_class,role,motivation});
   if(error)return json({error:"Bewerbung konnte nicht gespeichert werden. Bitte später erneut versuchen."},503);
   await sendAdminPush("applications",role==="editor"?"Neue Redakteursbewerbung":"Neue Mitgliedsbewerbung","Eine neue Bewerbung ist eingegangen.","./admin.html");
   return json({success:true,message:"Danke! Deine Bewerbung wurde an die Redaktion übermittelt und wird dort geprüft."},201);
  }
  if(action==="voucher-request-submit"){
   if(!await limited("voucher-request",req))return json({error:"Zu viele Gutscheinanfragen. Bitte später erneut versuchen."},429);
   const name=String(body.name||"").trim(),email=String(body.email||"").trim(),reason=String(body.reason||"").trim();
   if(name.length<2||name.length>80||!/^\S+@\S+\.\S+$/.test(email)||email.length>254||reason.length<5||reason.length>1000)return json({error:"Bitte überprüfe deine Angaben."},400);
   if(String(body.website||"").trim())return json({success:true,message:"Anfrage erhalten."});
   const {error}=await db.from("ebelu_voucher_requests").insert({name,email,reason});
   if(error)return json({error:"Gutscheinanfrage konnte nicht gespeichert werden."},503);
   await sendAdminPush("voucher_requests","Neue Gutscheinanfrage","Eine neue Gutscheinanfrage wartet auf Prüfung.","./admin.html");
   return json({success:true,message:"Deine Gutscheinanfrage wurde an die Redaktion gesendet. Du erhältst nach Prüfung eine Rückmeldung."},201);
  }
  if(action==="voucher-redeem"){
   return json({error:"Bitte wähle zuerst eine veröffentlichte Ausgabe aus und gib den Gutschein direkt auf deren Seite ein. So wird genau diese eine Ausgabe freigeschaltet."},400);
  }
  if(action==="issues-public-list"){
   const {data,error}=await db.from("ebelu_issues").select("id,title,edition_number,description,created_at,file_path").eq("published",true).order("edition_number",{ascending:false});
   if(error)return json({error:"Ausgaben konnten nicht geladen werden."},500);
   const issues=await Promise.all((data||[]).map(async issue=>{
    const {data:signed}=await db.storage.from("ebelu-issues").createSignedUrl(issue.file_path,3600);
    return {id:issue.id,title:issue.title,edition_number:issue.edition_number,description:issue.description,created_at:issue.created_at,previewUrl:signed?.signedUrl||null};
   }));
   return json({issues});
  }

  if(action==="public-people"){
   const {data,error}=await db.from("ebelu_people").select("id,category,name,role_title,description,photo_path,sort_order").eq("is_active",true).order("sort_order",{ascending:true}).order("name",{ascending:true});
   if(error)return json({error:"Teamdaten konnten nicht geladen werden."},500);
   return json({people:(data||[]).map(p=>({...p,photo_url:p.photo_path?db.storage.from("ebelu-people").getPublicUrl(p.photo_path).data.publicUrl:null}))});
  }
  if(action==="admin-logout"){const token=req.headers.get("x-ebelu-admin-session")||"";if(token)await db.from("ebelu_admin_sessions").delete().eq("token_hash",await sha(token));return json({success:true});}
  if(!await isAdmin(req))return json({error:"Admin-Anmeldung erforderlich."},401);
  if(action==="admin-push-status"){
   const clientId=String(body.client_id||"");if(!/^[0-9a-f-]{36}$/i.test(clientId))return json({error:"Ungültige Gerätekennung."},400);
   const {data,error}=await db.from("ebelu_push_subscriptions").select("categories").eq("client_id",clientId).limit(1).maybeSingle();
   if(error)return json({error:"Benachrichtigungsstatus konnte nicht geladen werden."},500);
   return json({enabled:!!data,categories:data?.categories||[]});
  }
  if(action==="admin-push-subscribe"){
   const clientId=String(body.client_id||""),subscription=body.subscription as Record<string,unknown>,categories=Array.isArray(body.categories)?body.categories.filter((x:unknown)=>PUSH_CATEGORIES.includes(String(x))):PUSH_CATEGORIES;
   const endpoint=String(subscription?.endpoint||""),keys=subscription?.keys as Record<string,unknown>;
   if(!/^[0-9a-f-]{36}$/i.test(clientId)||!/^https:\/\//.test(endpoint)||!keys||typeof keys.p256dh!=="string"||typeof keys.auth!=="string" )return json({error:"Push-Abonnement ist ungültig."},400);
   const {error}=await db.from("ebelu_push_subscriptions").upsert({endpoint,subscription,client_id:clientId,categories,user_agent:String(body.user_agent||"").slice(0,300),updated_at:new Date().toISOString()},{onConflict:"endpoint"});
   if(error)return json({error:"Benachrichtigungen konnten nicht aktiviert werden."},500);
   return json({success:true,categories});
  }
  if(action==="admin-push-preferences"){
   const clientId=String(body.client_id||""),categories=Array.isArray(body.categories)?body.categories.filter((x:unknown)=>PUSH_CATEGORIES.includes(String(x))):[];
   if(!/^[0-9a-f-]{36}$/i.test(clientId))return json({error:"Ungültige Gerätekennung."},400);
   const {error}=await db.from("ebelu_push_subscriptions").update({categories,updated_at:new Date().toISOString()}).eq("client_id",clientId);
   if(error)return json({error:"Einstellungen konnten nicht gespeichert werden."},500);
   return json({success:true,categories});
  }
  if(action==="admin-push-unsubscribe"){
   const clientId=String(body.client_id||""),endpoint=String(body.endpoint||"");
   if(!/^[0-9a-f-]{36}$/i.test(clientId))return json({error:"Ungültige Gerätekennung."},400);
   let query=db.from("ebelu_push_subscriptions").delete().eq("client_id",clientId);if(endpoint)query=query.eq("endpoint",endpoint);
   const {error}=await query;if(error)return json({error:"Gerät konnte nicht abgemeldet werden."},500);
   return json({success:true});
  }
  if(action==="admin-push-test"){
   const clientId=String(body.client_id||"");if(!/^[0-9a-f-]{36}$/i.test(clientId))return json({error:"Ungültige Gerätekennung."},400);
   const delivered=await sendAdminPush("security","Testbenachrichtigung","Deine Ebelu-Admin-Benachrichtigungen funktionieren.","./admin.html","",clientId);
   if(delivered<0)return json({error:"Der Push-Dienst konnte die Testnachricht nicht zustellen. Bitte später erneut versuchen."},503);
   if(!delivered)return json({error:"Für dieses Gerät sind keine Testmeldungen aktiviert. Prüfe die Auswahl „Sicherheit & Testmeldungen“."},404);
   return json({success:true,delivered});
  }

  if(action==="admin-team-applications"){
   const {data,error}=await db.from("ebelu_team_applications").select("id,name,email,school_class,role,motivation,status,created_at,processed_at").order("created_at",{ascending:false}).limit(100);
   if(error)return json({error:"Bewerbungen konnten nicht geladen werden."},500);
   return json({applications:data||[]});
  }
  if(action==="admin-team-application-process"){
   const id=String(body.id||""),status=String(body.status||"");
   if(!/^[0-9a-f-]{36}$/i.test(id)||!["accepted","rejected"].includes(status))return json({error:"Ungültige Angaben."},400);
   const {data:application,error:readError}=await db.from("ebelu_team_applications").select("id,name,email,school_class,role,status").eq("id",id).maybeSingle();
   if(readError||!application)return json({error:"Bewerbung nicht gefunden."},404);
   if(application.status!=="pending")return json({error:"Diese Bewerbung wurde bereits bearbeitet."},409);
   if(status==="accepted"){
    const category=application.role==="editor"?"editor":"member";
    const personId=crypto.randomUUID();
    const {error:personError}=await db.from("ebelu_people").insert({id:personId,category,name:application.name,role_title:category==="editor"?"Redakteur":"Mitglied",description:"",private_email:application.email,private_phone:null,sort_order:100,is_active:true,photo_path:null});
    if(personError)return json({error:"Person konnte nicht ins Team übernommen werden. Die Bewerbung bleibt erhalten."},500);
    const {error:deleteError}=await db.from("ebelu_team_applications").delete().eq("id",id).eq("status","pending");
    if(deleteError){
     await db.from("ebelu_people").delete().eq("id",personId);
     return json({error:"Person konnte nicht übernommen werden. Die Bewerbung bleibt erhalten."},500);
    }
    await db.from("ebelu_audit_log").insert({actor:null,action:"team_application_accepted_person_created",target_id:personId});
    return json({success:true,status:"accepted",person_id:personId,removed:true});
   }
   const {error:updateError}=await db.from("ebelu_team_applications").update({status:"rejected",processed_at:new Date().toISOString()}).eq("id",id).eq("status","pending");
   if(updateError)return json({error:"Bewerbung konnte nicht abgelehnt werden."},500);
   await db.from("ebelu_audit_log").insert({actor:null,action:"team_application_rejected",target_id:id});
   return json({success:true,status:"rejected"});
  }
  if(action==="admin-team-application-delete"){
   const id=String(body.id||"");
   if(!/^[0-9a-f-]{36}$/i.test(id))return json({error:"Ungültige Bewerbungs-ID."},400);
   const {error}=await db.from("ebelu_team_applications").delete().eq("id",id);
   if(error)return json({error:"Bewerbung konnte nicht gelöscht werden."},500);
   return json({success:true});
  }
  if(action==="admin-people-list"){
   const {data,error}=await db.from("ebelu_people").select("*").order("sort_order",{ascending:true}).order("name",{ascending:true});
   if(error)return json({error:"Personen konnten nicht geladen werden."},500);
   return json({people:data||[]});
  }
  if(action==="admin-person-save"){
   const value=(key:string)=>String(form?.get(key)??body[key]??"").trim();
   const id=value("id"),category=value("category"),name=value("name"),role_title=value("role_title"),description=value("description");
   const private_email=value("private_email"),private_phone=value("private_phone"),sort_order=Number(value("sort_order")||100),is_active=value("is_active")!=="false";
   if(!["editor","teacher","member"].includes(category)||name.length<2||name.length>100||role_title.length>160||description.length>2000||!Number.isInteger(sort_order)||sort_order<0||sort_order>9999)return json({error:"Bitte prüfe Name, Kategorie und Eingaben."},400);
   if(private_email&&(!/^\S+@\S+\.\S+$/.test(private_email)||private_email.length>254))return json({error:"Die private E-Mail-Adresse ist ungültig."},400);
   if(private_phone.length>40)return json({error:"Die Telefonnummer ist zu lang."},400);
   if(id&&!/^[0-9a-f-]{36}$/i.test(id))return json({error:"Ungültige Personen-ID."},400);
   const personId=id||crypto.randomUUID();
   const {data:old}=id?await db.from("ebelu_people").select("photo_path").eq("id",id).maybeSingle():{data:null};
   const previousPhoto=old?.photo_path||null;let photo_path=previousPhoto;
   if(value("remove_photo")==="true")photo_path=null;
   const file=form?.get("photo");
   if(file instanceof File&&file.size>0){
    if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>5*1024*1024)return json({error:"Bitte ein JPG-, PNG- oder WebP-Bild bis 5 MB wählen."},400);
    const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg",path=personId+"/"+crypto.randomUUID()+"."+ext;
    const {error:uploadError}=await db.storage.from("ebelu-people").upload(path,new Uint8Array(await file.arrayBuffer()),{contentType:file.type,upsert:false});
    if(uploadError)return json({error:"Foto konnte nicht hochgeladen werden."},500);
    photo_path=path;
   }
   const payload={category,name,role_title,description,private_email:private_email||null,private_phone:private_phone||null,sort_order,is_active,photo_path,updated_at:new Date().toISOString()};
   const result=id?await db.from("ebelu_people").update(payload).eq("id",id).select("*").single():await db.from("ebelu_people").insert({...payload,id:personId}).select("*").single();
   if(result.error){if(photo_path&&photo_path!==previousPhoto)await db.storage.from("ebelu-people").remove([photo_path]);return json({error:"Person konnte nicht gespeichert werden."},500);}
   if(previousPhoto&&previousPhoto!==photo_path)await db.storage.from("ebelu-people").remove([previousPhoto]);
   await db.from("ebelu_audit_log").insert({actor:null,action:id?"person_updated":"person_created",target_id:personId});
   return json({success:true,person:result.data});
  }
  if(action==="admin-person-delete"){
   const id=String(body.id||"");if(!/^[0-9a-f-]{36}$/i.test(id))return json({error:"Ungültige Personen-ID."},400);
   const {data:person,error:readError}=await db.from("ebelu_people").select("photo_path").eq("id",id).maybeSingle();
   if(readError||!person)return json({error:"Person nicht gefunden."},404);
   if(person.photo_path)await db.storage.from("ebelu-people").remove([person.photo_path]);
   const {error}=await db.from("ebelu_people").delete().eq("id",id);
   if(error)return json({error:"Person konnte nicht gelöscht werden."},500);
   await db.from("ebelu_audit_log").insert({actor:null,action:"person_deleted",target_id:id});
   return json({success:true});
  }
  if(action==="admin-voucher-requests"){
   const {data,error}=await db.from("ebelu_voucher_requests").select("id,name,email,reason,status,created_at").order("created_at",{ascending:false}).limit(100);
   if(error)return json({error:"Gutscheinanfragen konnten nicht geladen werden."},500);
   return json({requests:data});
  }
  if(action==="admin-voucher-request-process"){
   const id=String(body.id||""),decision=String(body.decision||"");
   if(!/^[0-9a-f-]{36}$/i.test(id)||!["approve","reject"].includes(decision))return json({error:"Ungültige Angaben."},400);
   const {data:request,error:re}=await db.from("ebelu_voucher_requests").select("id,status").eq("id",id).maybeSingle();
   if(re||!request)return json({error:"Anfrage nicht gefunden."},404);
   if(request.status!=="pending")return json({error:"Diese Anfrage wurde bereits bearbeitet."},409);
   if(decision==="reject"){
    const {error}=await db.from("ebelu_voucher_requests").update({status:"rejected",processed_at:new Date().toISOString()}).eq("id",id).eq("status","pending");
    if(error)return json({error:"Anfrage konnte nicht abgelehnt werden."},500);
    return json({success:true,status:"rejected"});
   }
   const voucherCodeValue=voucherCode();
   const {data:voucher,error:ve}=await db.from("ebelu_vouchers").insert({code_hash:await sha(voucherCodeValue)}).select("id").single();
   if(ve||!voucher)return json({error:"Gutschein konnte nicht erstellt werden."},500);
   const {error:ue}=await db.from("ebelu_voucher_requests").update({status:"approved",voucher_id:voucher.id,processed_at:new Date().toISOString()}).eq("id",id).eq("status","pending");
   if(ue){await db.from("ebelu_vouchers").update({revoked_at:new Date().toISOString()}).eq("id",voucher.id);return json({error:"Anfrage konnte nicht abgeschlossen werden."},500);}
   await db.from("ebelu_audit_log").insert({actor:null,action:"voucher_request_approved",target_id:id});
   return json({success:true,status:"approved",code:voucherCodeValue});
  }
  if(action==="admin-messages"){
   const {data,error}=await db.from("ebelu_contact_messages").select("id,name,email,subject,message,status,created_at").order("created_at",{ascending:false}).limit(100);
   if(error)return json({error:"Nachrichten konnten nicht geladen werden."},500);
   return json({messages:data});
  }
  if(action==="admin-message-status"){
   const id=String(body.id||""),status=String(body.status||"");
   if(!/^[0-9a-f-]{36}$/i.test(id)||!["read","closed"].includes(status))return json({error:"Ungültige Angaben."},400);
   const {data,error}=await db.from("ebelu_contact_messages").update({status}).eq("id",id).select("id,status").maybeSingle();
   if(error||!data)return json({error:"Status konnte nicht geändert werden."},404);
   return json({message:data});
  }
  if(action==="admin-list"){
   const [{data:issues,error:ie},{data:vouchers,error:ve}]=await Promise.all([
    db.from("ebelu_issues").select("id,title,edition_number,description,published,created_at").order("edition_number",{ascending:false}),
    db.from("ebelu_vouchers").select("id,redeemed_at,revoked_at,created_at").order("created_at",{ascending:false}).limit(200)
   ]);
   if(ie||ve)return json({error:"Verwaltungsdaten konnten nicht geladen werden."},500);
   return json({issues,vouchers});
  }
  if(action==="admin-upload"&&form){
   const title=String(form.get("title")||"").trim(),edition=Number(form.get("edition_number")),description=String(form.get("description")||"").trim(),file=form.get("pdf");
   if(title.length<2||title.length>120||!Number.isInteger(edition)||edition<1||description.length>1000||!(file instanceof File))return json({error:"Angaben bitte prüfen."},400);
   if(file.type!=="application/pdf"||file.size<8||file.size>15*1024*1024)return json({error:"Nur PDF-Dateien bis 15 MB."},400);
   const bytes=new Uint8Array(await file.arrayBuffer());if(new TextDecoder().decode(bytes.slice(0,5))!=="%PDF-")return json({error:"Ungültige PDF-Datei."},400);
   const id=crypto.randomUUID(),path=id+".pdf",access=code();
   const {error:up}=await db.storage.from("ebelu-issues").upload(path,bytes,{contentType:"application/pdf",upsert:false});
   if(up)return json({error:"Upload fehlgeschlagen."},500);
   const {data,error}=await db.from("ebelu_issues").insert({id,title,edition_number:edition,description,file_path:path,code_hash:await sha(access),published:false}).select("id,title,edition_number").single();
   if(error){await db.storage.from("ebelu-issues").remove([path]);return json({error:"Ausgabe konnte nicht gespeichert werden. Nummer eventuell vergeben."},409);}
   await db.from("ebelu_audit_log").insert({actor:null,action:"issue_uploaded",target_id:id});
   return json({issue:data,accessCode:access},201);
  }
  if(action==="admin-issue-delete"){const id=String(body.id||"");if(!/^[0-9a-f-]{36}$/i.test(id))return json({error:"Ungültige Ausgabe."},400);const {data:issue,error:readError}=await db.from("ebelu_issues").select("id,file_path").eq("id",id).maybeSingle();if(readError||!issue)return json({error:"Ausgabe nicht gefunden."},404);const {error:removeError}=await db.storage.from("ebelu-issues").remove([issue.file_path]);if(removeError)return json({error:"PDF konnte nicht gelöscht werden."},500);const {error}=await db.from("ebelu_issues").delete().eq("id",id);if(error)return json({error:"Ausgabe konnte nicht gelöscht werden."},500);await db.from("ebelu_audit_log").insert({actor:null,action:"issue_deleted",target_id:id});return json({success:true});}
  if(action==="admin-publish"){
   const id=String(body.id||""),published=body.published===true;
   const {data,error}=await db.from("ebelu_issues").update({published}).eq("id",id).select("id,published,title,edition_number").maybeSingle();
   if(error||!data)return json({error:"Status konnte nicht geändert werden."},404);
   await db.from("ebelu_audit_log").insert({actor:null,action:published?"issue_published":"issue_unpublished",target_id:id});
   if(published)await sendAdminPush("issues","Ausgabe veröffentlicht","Ausgabe "+data.edition_number+" – "+data.title+" ist jetzt online.","./admin.html");
   return json({issue:data});
  }
  if(action==="admin-voucher"){
   const c=voucherCode();const {data,error}=await db.from("ebelu_vouchers").insert({code_hash:await sha(c)}).select("id").single();
   if(error||!data)return json({error:"Gutschein konnte nicht erstellt werden."},500);
   await db.from("ebelu_audit_log").insert({actor:null,action:"voucher_created",target_id:data.id});
   return json({id:data.id,code:c,created_at:new Date().toISOString()},201);
  }
  if(action==="admin-voucher-delete"){const id=String(body.id||"");if(!/^[0-9a-f-]{36}$/i.test(id))return json({error:"Ungültiger Gutschein."},400);await db.from("ebelu_voucher_requests").update({voucher_id:null}).eq("voucher_id",id);const {data,error}=await db.from("ebelu_vouchers").delete().eq("id",id).select("id").maybeSingle();if(error||!data)return json({error:"Gutschein konnte nicht gelöscht werden."},500);await db.from("ebelu_audit_log").insert({actor:null,action:"voucher_deleted",target_id:id});return json({success:true});}
  if(action==="admin-voucher-revoke"){
   const id=String(body.id||"");if(!/^[0-9a-f-]{36}$/i.test(id))return json({error:"Ungültige Gutschein-ID."},400);
   const {data,error}=await db.from("ebelu_vouchers").update({revoked_at:new Date().toISOString()}).eq("id",id).is("redeemed_at",null).is("revoked_at",null).select("id").maybeSingle();
   if(error)return json({error:"Gutschein konnte nicht gesperrt werden."},500);
   if(!data)return json({error:"Gutschein ist bereits eingelöst, gesperrt oder existiert nicht."},409);
   await db.from("ebelu_audit_log").insert({actor:null,action:"voucher_revoked",target_id:id});
   return json({success:true});
  }
  return json({error:"Unbekannte Aktion."},400);
 }catch{return json({error:"Anfrage konnte nicht verarbeitet werden."},400);}
});