/* 金廈小三通旅遊企劃 — 主程式（手機導覽：第一層原地展開子分類、選好才捲動、導覽收合） */
"use strict";
var state={cat:"overview",navOpen:false};
var AUD={local:"本地人常去",mixed:"本地＋觀光客",tourist:"觀光客愛去"};
var DUR={short:"1–2 小時",half:"半日",full:"一日"};
var PRICE={1:"¥ 便宜",2:"¥¥ 中等",3:"¥¥¥ 較貴"};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function cleanQ(q){return q.replace(/\s*(美食|小吃|一带|周边|附近)(\s|$)/g," ").replace(/\s+/g," ").trim();}
/* 座標定位優先（開源專案標準做法）：有座標直接 marker 定位，不經關鍵字搜尋；
   OSM 座標為 WGS84，高德用 GCJ-02，需轉換否則偏幾百公尺。 */
function wgs2gcj(lat,lon){
  var a=6378245.0,ee=0.00669342162296594323;
  function tLat(x,y){var r=-100+2*x+3*y+0.2*y*y+0.1*x*y+0.2*Math.sqrt(Math.abs(x));
    r+=(20*Math.sin(6*x*Math.PI)+20*Math.sin(2*x*Math.PI))*2/3;
    r+=(20*Math.sin(y*Math.PI)+40*Math.sin(y/3*Math.PI))*2/3;
    r+=(160*Math.sin(y/12*Math.PI)+320*Math.sin(y*Math.PI/30))*2/3;return r;}
  function tLon(x,y){var r=300+x+2*y+0.1*x*x+0.1*x*y+0.1*Math.sqrt(Math.abs(x));
    r+=(20*Math.sin(6*x*Math.PI)+20*Math.sin(2*x*Math.PI))*2/3;
    r+=(20*Math.sin(x*Math.PI)+40*Math.sin(x/3*Math.PI))*2/3;
    r+=(150*Math.sin(x/12*Math.PI)+300*Math.sin(x/30*Math.PI))*2/3;return r;}
  var dLat=tLat(lon-105,lat-35),dLon=tLon(lon-105,lat-35);
  var rad=lat/180*Math.PI,magic=Math.sin(rad);magic=1-ee*magic*magic;
  var sq=Math.sqrt(magic);
  dLat=(dLat*180)/((a*(1-ee))/(magic*sq)*Math.PI);
  dLon=(dLon*180)/(a/sq*Math.cos(rad)*Math.PI);
  return [lat+dLat,lon+dLon];
}
function gaode(c){
  var co=(typeof COORDS!=="undefined")?COORDS[c.n]:null;
  if(co){var g=wgs2gcj(co[0],co[1]);
    return "https://uri.amap.com/marker?position="+g[1].toFixed(6)+","+g[0].toFixed(6)+"&name="+encodeURIComponent(cleanQ(c.q))+"&src=yunxiao-trip&callnative=1";}
  var city=(c.r==="廈門"||c.r==="同安")?"厦门市":"漳州市";
  return "https://uri.amap.com/search?keyword="+encodeURIComponent(cleanQ(c.q))+"&city="+encodeURIComponent(city)+"&src=yunxiao-trip";
}
function gmapsCard(c){
  var co=(typeof COORDS!=="undefined")?COORDS[c.n]:null;
  if(co) return "https://www.google.com/maps/search/?api=1&query="+co[0]+","+co[1];
  return gmaps(c.q);
}
function gmaps(q){return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(cleanQ(q));}
function cardHTML(c){
  return '<article class="card" data-name="'+esc(c.n)+'"><h3>'+esc(c.n)+'</h3>'
  +'<div class="tags"><span class="tag '+c.a+'">'+AUD[c.a]+'</span><span class="tag">'+esc(c.r)+'</span><span class="tag">'+esc(c.t)+'</span><span class="tag">'+PRICE[c.p]+'</span><span class="tag">'+DUR[c.d]+'</span></div>'
  +'<p>'+esc(c.desc)+'</p>'
  +(c.addr?'<p class="addr">地址：'+esc(c.addr)+'</p>':"")
  +(c.closed?'<p class="closed">公休／開放：'+esc(c.closed)+'</p>':"")
  +'<p class="tip">'+esc(c.tip)+'</p>'
  +'<div class="meta"><span>車程：'+esc(c.driveTxt)+'</span><span>春節：'+esc(c.spring)+'</span></div>'
  +'<div class="gaode"><a href="'+gaode(c)+'" target="_blank" rel="noopener">高德地圖</a>'
  +'<a class="gmaps" href="'+gmapsCard(c)+'" target="_blank" rel="noopener">Google Maps</a>'
  +'<button type="button" class="copybtn" data-copy="'+esc(c.q)+'">複製店名</button></div></article>';
}
function filters(){
  return {q:document.getElementById("q").value.trim(),region:document.getElementById("fRegion").value,
  type:document.getElementById("fType").value,aud:document.getElementById("fAud").value,
  price:document.getElementById("fPrice").value,dur:document.getElementById("fDur").value,
  drive:document.getElementById("fDrive").value};
}
function normQ(t){return String(t).toLowerCase().replace(/麵/g,"面").replace(/餅/g,"饼").replace(/餃/g,"饺").replace(/湯/g,"汤").replace(/雞/g,"鸡").replace(/鴨/g,"鸭").replace(/燒/g,"烧").replace(/烤/g,"烤").replace(/藥/g,"药").replace(/莊/g,"庄").replace(/廈/g,"厦").replace(/漳/g,"漳").replace(/雲/g,"云").replace(/東/g,"东").replace(/島/g,"岛").replace(/灣/g,"湾").replace(/園/g,"园").replace(/場/g,"场").replace(/廣/g,"广").replace(/國/g,"国").replace(/華/g,"华").replace(/僑/g,"侨").replace(/將/g,"将").replace(/軍/g,"军").replace(/陳/g,"陈").replace(/廟/g,"庙").replace(/龍/g,"龙").replace(/鳳/g,"凤").replace(/龜/g,"龟").replace(/蝦/g,"虾").replace(/蟹/g,"蟹").replace(/魚/g,"鱼").replace(/豬/g,"猪").replace(/腸/g,"肠").replace(/饃/g,"馍").replace(/餅/g,"饼").replace(/粽/g,"粽").replace(/糰/g,"团").replace(/糍/g,"糍").replace(/臺/g,"台").replace(/灣/g,"湾").replace(/門/g,"门").replace(/開/g,"开").replace(/關/g,"关").replace(/時/g,"时").replace(/間/g,"间").replace(/點/g,"点").replace(/飲/g,"饮").replace(/樂/g,"乐").replace(/歡/g,"欢").replace(/螺/g,"螺").replace(/螄/g,"蛳").replace(/獅/g,"狮");}
function match(c,f){
  if(f.q && normQ(c.n+c.r+c.t+c.desc+c.tip+c.q).indexOf(normQ(f.q))<0) return false;
  if(f.region && c.r!==f.region) return false;
  if(f.type && c.t!==f.type) return false;
  if(f.aud && c.a!==f.aud) return false;
  if(f.price && c.p!==+f.price) return false;
  if(f.dur && c.d!==f.dur) return false;
  if(f.drive && c.drive>+f.drive) return false;
  return true;
}
function anyFilter(f){return f.q||f.region||f.type||f.aud||f.price||f.dur||f.drive;}
var CATLEDE={
 "xm-food":"八市、七市與各夜市。住哪區決定去哪個夜市（見住宿推薦）。",
 "xm-cheap":"螺螄粉、肉夾饃、水煎包、烤串等平價小吃與餐廳。",
 "xm-school":"集美學村、廈大、一中周邊，學生價。",
 "xm-super":"永輝、沃爾瑪、盒馬、見福等，初一多半照常。",
 "xm-drinks":"瑞幸先喝，再試福建本土的一樹一葉、壺見。春節先在小程序下單再去拿。",
 "xm-shop":"零食連鎖、MINISO 與挖寶小店。",
 "zz-yunxiao":"離竹港村最近的逛吃圈，半日來回，下午回村剛好。飲料與餐廳也在這頁。",
 "zz-chendai":"離家最近、價格最親民。沒行程的日子來晃半天；飲料只查證到蜜雪冰城。",
 "zz-dongshan":"探望大阿姨順路玩：市場吃小吃，海灘挑免費、人少的，避開景區高價。",
 "zz-gucheng":"古城逛氛圍，吃東西走出古城去市場。車程約 1.5 小時，排一日遊。",
 "zz-drinks":"依雲霄、陳岱、東山、古城分段。瑞幸三地都有，茵菲樂、萃春瘋等本土茶飲也值得試。",
 "zz-market":"雲霄、陳岱、東山、古城的市場與夜市集中看。",
 "zz-cheap":"螺螄粉、肉夾饃、水煎包、浮棗、四果湯、烤串，依地區分段。",
 "zz-school":"學生街與校門口，學生價；春節放假先確認。",
 "zz-super":"永輝、恒晟、大潤發、見福、美宜佳，依地區分段。",
 "zz-shop":"好想來、趙一鳴、糖巢、MINISO 與挖寶小店，依地區分段。",
 "zz-nature":"紅樹林、烏山與海岸線。2 月海邊風大，散步看景剛好；登山先查天氣。",
 "xm-outer":"同安、大嶝、海滄等島外探索。初一只有一晚先收藏，下次多留半天再去。",
 "xm-sight-temple":"南普陀、胡里山炮台等古蹟寺廟。",
 "xm-sight-nature":"植物園、海灣、濕地與公園，散步看海。",
 "xm-sight-museum":"博物館、科技館、樂園，多數週一閉館先看公休。",
 "xm-sight-street":"老街、學村、市場與夜市，逛街型景點。",
 "zz-sight-temple":"威惠廟、陳政墓園、土樓古堡等古蹟寺廟。",
 "zz-sight-nature":"將軍山、紅樹林、海灣、溫泉與田園。",
 "zz-sight-museum":"博物館、科技館、華僑展館，多數週一閉館。",
 "zz-sight-street":"古城老街、古村、市場與夜市，逛街型景點。",
 "zz-around":"漳浦、詔安、石碼、泉州、潮汕等新地方。挑一條排進 2/10–2/12，不要全塞。"
};
var TYPE_GROUPS=[
 ["市場・夜市・小吃",["市場","夜市","小吃","小吃街區"]],
 ["飲料・咖啡",["咖啡","茶飲"]],
 ["正餐餐廳",["餐廳"]],
 ["零食・挖寶・百貨",["零食店","挖寶店","便宜百貨"]],
 ["超市・超商",["超市","超商"]],
 ["景觀・散步",["景觀","街區","自然","溫泉"]]
];
function groupedHTML(list,cat){
  var groups=[];
  if(cat==="zz-around"||cat==="xm-outer"){
    var seen=[];
    list.forEach(function(c){if(seen.indexOf(c.r)<0)seen.push(c.r);});
    seen.forEach(function(r){
      var items=list.filter(function(c){return c.r===r;});
      if(items.length) groups.push([r,items]);
    });
  }else if(["zz-drinks","zz-shop","zz-market","zz-cheap","zz-school","zz-super"].indexOf(cat)>=0){
    ["雲霄","陳岱","東山島","漳州","多地"].forEach(function(r){
      var items=list.filter(function(c){return c.r===r;});
      if(items.length) groups.push([r==="多地"?"多地連鎖（雲霄／漳州／廈門）":r,items]);
    });
  }else if(["zz-yunxiao","zz-chendai","zz-dongshan","zz-gucheng"].indexOf(cat)>=0){
    TYPE_GROUPS.forEach(function(g){
      var items=list.filter(function(c){return g[1].indexOf(c.t)>=0;});
      if(items.length) groups.push([g[0],items]);
    });
  }else{
    groups.push([null,list]);
  }
  return groups.map(function(g){
    return (g[0]?'<h3>'+esc(g[0])+'（'+g[1].length+'）</h3>':"")
      +'<div class="grid">'+g[1].map(cardHTML).join("")+"</div>";
  }).join("");
}
function renderCards(cat){
  var f=filters(),list=CARDS.filter(function(c){return match(c,f)&&(anyFilter(f)||inCat(c,cat));});
  var sec=sectionOf(cat);
  var title=anyFilter(f)?"搜尋結果":sec.label+"｜"+catLabel(cat);
  var html="<h2>"+esc(title)+"</h2>";
  if(!anyFilter(f)&&CATLEDE[cat]) html+='<p class="lede">'+CATLEDE[cat]+"</p>";
  html+='<p class="count">共 '+list.length+' 張</p>';
  if(!list.length) html+='<div class="warn">沒有符合的卡片，試著放寬篩選條件。</div>';
  else html+=groupedHTML(list,anyFilter(f)?"":cat);
  document.getElementById("main").innerHTML=html;
}
var SUBDESC={
 "xm-stay":"集美、思明、湖里怎麼選",
 "xm-food":"八市、七市、各夜市",
 "xm-cheap":"螺螄粉、肉夾饃、水煎包、烤串",
 "xm-school":"集美學村、廈大、一中周邊",
 "xm-super":"永輝、沃爾瑪、盒馬、見福",
 "xm-drinks":"瑞幸、一樹一葉、壺見",
 "xm-shop":"零食連鎖、MINISO、挖寶",
 "xm-outer":"同安、大嶝、海滄、天竺山",
 "zz-yunxiao":"水面、夜市、老街，半日來回",
 "zz-chendai":"集市、浮棗、海邊",
 "zz-dongshan":"市場吃小吃，避開景區高價",
 "zz-gucheng":"逛氛圍，市場吃本地價",
 "zz-drinks":"瑞幸、古茗、蜜雪與本土茶飲",
 "zz-market":"農貿市場、集市、夜市",
 "zz-cheap":"螺螄粉、浮棗、四果湯、烤串",
 "zz-school":"學生街、校門口小吃",
 "zz-super":"永輝、恒晟、大潤發、超商",
 "zz-shop":"零食連鎖、MINISO、挖寶",
 "zz-nature":"紅樹林、烏山、海岸濕地",
 "xm-sight-temple":"南普陀、炮台、古蹟","xm-sight-nature":"植物園、海灣、公園",
 "xm-sight-museum":"博物館、科技館、樂園","xm-sight-street":"老街、市場、夜市",
 "zz-sight-temple":"威惠廟、墓園、土樓","zz-sight-nature":"將軍山、紅樹林、海灣",
 "zz-sight-museum":"博物館、華僑展館","zz-sight-street":"古城、古村、市場夜市",
 "zz-around":"漳浦、詔安、石碼、泉州、潮汕"
};
function sectionHTML(secId){
  var sec=sectionOf(secId);
  var lede=secId==="xiamen-trip"
    ?"初一住一晚，初二搭動車回雲霄。先定住宿，再選晚上吃哪個市場或夜市。點子分類看推薦。"
    :"以竹港村為基地：陳岱、雲霄是半日圈，東山、古城排一日遊。點子分類看各區推薦。";
  var html="<h2>"+esc(sec.label)+"（"+esc(sec.sub)+"）</h2><p class='lede'>"+lede+"</p><div class='subcards'>";
  var groups=sec.groups||[[null,sec.subs]];
  groups.forEach(function(g){
    if(g[0])html+='<h3 class="grouphead">'+esc(g[0])+'</h3>';
    g[1].forEach(function(cat){
      var n=cat==="xm-stay"?"3 區比較":CARDS.filter(function(c){return inCat(c,cat);}).length+" 張";
      html+='<button type="button" class="subcard" data-go="'+cat+'"><b>'+esc(catLabel(cat))+'</b><span>'+esc(SUBDESC[cat]||"")+'</span><span class="n">'+n+' →</span></button>';
    });
  });
  return html+"</div>";
}

