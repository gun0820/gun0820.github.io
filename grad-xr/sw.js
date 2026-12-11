/* 畢業製作｜頭顯 App 離線快取（由 build_pwa.py 填入版本與檔案清單） */
var CACHE='grad-xr-v9-20261212-hide';
var FILES=["index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "three.min.js", "furniture_tw90.js", "rock_web3.mp4", "rock_music_loop.m4a", "model/boulder_01/boulder_01.wasm", "model/boulder_01/boulder_01_2k.gltf", "model/boulder_01/textures/boulder_01_arm_2k.jpg", "model/boulder_01/textures/boulder_01_diff_2k.jpg", "model/boulder_01/textures/boulder_01_nor_gl_2k.jpg", "model/namaqualand_boulder_03/namaqualand_boulder_03.wasm", "model/namaqualand_boulder_03/namaqualand_boulder_03_2k.gltf", "model/namaqualand_boulder_03/textures/namaqualand_boulder_03_arm_2k.jpg", "model/namaqualand_boulder_03/textures/namaqualand_boulder_03_diff_2k.jpg", "model/namaqualand_boulder_03/textures/namaqualand_boulder_03_nor_gl_2k.jpg"];

self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(FILES.map(function(f){
      return fetch(f,{cache:'reload'}).then(function(r){ if(r.ok) return c.put(f,r); });
    }));
  }).then(function(){return self.skipWaiting();}));
});

self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k.indexOf('grad-xr-')===0&&k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});

/* 影片會用分段讀取（Range），快取裡是完整檔，這裡切出對應的一段回傳 */
function rangeResponse(req,resp){
  return resp.arrayBuffer().then(function(buf){
    var m=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range')||'');
    var size=buf.byteLength,start=m&&m[1]?+m[1]:0,end=m&&m[2]?+m[2]:size-1;
    if(end>=size)end=size-1;
    return new Response(buf.slice(start,end+1),{status:206,statusText:'Partial Content',headers:{
      'Content-Type':resp.headers.get('Content-Type')||'video/mp4',
      'Content-Range':'bytes '+start+'-'+end+'/'+size,
      'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
  });
}

self.addEventListener('fetch',function(e){
  var req=e.request; if(req.method!=='GET')return;
  var url=new URL(req.url); if(url.origin!==location.origin)return;
  /* 頁面本身先走網路（有網路就拿最新版），斷線才用快取 */
  if(req.mode==='navigate'){
    /* no-store：GitHub Pages 會讓瀏覽器快取頁面 10 分鐘，不略過的話剛更新的版本會讀到舊頁（12-12 頭顯實測發生過） */
    e.respondWith(fetch(req.url,{cache:'no-store'}).then(function(r){
      if(r.ok){var cp=r.clone();caches.open(CACHE).then(function(c){c.put('index.html',cp);});}
      return r;
    }).catch(function(){return caches.match('index.html',{ignoreSearch:true});}));
    return;
  }
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(req,{ignoreSearch:true}).then(function(hit){
      if(hit) return req.headers.has('range')?rangeResponse(req,hit):hit;
      return fetch(req).then(function(r){
        if(r.ok&&r.status===200&&!req.headers.has('range')) c.put(req,r.clone());
        return r;
      });
    });
  }));
});
