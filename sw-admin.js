self.addEventListener("push",event=>{
 let data={};try{data=event.data?event.data.json():{}}catch{data={body:event.data?.text()||""}}
 const title=data.title||"Ebelu Aktuell";
 const options={body:data.body||"Es gibt eine neue Information für die Redaktion.",icon:"./assets/admin/android-chrome-192x192.png",badge:"./assets/admin/favicon-32x32.png",tag:data.tag||"ebelu-admin",renotify:true,data:{url:data.url||"./admin.html"}};
 event.waitUntil(self.registration.showNotification(title,options));
});
self.addEventListener("notificationclick",event=>{
 event.notification.close();
 const target=new URL(event.notification.data?.url||"./admin.html",self.registration.scope).href;
 event.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
  for(const client of list){if(client.url.startsWith(self.registration.scope)&&"focus" in client)return client.navigate(target).then(x=>x||client.focus())}
  return clients.openWindow(target);
 }));
});