function mapHTML(){
  function region(points,fill,go,label,x,y,sub){
    return '<g class="mapregion" data-go="'+go+'" tabindex="0" role="button" aria-label="'+label+'">'
      +'<polygon points="'+points+'" fill="'+fill+'"/>'
      +'<text x="'+x+'" y="'+y+'" class="maplabel">'+label+'</text>'
      +(sub?'<text x="'+x+'" y="'+(y+20)+'" class="mapsub">'+sub+'</text>':"")+'</g>';
  }
  var m='<h3>地理位置地圖（示意圖，點色塊看推薦）</h3>'
  +'<p class="count">★ 是竹港村（陳岱鎮西北、東山灣邊）。車程從竹港村出發估算。</p><div class="mapgrid"><figure class="mapfig"><figcaption>周邊區域</figcaption>'
  +'<svg class="geomap" viewBox="0 0 800 540" role="img" aria-label="竹港村與周邊地理示意圖">'
  +'<rect x="0" y="0" width="800" height="540" class="mapsea"/>'
  +region("30,30 280,30 300,150 240,210 60,190 30,120","#e8dfc8","zz-gucheng","漳州市區",150,100,"古城 約100分")
  +region("300,30 500,30 520,130 430,190 300,150","#dfd3b4","zz-around","石碼",405,95,"五香沙茶麵")
  +region("520,60 650,90 640,230 520,270 470,180 520,130","#e8dfc8","zz-around","漳浦",560,170,"古堡火山島")
  +region("60,210 240,210 270,330 200,470 50,450 40,320","#dfd3b4","zz-around","詔安",140,340,"懸鐘古城")
  +region("240,210 470,190 520,270 500,400 330,430 270,330","#eedfd4","zz-yunxiao","雲霄縣",360,290,"縣城 約30分")
  +region("400,320 500,300 540,380 470,460 380,430 370,370","#e3c3ae","zz-chendai","陳岱鎮",455,375,"鎮區 約10分")
  +region("290,430 380,430 400,500 300,510 260,470","#e8dfc8","zz-chendai","常山開發區",330,475,"南洋早市")
  +region("580,350 720,340 750,430 660,500 570,450","#f0d9c2","zz-dongshan","東山島",660,415,"銅陵 約70分")
  +region("660,40 760,40 770,130 680,150 640,100","#e8dfc8","xiamen-trip","廈門",715,90,"初一住一晚")
  +'<g class="mapregion" data-go="transport"><polygon points="770,150 795,145 798,180 775,185" fill="#dfd3b4"/><text x="782" y="205" class="mapsub">金門</text></g>'
  +'<text x="730" y="300" class="mapsea-label">台灣海峽</text>'
  +'<text x="545" y="320" class="mapsea-label">東山灣</text>'
  +'<text x="770" y="470" class="mapsea-label">台灣 →</text>'
  +'<path d="M330,210 Q380,300 430,380" class="mapriver"/><text x="385" y="300" class="mapsub">漳江</text>'
  +'<text x="418" y="345" class="mapstar">★</text><text x="438" y="350" class="maplabel">竹港村</text>'
  +'<text x="40" y="525" class="mapsub">北 ↑　示意圖非精確比例，導航用卡片高德連結</text>'
  +'</svg></figure>';
  function town(x,y,w,h,fill,go,label,sub){
    return '<g class="mapregion" data-go="'+go+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>'
      +'<text x="'+(x+w/2)+'" y="'+(y+h/2-2)+'" class="maplabel">'+label+'</text>'
      +(sub?'<text x="'+(x+w/2)+'" y="'+(y+h/2+20)+'" class="mapsub">'+sub+'</text>':"")+'</g>';
  }
  m+='<figure class="mapfig"><figcaption>雲霄縣鄉鎮分隔</figcaption>'
  +'<svg class="geomap" viewBox="0 0 800 420" role="img" aria-label="雲霄縣鄉鎮示意圖">'
  +'<rect x="0" y="0" width="800" height="420" class="mapsea"/>'
  +town(30,30,180,110,"#e8dfc8","zz-yunxiao","下河鄉","西北山區")
  +town(210,30,180,110,"#dfd3b4","zz-yunxiao","火田鎮","")
  +town(390,30,180,110,"#e8dfc8","zz-yunxiao","和平鄉","西部")
  +town(570,30,200,110,"#eedfd4","zz-yunxiao","東廈鎮","漳江口・距縣城5km")
  +town(30,140,180,110,"#dfd3b4","zz-yunxiao","馬鋪鄉","西南山區")
  +town(210,140,180,110,"#e3c3ae","zz-yunxiao","雲陵鎮","老縣城")
  +town(390,140,180,110,"#e3c3ae","zz-yunxiao","莆美鎮","縣政府現址")
  +town(570,140,200,110,"#e8dfc8","zz-dongshan","列嶼鎮","東南沿海")
  +town(210,250,180,120,"#e8dfc8","zz-chendai","常山開發區","南洋味")
  +town(390,250,380,120,"#d9a583","zz-chendai","陳岱鎮","東南部・海岸線21.5km")
  +'<text x="425" y="300" class="mapstar">★</text><text x="448" y="306" class="maplabel">竹港村（陳岱西北）</text>'
  +'<text x="620" y="405" class="mapsea-label">東山灣 → 東山島</text>'
  +'</svg>'
  +'</figure></div>'
  +'<p class="count">竹港村在陳岱鎮西北面，南邊常山開發區、西邊詔安、324國道穿村；去縣城往北約30分鐘，去東山往東南約70分鐘。</p>';
  return m;
}
function overviewHTML(){
  return '<h2>總覽行程</h2><p class="lede">2/8–2/13 挑 3–4 個半日／一日遊就好，其餘時間留村裡陪家人。</p>'
  +'<div class="route" aria-label="路線示意">'
  +'<button class="node" data-go="transport"><b>松山機場</b><span>2/6 08:00 起飛</span></button><span class="arrow">→</span>'
  +'<button class="node" data-go="transport"><b>金門水頭</b><span>轉小三通船</span></button><span class="arrow">→</span>'
  +'<button class="node" data-go="xiamen-trip"><b>廈門五通</b><span>2/6 住一晚</span></button><span class="arrow">→</span>'
  +'<button class="node" data-go="transport"><b>廈門北站</b><span>2/7 動車</span></button><span class="arrow">→</span>'
  +'<button class="node" data-go="zz-yunxiao"><b>雲霄站</b><span>接駁回村</span></button><span class="arrow">→</span>'
  +'<button class="node" data-go="zz-chendai"><b>竹港村</b><span>探親基地</span></button></div>'
  +'<p class="count">點節點跳到對應分類；導航用卡片的高德連結。</p>'+mapHTML()
  +'<table><thead><tr><th>日期</th><th>安排</th><th>重點</th></tr></thead><tbody>'
  +'<tr><td data-l="日期"><b>2/6（六）初一</b></td><td data-l="安排">08:00 松山飛金門 → 水頭搭船到廈門五通 → 入住廈門。下午：八市／七市或集美學村＋石鼓路；晚上：夜市或海底撈（先訂位）</td><td data-l="重點">船班表未公布，先確認再訂住宿區域；初一小店多休息，夜市與商場最穩</td></tr>'
  +'<tr><td data-l="日期"><b>2/7（日）初二</b></td><td data-l="安排">廈門北站搭動車到雲霄站（廈深鐵路，車程約 40–60 分鐘，以訂票為準），接駁回竹港村。下午在村裡陪家人，傍晚可去陳岱晃晃</td><td data-l="重點">春節車票熱門，開賣就訂；住集美離廈門北站最近</td></tr>'
  +'<tr><td data-l="日期"><b>2/8–2/9</b></td><td data-l="安排">雲霄縣城半日遊：五板橋水面早餐 → 綏陽市場 → 和平路老街 → 威惠廟夜市；另一天陳岱集市＋浮棗＋紅樹林</td><td data-l="重點">近程先行，下午回村；初三後小店陸續恢復營業</td></tr>'
  +'<tr><td data-l="日期"><b>2/10–2/11</b></td><td data-l="安排">東山島一日遊（探望大阿姨）：西埔中心市場 → 蘇峰山環島路／岩雅村 → 銅陵人民市場吃小吃 → 馬鑾灣或金鑾灣看海</td><td data-l="重點">市場吃小吃避開景區大排檔；查潮汐</td></tr>'
  +'<tr><td data-l="日期"><b>2/12</b></td><td data-l="安排">漳州古城一日遊：北橋市場早餐 → 菜市路／柑仔市 → 古城逛氛圍 → 青年路四果湯 → 萬達海底撈或姑奶奶晚餐</td><td data-l="重點">車程約 1.5 小時，早上出發、傍晚回村</td></tr>'
  +'<tr><td data-l="日期"><b>2/13</b></td><td data-l="安排">將軍山傍晚看夕陽＋窯雞，或金典爵士牛排／姑奶奶家庭聚餐；買零食與伴手禮（好想來／糖巢／MINISO）</td><td data-l="重點">最後採買日，行李先整理</td></tr>'
  +'<tr><td data-l="日期"><b>2/14（日）初八</b></td><td data-l="安排">竹港村 → 廈門五通碼頭搭船 → 金門水頭 → 金門機場飛松山，20:00 抵達</td><td data-l="重點">用下方倒推工具算最晚出發時間，春節預留塞車與通關緩衝</td></tr>'
  +'</tbody></table>'
  +'<h3>回程倒推（2/14）</h3><div class="calc"><p style="margin-top:0">填入確認後的船班，算最晚出發時間。預設只是範例。</p>'
  +'<div class="row"><label>五通碼頭開船時間<input type="time" id="boatTime" value="14:00"></label>'
  +'<label>竹港村到五通車程（分鐘）<input type="number" id="driveMin" value="150" min="60" max="300"></label>'
  +'<label>碼頭通關提前（分鐘）<input type="number" id="bufferMin" value="90" min="30" max="240"></label></div>'
  +'<div id="calcOut" aria-live="polite"></div></div>'
  +'<h3>半日／一日遊組合速查</h3><table><thead><tr><th>組合</th><th>內容</th><th>車程（估算）</th></tr></thead><tbody>'
  +'<tr><td data-l="組合">陳岱輕鬆半日</td><td data-l="內容">集市＋浮棗＋老街小吃＋海邊散步</td><td data-l="車程">單程約 15 分鐘</td></tr>'
  +'<tr><td data-l="組合">雲霄縣城半日</td><td data-l="內容">水面早餐＋市場＋老街＋威惠廟夜市</td><td data-l="車程">單程約 30 分鐘</td></tr>'
  +'<tr><td data-l="組合">紅樹林半日</td><td data-l="內容">漳江口紅樹林＋佳洲島＋竹塔海鮮</td><td data-l="車程">單程約 25 分鐘</td></tr>'
  +'<tr><td data-l="組合">東山島一日</td><td data-l="內容">西埔市場＋蘇峰山＋銅陵人民市場＋海灘</td><td data-l="車程">單程約 45–70 分鐘</td></tr>'
  +'<tr><td data-l="組合">漳州古城一日</td><td data-l="內容">北橋市場＋古城＋四果湯＋海底撈</td><td data-l="車程">單程約 100 分鐘</td></tr>'
  +'<tr><td data-l="組合">烏山一日</td><td data-l="內容">內洞村＋棪樹村＋烏山天池</td><td data-l="車程">單程約 60 分鐘山路</td></tr>'
  +'</tbody></table>';
}
function stayHTML(){
  return '<h2>廈門行程｜住宿推薦：三個區域怎麼選</h2><p class="lede">只住一晚，選區域比選飯店重要。價格是概念帶，訂房時再比價，選可免費取消。</p>'
  +'<table><thead><tr><th>區域</th><th>優點</th><th>缺點</th><th>價格帶概念</th><th>適合</th></tr></thead><tbody>'
  +'<tr><td data-l="區域"><span class="rank">推薦 2</span><b>思明老城</b><br>中山路／八市周邊</td><td data-l="優點">逛吃最方便：八市、百家村、中山路步行可達，海底撈中山路店在這裡</td><td data-l="缺點">觀光客多、春節房價最高；初二去廈門北站要跨海，約 50–60 分鐘</td><td data-l="價格帶">¥¥¥ 春節明顯上漲</td><td data-l="適合">想把初一晚上吃好逛滿</td></tr>'
  +'<tr><td data-l="區域"><span class="rank">推薦 3</span><b>廈門站／湖里</b><br>殿前夜市、SM 廣場一帶</td><td data-l="優點">本地生活圈：殿前夜市、明發夜宵、SM 廣場；去五通碼頭與廈門站都折衷</td><td data-l="缺點">離老城景點與廈門北站都不算近，晚上逛街選擇以夜市為主</td><td data-l="價格帶">¥¥ 相對實在</td><td data-l="適合">想體驗本地夜市、預算優先</td></tr>'
  +'<tr><td data-l="區域"><span class="rank">推薦 1</span><b>集美學村／石鼓路</b></td><td data-l="優點">學生價小吃、學村與十里長堤散步舒服；離廈門北站近，初二搭動車去雲霄最從容</td><td data-l="缺點">進島去八市／中山路要搭地鐵約 40 分鐘；初一小店可能休息</td><td data-l="價格帶">¥–¥¥ 三區最便宜</td><td data-l="適合">重視初二動線與性價比（本行程首選）</td></tr>'
  +'</tbody></table>'
  +'<div class="warn"><strong>首選集美：</strong>石鼓路學生價小吃，初二到廈門北站最從容。想吃八市、中山路改住思明，但房價高、初二要跨海趕車。五通到集美約 35–45 分、到思明約 30–40 分（估算）。</div>'
  +'<h3>訂房檢查清單</h3><table><tbody>'
  +'<tr><td>先確認 2/6 船班抵達五通的時間，再決定住宿區域與當晚行程</td></tr>'
  +'<tr><td>選可免費取消的方案，春節行程變數多</td></tr>'
  +'<tr><td>確認飯店離地鐵站步行距離，初二拖行李去廈門北站才輕鬆</td></tr>'
  +'<tr><td>春節早餐可能簡化，石鼓路／八市的早餐店是備案（先查營業）</td></tr>'
  +'</tbody></table>';
}
function transportHTML(){
  return '<h2>交通</h2><p class="lede">松山 → 金門 → 船到五通 → 動車到雲霄站 → 竹港村。春節車程都加緩衝。</p>'
  +'<table><thead><tr><th>路段</th><th>方式</th><th>時間（估算）</th><th>提醒</th></tr></thead><tbody>'
  +'<tr><td data-l="路段">松山 → 金門</td><td data-l="方式">國內線航班</td><td data-l="時間">2/6 08:00 起飛，飛行約 1 小時</td><td data-l="提醒">春節機位熱門，提早訂票與報到</td></tr>'
  +'<tr><td data-l="路段">金門機場 → 水頭碼頭</td><td data-l="方式">計程車／接駁</td><td data-l="時間">約 20–30 分鐘</td><td data-l="提醒">預留提領行李時間，船班銜接不要抓太緊</td></tr>'
  +'<tr><td data-l="路段">水頭 → 廈門五通</td><td data-l="方式">小三通船</td><td data-l="時間">航程約 30 分鐘</td><td data-l="提醒"><b>2027/2/6 與 2/14 班表尚未公布（截至 2026/12），出發前查官方公告</b>；通關提前 60–90 分鐘到碼頭</td></tr>'
  +'<tr><td data-l="路段">五通碼頭 → 住宿</td><td data-l="方式">叫車／計程車</td><td data-l="時間">思明老城約 30–40 分、湖里約 20–30 分、集美約 35–45 分</td><td data-l="提醒">碼頭外叫車排隊，春節加緩衝</td></tr>'
  +'<tr><td data-l="路段">廈門北站 → 雲霄站</td><td data-l="方式">動車（廈深鐵路）</td><td data-l="時間">約 40–60 分鐘，以訂票車次為準</td><td data-l="提醒">2/7 初二車票熱門，開賣即訂；證件隨身帶</td></tr>'
  +'<tr><td data-l="路段">雲霄站 → 竹港村</td><td data-l="方式">家人接送／包車／叫車</td><td data-l="時間">約 35–50 分鐘（估算）</td><td data-l="提醒">先跟家人約好接站或先訂包車</td></tr>'
  +'<tr><td data-l="路段">竹港村 → 雲霄縣城／陳岱</td><td data-l="方式">自駕／叫車／電動車</td><td data-l="時間">縣城約 30 分、陳岱約 15 分</td><td data-l="提醒">短程最適合臨時出門</td></tr>'
  +'<tr><td data-l="路段">竹港村 → 東山島</td><td data-l="方式">自駕／包車</td><td data-l="時間">西埔約 45 分、銅陵約 70 分</td><td data-l="提醒">島內可租電動車逛海灣，春節先問價格</td></tr>'
  +'<tr><td data-l="路段">竹港村 → 漳州古城</td><td data-l="方式">自駕／包車，或雲霄站動車到漳州站再轉車</td><td data-l="時間">開車約 100 分鐘</td><td data-l="提醒">一日遊早上出發；回程避開晚高峰</td></tr>'
  +'<tr><td data-l="路段">2/14 回程</td><td data-l="方式">竹港村 → 五通（船）→ 水頭 → 金門機場 → 松山 20:00 抵達</td><td data-l="時間">全程抓 6–7 小時緩衝</td><td data-l="提醒">用總覽頁的倒推工具算最晚出發；船班未公布前先不要訂死接送</td></tr>'
  +'</tbody></table>'
  +'<div class="warn">證件提醒：小三通與動車訂票需要的證件（台胞證等）出發前逐一確認效期；春節期間碼頭與車站人潮大，重要銜接都提早到。</div>';
}
function clearFilterInputs(){
  ["q","fRegion","fType","fAud","fPrice","fDur","fDrive"].forEach(function(id){document.getElementById(id).value="";});
}
function scrollToMain(){
  var main=document.getElementById("main"),tabs=document.getElementById("tabs");
  main.style.scrollMarginTop=(tabs.offsetHeight+14)+"px";
  main.scrollIntoView({block:"start"});
}
function isSectionWithSubs(cat){
  return SECTIONS.some(function(s){return s.id===cat&&s.subs.length;});
}
/* 選定分類（子項或無子項的第一層）：捲到內容，導覽收合 */
function goCat(cat){
  clearFilterInputs();
  state.cat=cat;
  state.navOpen=isSectionWithSubs(cat);
  render();
  scrollToMain();
}
/* 點第一層：有子分類的只展開／收合子分類，不跳轉，讓使用者先細選 */
function topClick(id){
  var sec=sectionOf(id);
  if(!sec.subs.length){goCat(id);return;}
  if(sectionOf(state.cat).id===id){
    state.navOpen=!state.navOpen;
    buildNav();
    return;
  }
  clearFilterInputs();
  state.cat=id;
  state.navOpen=true;
  render();
}
function buildNav(){
  var sec=sectionOf(state.cat);
  var html='<div class="topnav" role="group" aria-label="行程分類">';
  SECTIONS.forEach(function(s){
    var cur=s.id===sec.id;
    var chev=s.subs.length?'<span class="chev" aria-hidden="true">'+(cur&&state.navOpen?"▴":"▾")+"</span>":"";
    html+='<button type="button" data-top="'+s.id+'" aria-pressed="'+cur+'"'
      +(s.subs.length?' aria-expanded="'+(cur&&state.navOpen)+'"':"")
      +'><b>'+esc(s.label)+chev+'</b><span class="subdesc">'+esc(s.sub)+'</span></button>';
  });
  html+="</div>";
  if(sec.subs.length&&state.navOpen){
    html+='<div class="subnav" role="group" aria-label="'+esc(sec.label)+'子分類">';
    var groups=sec.groups||[[null,sec.subs]];
    groups.forEach(function(g){
      if(g[0])html+='<div class="subgroup">'+esc(g[0])+'</div>';
      g[1].forEach(function(cat){
        var n=cat==="xm-stay"?"3區":CARDS.filter(function(c){return inCat(c,cat);}).length;
        html+='<button type="button" data-sub="'+cat+'" aria-pressed="'+(cat===state.cat)+'"><span>'+esc(catLabel(cat))+'</span><span class="n">'+n+'</span></button>';
      });
    });
    html+="</div>";
  }else if(sec.subs.length){
    var curLabel=state.cat===sec.id?sec.label:sec.label+" › "+catLabel(state.cat);
    html+='<div class="navsummary"><span>'+esc(curLabel)+'</span><button type="button" id="navToggle">'
      +(state.cat===sec.id?"選分類":"換分類")+' ▾</button></div>';
  }
  var tabs=document.getElementById("tabs");
  tabs.innerHTML=html;
  tabs.querySelectorAll("[data-top]").forEach(function(b){b.addEventListener("click",function(){topClick(b.dataset.top);});});
  tabs.querySelectorAll("[data-sub]").forEach(function(b){b.addEventListener("click",function(){goCat(b.dataset.sub);});});
  var toggle=document.getElementById("navToggle");
  if(toggle)toggle.addEventListener("click",function(){state.navOpen=true;buildNav();});
}
function updateFilterStatus(){
  var f=filters(),active=!!anyFilter(f);
  var n=active?CARDS.filter(function(c){return match(c,f);}).length:0;
  document.getElementById("filterStatus").textContent=active?"找到 "+n+" 張":"";
  document.getElementById("jumpResults").classList.toggle("hidden",!active);
  document.getElementById("clearFilters").classList.toggle("hidden",!active);
}
function render(){
  buildNav();
  updateFilterStatus();
  if(anyFilter(filters())){renderCards(state.cat);return;}
  if(state.cat==="overview"){document.getElementById("main").innerHTML=overviewHTML();bindOverview();}
  else if(state.cat==="transport"){document.getElementById("main").innerHTML=transportHTML();}
  else if(state.cat==="xiamen-trip"||state.cat==="zhangzhou-trip"){document.getElementById("main").innerHTML=sectionHTML(state.cat);bindGo();}
  else if(state.cat==="xm-stay"){document.getElementById("main").innerHTML=stayHTML();}
  else renderCards(state.cat);
}
function bindGo(){
  document.querySelectorAll("[data-go]").forEach(function(b){b.addEventListener("click",function(){goCat(b.dataset.go);});});
}
function bindOverview(){
  bindGo();
  ["boatTime","driveMin","bufferMin"].forEach(function(id){var el=document.getElementById(id);if(el)el.addEventListener("input",calc);});
  calc();
}
function calc(){
  var t=document.getElementById("boatTime");if(!t)return;
  var parts=t.value.split(":"),boat=+parts[0]*60+(+parts[1]||0);
  var drive=+document.getElementById("driveMin").value||150,buf=+document.getElementById("bufferMin").value||90;
  var leave=boat-drive-buf;
  function fmt(m){m=((m%1440)+1440)%1440;var h=Math.floor(m/60),mm=m%60;return (h<10?"0":"")+h+":"+(mm<10?"0":"")+mm;}
  document.getElementById("calcOut").innerHTML="若五通 <b>"+fmt(boat)+"</b> 開船、車程 "+drive+" 分鐘、提前 "+buf+" 分鐘通關：<b>最晚 "+fmt(leave)+" 從竹港村出發</b>。春節塞車風險高，建議再提早 30 分鐘。";
}
var QUICK={
 afternoon:{label:"只剩一下午（近的先）",pick:function(c){return c.drive<=35&&c.d!=="full"&&c.r!=="廈門";}},
 snack:{label:"便宜小吃（近的先）",pick:function(c){return c.p===1&&(c.t==="小吃"||c.t==="小吃街區"||c.t==="夜市")&&c.r!=="廈門";}},
 drink:{label:"飲料／瑞幸（近的先）",pick:function(c){return isDrink(c)&&c.r!=="廈門";},
   sort:function(x,y){var rx=x.n.indexOf("瑞幸")>=0?0:1,ry=y.n.indexOf("瑞幸")>=0?0:1;return x.drive-y.drive||rx-ry;}},
 market:{label:"市場挖寶（近的先）",pick:function(c){return (c.t==="市場"||c.t==="零食店"||c.t==="挖寶店"||c.t==="便宜百貨")&&c.r!=="廈門";}},
 sea:{label:"看海（近的先）",pick:function(c){return (c.t==="景觀"||c.t==="自然")&&c.r!=="廈門";}},
 rain:{label:"下雨天備案（室內優先）",pick:function(c){return c.t==="便宜百貨"||c.t==="零食店"||c.t==="挖寶店"||c.t==="餐廳"||c.t==="超市"||c.t==="超商"||c.t==="溫泉"||isDrink(c);}},
 cheap:{label:"便宜餐廳・螺螄粉・烤串（近的先）",pick:function(c){return c.p<=2&&c.r!=="廈門"&&(c.t==="餐廳"||/螺螄粉|肉夾饃|水煎包|生煎|烤串|燒烤|四果湯|浮棗/.test(c.n+c.desc));}},
 super:{label:"超市／超商（近的先）",pick:function(c){return (c.t==="超市"||c.t==="超商")&&c.r!=="廈門";}},
 newplace:{label:"沒去過的新地方（由近到遠）",pick:function(c){return c.cat==="zz-around";}},
 family:{label:"親子・長輩友善（平坦好走、節奏慢，近的先）",pick:function(c){return /親子|長輩|阿公|阿嬤|小孩|溫泉|公園|博物館|農場|遊船|平坦|好走/.test(c.n+c.desc+c.t);}}
};
document.querySelectorAll("[data-quick]").forEach(function(b){
  b.addEventListener("click",function(){
    var q=QUICK[b.dataset.quick];
    var list=CARDS.filter(q.pick).sort(q.sort||function(x,y){return x.drive-y.drive;}).slice(0,4);
    document.getElementById("quickOut").innerHTML="<p style='margin:10px 0 0'><b>"+q.label+"</b>，建議路線（由近到遠）：</p><ol>"
      +list.map(function(c){return "<li><b>"+esc(c.n)+"</b>（"+esc(c.r)+"，車程約 "+c.drive+" 分鐘）— "+esc(c.tip)+' <a href="'+gaode(c)+'" target="_blank" rel="noopener">高德地圖</a></li>';}).join("")
      +"</ol><p class='count'>出發前用高德確認春節營業。</p>";
  });
});
document.getElementById("filterToggle").addEventListener("click",function(){
  var panel=document.getElementById("filterPanel");
  var open=panel.classList.toggle("hidden")===false;
  this.setAttribute("aria-expanded",open);
  this.textContent=open?"篩選 ▴":"篩選 ▾";
});
document.getElementById("jumpResults").addEventListener("click",scrollToMain);
document.getElementById("clearFilters").addEventListener("click",function(){
  clearFilterInputs();
  document.getElementById("quickOut").innerHTML="";
  render();
});
var regions=[...new Set(CARDS.map(function(c){return c.r;}))];
var types=[...new Set(CARDS.map(function(c){return c.t;}))];
regions.forEach(function(r){var o=document.createElement("option");o.value=r;o.textContent=r;document.getElementById("fRegion").appendChild(o);});
types.forEach(function(r){var o=document.createElement("option");o.value=r;o.textContent=r;document.getElementById("fType").appendChild(o);});
["q","fRegion","fType","fAud","fPrice","fDur","fDrive"].forEach(function(id){
  document.getElementById(id).addEventListener("input",render);
  document.getElementById(id).addEventListener("change",render);
});
render();

