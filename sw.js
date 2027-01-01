const prefix='arnak:'+self.registration.scope+':', cache=prefix+'1.13.0'
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','index.html','main.mjs','pinch.mjs','saves.mjs','results.mjs','engine/scoring.mjs','style.css','layout.mjs','artwork.mjs','art-index.mjs','missing-art.mjs','base-sheets.mjs','art-zip.mjs','art-reader.mjs','engine/game-options.mjs','engine/leaders.mjs','engine/journalist.mjs','machine-ui.mjs','engine/mechanic.mjs','engine/simple-leaders.mjs','engine/paths.mjs','leader-board.mjs','press-ui.mjs','gold-art.mjs','scan.mjs','payment-picker.mjs','snake-art.mjs','engine/temples.mjs','engine/travel.mjs','engine/payments.mjs','sizes.mjs','engine/field.mjs','engine/market.mjs','engine/expedition.mjs','engine/effects.mjs','engine/encounters.mjs','engine/catalogue.mjs','engine/missing-cards.mjs','engine/missing-effects.mjs','engine/research.mjs','engine/setup.mjs','engine/cards.mjs','engine/deal.mjs','manifest.webmanifest','icon192.png','icon512.png'].map(path=>new Request(path,{cache:'reload'})))))
self.onactivate=e=>e.waitUntil((async()=>{
 for(const key of await caches.keys()) if(key.startsWith(prefix)&&key!==cache) await caches.delete(key)
 await clients.claim()
})())
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(cache).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))}