document.addEventListener("click",function(e){
  var b=e.target.closest?e.target.closest("[data-copy]"):null;
  if(!b)return;
  var txt=b.dataset.copy,old=b.textContent;
  function done(){b.textContent="已複製";setTimeout(function(){b.textContent=old;},1400);}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,function(){fallback();});}
  else fallback();
  function fallback(){
    var ta=document.createElement("textarea");ta.value=txt;ta.style.position="fixed";ta.style.opacity="0";
    document.body.appendChild(ta);ta.select();
    try{document.execCommand("copy");done();}catch(err){b.textContent="複製失敗";}
    document.body.removeChild(ta);
  }
});

/* 全站搜尋（比照福岡工具） */
(function(){
  var input=document.getElementById("q"),box=document.getElementById("searchResults"),clear=document.getElementById("searchClear");
  if(!input||!box)return;
  var items=[],active=-1;
  function hide(){box.classList.add("hidden");input.setAttribute("aria-expanded","false");active=-1;}
  function search(q){
    var nq=normQ(q);
    return CARDS.map(function(c){
      var score=-1;
      if(normQ(c.n).indexOf(nq)>=0)score=3;
      else if(normQ(c.r+c.t).indexOf(nq)>=0)score=2;
      else if(normQ(c.desc+c.tip+c.q).indexOf(nq)>=0)score=1;
      return {c:c,score:score};
    }).filter(function(x){return x.score>=0;})
      .sort(function(a,b){return b.score-a.score||a.c.drive-b.c.drive;})
      .slice(0,12).map(function(x){return x.c;});
  }
  function choose(c){
    input.value=c.n;hide();render();scrollToMain();
    setTimeout(function(){
      var els=document.querySelectorAll("[data-name]");
      for(var i=0;i<els.length;i++){if(els[i].dataset.name===c.n){
        els[i].scrollIntoView({behavior:"smooth",block:"center"});
        els[i].classList.add("search-flash");
        setTimeout(function(el){return function(){el.classList.remove("search-flash");};}(els[i]),2500);
        break;}}
    },60);
  }
  function draw(){
    var q=input.value.trim();
    clear.classList.toggle("show",!!q);
    if(!q){hide();return;}
    items=search(q);active=-1;box.innerHTML="";
    var meta=document.createElement("div");meta.className="search-meta";
    meta.textContent=items.length?("找到 "+CARDS.filter(function(c){return match(c,{q:q});}).length+" 張，先顯示前 "+items.length+" 張"):"站內沒有符合的";
    box.appendChild(meta);
    if(!items.length){
      var em=document.createElement("div");em.className="search-empty";
      em.textContent="換個關鍵字試試（例如：螺螄粉、瑞幸、超市、將軍山、常山），或用下面的站外搜尋。";
      box.appendChild(em);
    }
    items.forEach(function(c,idx){
      var b=document.createElement("button");b.type="button";b.className="search-item";b.setAttribute("role","option");b.id="searchOpt"+idx;
      b.innerHTML='<span class="search-item-top"><span class="search-item-title">'+esc(c.n)+'</span><span class="search-item-page">'+esc(c.r)+'・'+esc(c.t)+'</span></span><span class="search-item-snip">'+esc(c.desc)+'</span>';
      b.addEventListener("click",function(){choose(c);});
      box.appendChild(b);
    });
    var foot=document.createElement("div");foot.className="search-foot";
    foot.innerHTML='<a target="_blank" rel="noopener" href="https://www.google.com/search?q='+encodeURIComponent(q+" 雲霄 漳州 廈門")+'">用 Google 搜尋「'+esc(q)+'」</a>'
      +'<a target="_blank" rel="noopener" href="https://uri.amap.com/search?keyword='+encodeURIComponent(q)+'&city='+encodeURIComponent("漳州市")+'&src=yunxiao-trip">用高德地圖搜尋「'+esc(q)+'」</a>';
    box.appendChild(foot);
    box.classList.remove("hidden");input.setAttribute("aria-expanded","true");
  }
  input.addEventListener("input",draw);
  input.addEventListener("focus",draw);
  input.addEventListener("keydown",function(e){
    if(box.classList.contains("hidden"))return;
    var nodes=box.querySelectorAll(".search-item");
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){
      e.preventDefault();
      active=e.key==="ArrowDown"?Math.min(active+1,nodes.length-1):Math.max(active-1,0);
      nodes.forEach(function(n,i){n.classList.toggle("active",i===active);});
      if(nodes[active]){input.setAttribute("aria-activedescendant","searchOpt"+active);nodes[active].scrollIntoView({block:"nearest"});}
    }else if(e.key==="Enter"&&active>=0&&items[active]){e.preventDefault();choose(items[active]);}
    else if(e.key==="Escape"){hide();}
  });
  clear.addEventListener("click",function(){input.value="";clear.classList.remove("show");hide();render();input.focus();});
  document.addEventListener("click",function(e){if(!e.target.closest(".site-search"))hide();});
})();
