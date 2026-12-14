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
  drive:document.getElementById("fDrive").value,taste:document.getElementById("fTaste").value,sight:document.getElementById("fSight").value};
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
  if(f.taste && tasteOf(c)!==f.taste) return false;
  if(f.sight && sightKind(c)!==f.sight) return false;
  return true;
}
function anyFilter(f){return f.q||f.region||f.type||f.aud||f.price||f.dur||f.drive||f.taste||f.sight;}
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
 "zz-around":"漳浦、詔安、石碼、泉州、潮汕、龍岩","xm-sweet":"蛋糕、麵包、糖水、雞蛋仔","zz-sweet":"蛋糕、麵包、糖水、雞蛋仔","xm-streetfood":"狼牙土豆、烤冷面、煎餅果子","zz-streetfood":"烤冷面、車輪餅、臭豆腐"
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
  return '<h3>地理位置地圖（實際邊界，點色塊看推薦）</h3>'
  +'<p class="count">★ 是竹港村（陳岱鎮西北、東山灣邊）。車程從竹港村出發估算。</p><div class="mapgrid"><figure class="mapfig"><figcaption>周邊區域</figcaption>'
  +"<svg class=\"geomap\" viewBox=\"0 0 800 540\" role=\"img\" aria-label=\"周邊縣市實際邊界圖\"><rect x=\"0\" y=\"0\" width=\"800\" height=\"540\" class=\"mapsea\"/><g class=\"mapregion\" data-panel=\"zz-gucheng\"><path d=\"M348,55L348,53L349,51L350,50L350,48L350,46L351,44L351,43L353,40L354,39L355,37L357,38L360,39L363,39L365,38L367,39L369,39L371,40L373,42L377,41L380,42L381,41L383,41L385,39L388,38L389,35L390,34L392,33L393,31L397,30L404,24L406,22L408,22L411,22L413,23L413,26L412,25L413,27L413,29L414,31L414,32L414,35L414,37L414,38L412,40L411,42L412,44L414,45L416,45L420,45L421,46L423,48L424,49L429,50L430,49L432,49L434,48L436,47L437,47L440,49L441,50L442,52L444,52L446,53L447,54L449,55L449,57L448,58L449,60L449,62L450,63L453,64L449,66L449,67L450,69L452,71L454,72L454,74L455,76L452,78L449,79L447,77L445,77L443,79L441,79L440,78L439,79L438,81L436,82L434,81L433,84L433,86L433,87L432,89L431,91L431,92L433,93L435,94L437,95L437,93L438,93L440,94L441,95L441,97L440,98L439,100L438,101L437,103L436,105L435,107L434,111L433,113L430,116L429,114L427,114L425,114L426,116L425,118L423,118L421,117L419,118L418,117L418,115L416,115L414,115L415,113L417,113L418,111L417,109L413,109L411,109L406,107L403,106L403,104L401,102L398,101L398,99L397,98L394,95L395,93L395,91L395,89L394,86L393,84L390,82L387,79L386,78L385,77L382,75L380,76L378,77L376,77L375,78L373,78L370,80L369,82L367,83L364,83L363,81L364,79L364,78L364,76L364,74L363,73L363,71L365,70L367,70L368,72L369,73L371,72L372,71L374,70L373,67L372,66L371,64L369,63L367,64L365,64L363,63L362,62L361,63L359,61L358,60L355,61L356,59L354,59L352,58L352,56L349,56L348,57L347,56L348,55ZM363,108L364,107L365,106L365,104L366,103L368,104L369,103L371,102L373,102L374,101L375,100L377,100L377,102L377,104L376,105L375,104L375,105L374,104L372,104L371,104L369,105L370,106L371,108L371,110L373,110L372,110L370,111L368,112L369,110L367,110L366,111L365,112L366,111L366,109L364,109L365,111L363,110L364,108L362,108L363,108ZM430,116L433,114L434,112L435,108L436,106L437,104L438,102L439,101L440,99L440,98L441,96L441,95L439,93L437,93L436,94L433,93L432,92L431,91L432,89L433,88L433,86L433,84L433,82L435,82L437,82L439,81L440,78L441,79L443,79L445,77L446,78L449,79L451,78L455,76L454,74L454,73L453,71L451,70L449,68L449,66L452,64L453,64L455,66L455,68L458,69L459,70L461,71L463,71L464,73L466,72L468,73L470,73L472,74L473,75L474,76L472,79L474,79L476,78L478,78L480,79L482,78L484,78L486,79L488,79L490,79L491,79L494,79L495,79L497,80L498,82L500,83L500,85L499,87L499,89L497,92L495,92L493,92L491,94L490,95L488,95L487,96L486,98L484,99L482,99L481,101L480,103L480,104L479,105L477,106L476,108L474,108L473,109L471,111L471,112L472,114L471,115L470,118L469,119L467,120L466,121L463,121L459,119L457,117L456,116L453,116L451,116L449,115L447,115L444,114L442,116L439,117L437,118L434,118L431,117L430,116Z\" fill=\"#e8dfc8\" stroke=\"#fffdf8\" stroke-width=\"2\"/><text x=\"430\" y=\"96\" class=\"maplabel\">漳州市（芗城・龍文）</text><text x=\"430\" y=\"116\" class=\"mapsub\">古城 約100分</text></g><g class=\"mapregion\" data-panel=\"zz-around\"><path d=\"M462,189L461,186L460,185L460,182L460,180L459,179L457,178L456,177L454,176L452,176L450,177L451,178L450,180L448,181L449,183L449,184L451,185L452,186L453,188L454,189L455,190L457,192L455,192L453,193L453,195L450,196L449,196L447,195L446,193L445,191L444,189L443,187L443,186L443,184L443,182L441,183L439,183L439,182L440,180L438,179L438,177L437,178L436,180L436,182L435,183L433,184L432,185L431,187L433,188L431,189L430,190L429,192L429,193L427,194L426,196L426,197L426,199L424,200L423,201L423,203L422,205L422,206L421,207L419,208L418,210L418,212L417,213L416,215L415,216L414,218L415,220L414,221L412,222L411,224L409,223L407,224L406,226L404,226L403,227L401,227L400,225L398,224L397,223L395,224L394,222L393,221L392,220L393,218L393,217L394,215L395,214L395,212L394,210L396,209L397,209L399,207L400,205L399,203L398,201L398,199L396,198L395,198L393,198L393,199L391,200L389,201L388,199L386,200L385,199L384,197L383,196L382,195L381,194L379,195L379,196L378,198L376,199L374,198L373,197L372,198L370,197L369,196L368,194L369,193L370,194L371,193L372,192L371,190L370,189L370,187L368,186L367,187L367,189L365,188L363,187L362,187L360,186L359,185L357,186L358,184L358,182L358,180L358,178L356,177L354,177L353,176L351,176L350,174L350,172L350,171L349,169L349,168L348,166L349,164L348,163L350,162L351,161L350,159L350,157L351,156L352,154L353,154L355,152L356,152L358,152L360,151L362,151L361,149L359,148L358,147L356,146L355,145L354,144L353,143L353,141L355,140L354,138L353,136L352,136L352,134L353,132L353,131L353,129L353,127L354,124L353,122L352,122L353,120L352,119L352,117L352,116L354,115L354,113L356,112L358,112L359,112L361,113L362,114L364,115L366,115L366,117L366,119L364,120L366,120L368,120L369,122L370,123L371,124L373,125L375,125L376,126L378,126L387,127L388,125L386,124L388,123L389,122L390,120L391,119L392,117L393,116L394,115L395,113L396,112L396,110L397,109L398,107L400,106L401,105L403,105L405,107L410,109L412,109L415,109L418,110L418,112L417,113L415,114L416,115L418,115L418,117L419,118L421,117L422,118L424,119L425,117L426,116L426,114L429,114L430,116L431,117L434,118L437,118L439,117L441,116L444,114L447,115L449,115L451,116L453,116L454,115L457,117L459,119L462,121L464,121L467,121L469,120L469,118L470,116L472,114L471,112L471,111L472,109L474,108L476,108L477,107L477,105L480,105L480,104L481,101L481,99L484,99L486,99L486,98L487,96L489,95L491,94L493,92L494,92L497,92L498,90L499,88L500,86L500,84L501,83L502,82L503,81L505,80L507,80L509,79L511,78L512,77L513,78L514,80L516,79L518,79L520,79L522,79L523,78L523,76L524,74L525,73L525,71L527,71L528,71L530,72L532,70L534,72L535,72L538,74L541,77L544,77L545,81L544,82L544,84L543,86L543,87L544,88L544,90L544,91L545,93L544,95L546,95L547,97L549,97L551,97L552,98L554,98L555,99L556,101L556,103L556,104L558,106L559,106L561,106L562,107L562,109L564,109L565,111L567,111L567,113L551,148L471,180L462,189L462,189Z\" fill=\"#dfd3b4\" stroke=\"#fffdf8\" stroke-width=\"2\"/><text x=\"512\" y=\"150\" class=\"maplabel\">龍海區（石碼）</text><text x=\"512\" y=\"170\" class=\"mapsub\">五香沙茶麵</text></g><g class=\"mapregion\" data-panel=\"zz-around\"><path d=\"M357,382L348,378L333,375L334,372L334,370L332,370L331,368L331,366L333,364L331,364L334,363L336,363L338,363L340,360L341,359L342,357L344,357L344,355L344,353L345,352L346,351L345,349L346,347L345,345L348,344L350,344L348,342L347,341L345,339L347,338L346,337L344,336L342,336L340,336L338,336L336,336L334,335L334,333L334,331L334,329L334,327L334,326L333,324L333,322L334,321L334,320L335,318L337,318L336,317L335,315L335,313L334,312L333,310L332,309L332,307L331,306L330,304L329,302L327,302L326,300L328,300L327,299L326,298L325,297L326,295L326,293L327,292L327,290L325,289L324,287L324,286L325,285L325,283L324,281L323,279L323,277L324,276L324,274L324,273L323,271L323,269L324,267L324,266L324,264L325,262L323,260L323,258L322,257L321,255L322,254L321,252L320,250L320,249L320,247L321,246L320,244L320,243L319,241L317,241L316,239L316,237L315,236L313,234L312,233L313,231L312,229L314,228L316,228L317,228L318,229L321,228L322,229L324,229L326,229L328,229L327,227L325,226L324,225L325,223L323,222L323,220L322,219L322,217L323,215L323,213L322,212L323,211L325,212L326,213L328,214L330,212L330,214L333,214L334,214L336,215L337,214L339,214L340,212L341,211L342,209L343,207L344,206L346,205L347,204L350,203L352,204L354,203L354,201L355,199L357,199L357,198L358,196L358,194L358,193L357,191L357,189L356,188L357,186L358,185L360,186L361,187L363,187L365,188L366,188L367,187L368,186L370,186L370,188L371,190L372,191L371,193L370,194L370,192L368,194L368,195L370,196L370,198L372,197L374,197L375,199L378,199L379,198L379,196L380,195L381,195L383,196L384,197L384,199L386,200L388,199L389,201L391,200L393,199L393,198L395,198L396,198L398,199L398,201L398,202L400,204L400,206L399,208L397,209L395,209L395,212L395,213L394,214L393,216L393,218L392,219L392,221L394,222L394,223L396,224L398,224L399,224L400,226L401,227L403,227L405,226L406,225L408,224L410,223L412,223L413,222L414,221L415,219L415,217L416,216L417,214L417,212L418,210L419,209L420,208L422,206L422,205L423,203L423,201L424,200L426,199L426,197L426,196L426,194L428,193L429,192L430,190L431,189L433,188L431,187L432,185L433,184L435,183L436,182L436,180L437,179L438,177L438,179L440,179L439,180L439,182L441,183L443,182L443,184L443,186L443,187L444,189L445,191L446,193L446,195L448,195L450,196L452,196L453,194L454,193L456,192L457,191L456,189L455,189L453,188L452,186L451,185L449,184L449,183L448,181L450,180L451,179L450,177L452,176L454,176L456,177L457,179L458,179L460,180L460,182L459,183L460,185L461,187L424,225L400,292L376,360L366,389L357,382Z\" fill=\"#e8dfc8\" stroke=\"#fffdf8\" stroke-width=\"2\"/><text x=\"405\" y=\"283\" class=\"maplabel\">漳浦縣</text><text x=\"405\" y=\"303\" class=\"mapsub\">古堡火山島</text></g><g class=\"mapregion\" data-panel=\"zz-around\"><path d=\"M205,504L204,503L203,501L201,500L199,500L197,499L195,499L193,499L191,499L188,496L187,495L185,493L183,493L181,493L180,493L178,493L176,495L174,496L173,495L172,492L170,492L168,491L166,489L166,487L163,488L161,487L160,485L159,487L157,485L156,484L155,482L153,480L152,479L151,477L150,475L148,475L147,476L145,476L143,475L141,473L140,471L140,469L140,467L139,465L140,464L139,462L139,461L139,459L139,457L140,455L140,454L139,453L139,451L138,449L137,448L137,446L137,445L136,443L133,442L135,441L135,440L134,438L134,437L132,434L132,432L131,431L129,429L129,428L128,426L127,425L126,423L127,421L129,420L130,419L129,418L131,417L131,415L130,413L128,414L127,412L126,409L124,407L124,405L122,404L121,402L119,401L119,400L119,398L117,398L117,399L117,401L115,400L112,399L111,398L109,398L107,399L107,401L105,401L102,401L100,400L99,399L99,398L97,396L96,395L98,394L100,394L105,395L104,392L105,390L106,389L104,388L103,386L103,384L100,383L98,382L96,381L96,379L97,378L97,376L96,374L94,373L95,371L97,371L98,371L100,371L102,369L104,367L105,365L106,363L106,360L106,358L107,356L106,352L105,351L103,349L103,348L104,346L103,343L104,341L104,340L106,339L107,337L106,335L104,334L102,333L100,334L99,332L98,331L96,333L94,335L94,333L94,330L96,329L94,327L93,326L92,325L90,323L88,323L87,321L88,320L90,320L93,319L92,317L93,315L93,313L93,312L91,311L90,312L88,312L86,311L85,309L84,308L82,307L83,304L82,301L82,299L82,297L82,293L81,291L81,289L83,287L84,285L84,282L85,280L85,278L87,278L88,276L90,276L91,275L92,273L93,272L95,271L97,268L99,267L101,267L103,267L104,265L105,263L108,262L110,262L111,260L113,261L114,262L114,264L116,264L117,266L118,267L120,267L122,269L125,270L126,271L127,273L128,273L130,274L131,276L132,277L133,279L131,280L132,282L134,282L136,282L137,284L139,285L141,286L142,287L144,288L146,288L149,289L151,290L152,291L154,292L155,293L156,294L157,297L158,297L159,299L161,300L163,300L165,299L165,301L165,302L166,304L168,304L170,306L169,307L170,309L171,311L173,312L173,314L174,315L175,317L175,318L178,319L179,320L181,320L183,320L185,322L185,324L186,325L186,327L184,329L183,329L183,331L185,332L186,333L188,334L190,335L190,338L188,339L185,340L187,342L186,343L188,344L190,344L190,346L190,348L190,350L191,352L189,352L188,353L187,355L186,355L185,357L186,358L187,357L188,358L190,359L191,361L192,362L193,363L195,364L194,365L195,367L197,368L198,369L200,370L199,372L200,373L202,374L204,374L206,374L208,375L206,376L207,378L208,379L208,381L209,382L211,383L213,383L214,385L212,385L211,387L213,388L213,390L214,391L215,392L217,392L219,393L219,395L221,395L222,396L222,398L224,399L225,401L225,403L226,403L228,404L229,405L231,405L232,403L233,402L235,402L236,402L238,402L240,402L242,402L243,403L245,403L247,403L249,404L251,405L251,403L252,402L254,401L255,399L257,399L259,398L261,397L263,397L265,397L266,399L268,399L267,401L269,401L271,401L274,401L276,399L279,399L280,400L281,401L283,402L283,404L285,404L287,405L287,406L287,408L285,409L283,410L282,412L284,412L284,414L285,416L284,418L284,420L283,422L283,423L282,425L282,427L282,429L283,430L284,431L286,432L287,433L288,434L289,435L290,437L292,438L290,440L289,441L288,443L286,444L283,448L280,449L277,450L276,450L274,451L273,453L272,455L271,461L271,464L270,468L269,471L268,474L249,486L205,504L205,504Z\" fill=\"#dfd3b4\" stroke=\"#fffdf8\" stroke-width=\"2\"/><text x=\"202\" y=\"468\" class=\"maplabel\">詔安縣</text><text x=\"202\" y=\"488\" class=\"mapsub\">懸鐘古城</text></g><g class=\"mapregion\" data-panel=\"zz-yunxiao\"><path d=\"M307,438L303,434L295,436L292,438L290,437L289,435L288,434L287,433L286,432L284,431L283,430L282,429L282,427L282,425L283,423L284,422L284,420L283,419L284,417L285,416L284,414L283,412L283,411L284,410L286,408L287,406L288,405L286,404L284,404L283,403L282,402L281,401L279,399L277,399L275,400L272,401L270,401L268,401L268,399L266,399L265,397L264,398L262,397L260,398L259,398L257,399L255,400L253,401L253,403L252,404L250,404L248,404L247,403L245,403L243,403L241,402L239,403L237,402L235,402L234,401L232,403L231,405L229,405L228,404L226,403L225,403L225,401L224,400L222,398L222,396L221,395L219,395L219,393L217,392L215,392L214,391L213,390L213,388L211,387L212,385L214,385L213,383L211,383L209,382L208,381L208,379L207,378L206,376L208,375L206,374L204,373L202,374L200,373L199,372L200,370L198,370L198,368L196,367L194,367L194,365L193,363L192,362L191,361L190,359L189,358L187,357L186,358L185,358L185,356L186,355L188,355L188,353L190,352L190,350L191,349L190,346L190,345L188,344L186,344L187,342L185,341L188,339L190,338L190,336L189,334L187,334L185,333L184,331L182,330L184,329L185,328L186,326L185,325L185,323L184,321L183,319L183,317L183,316L181,314L180,313L178,312L177,310L176,308L178,308L179,308L178,310L178,311L180,312L182,311L183,310L185,310L187,309L188,307L188,306L188,304L188,302L189,300L191,300L193,301L193,300L194,298L195,296L196,296L198,297L200,298L201,297L203,298L205,299L206,301L207,301L209,302L210,303L211,305L213,306L214,306L215,307L216,309L218,308L219,307L221,308L223,308L225,309L227,309L227,310L229,310L231,309L231,307L233,306L234,306L236,305L235,303L234,303L232,302L234,301L234,299L233,300L234,298L235,298L236,296L237,295L239,295L241,294L241,293L242,291L242,290L243,288L242,286L241,285L241,283L240,282L240,280L240,279L240,276L239,274L239,272L239,270L238,269L237,267L235,266L233,264L231,262L231,261L230,260L230,258L229,257L227,256L227,254L228,253L227,251L228,250L229,248L230,247L233,246L234,245L235,244L237,244L238,246L239,247L241,247L243,247L245,247L246,247L248,245L247,243L247,241L247,239L248,238L248,236L249,234L250,233L252,233L253,235L255,236L256,237L258,238L258,240L261,241L262,241L264,242L265,243L267,243L268,244L269,245L270,247L270,248L272,250L273,252L276,253L277,255L279,258L279,260L280,261L279,264L279,265L277,267L276,266L274,267L274,268L274,270L274,272L276,272L276,274L275,275L275,277L275,279L276,281L278,283L279,285L279,286L280,288L282,288L283,288L285,287L287,285L288,284L290,283L292,283L294,283L296,283L297,285L298,286L301,286L302,286L304,285L306,285L308,286L310,287L311,288L312,290L312,292L313,293L314,295L316,296L318,296L319,295L321,294L323,293L324,292L326,293L326,294L325,296L325,298L326,299L327,300L326,300L327,301L329,302L330,303L330,305L331,307L332,308L333,310L334,311L335,313L335,315L335,316L337,317L336,318L335,320L334,321L333,322L333,324L334,325L334,327L334,329L333,331L334,332L335,334L334,336L337,336L339,336L341,336L343,336L345,336L346,335L346,337L346,339L346,340L348,341L350,343L350,344L347,345L346,346L345,348L346,350L346,352L345,352L344,355L344,356L342,357L341,359L340,360L339,362L337,363L334,364L333,363L331,365L331,367L331,369L333,370L334,371L333,375L348,378L357,382L366,389L362,401L329,427L313,441L307,438Z\" fill=\"#eedfd4\" stroke=\"#fffdf8\" stroke-width=\"2\"/><text x=\"259\" y=\"329\" class=\"maplabel\">雲霄縣</text><text x=\"259\" y=\"349\" class=\"mapsub\">縣城 約30分</text></g><g class=\"mapregion\" data-panel=\"zz-dongshan\"><path d=\"M256,534L399,692L504,620L522,605L536,589L387,475L387,450L382,443L378,440L367,438L359,437L354,437L352,438L331,447L327,449L324,449L318,443L307,438L303,434L302,434L295,436L292,438L290,440L289,441L288,442L286,444L286,446L283,448L281,449L280,449L277,450L276,450L274,451L273,453L272,455L271,461L271,464L270,468L269,471L263,500L256,534Z\" fill=\"#f0d9c2\" stroke=\"#fffdf8\" stroke-width=\"2\"/><text x=\"344\" y=\"507\" class=\"maplabel\">東山縣（東山島）</text><text x=\"344\" y=\"527\" class=\"mapsub\">銅陵 約70分</text></g><g class=\"mapregion\" data-panel=\"xiamen-trip\"><path d=\"M565,128L566,127L567,125L565,124L567,123L567,122L568,121L568,119L568,117L570,116L568,115L567,113L568,111L566,111L565,43L566,41L567,40L570,38L569,37L569,34L570,33L569,31L569,30L568,28L568,26L567,24L566,22L565,20L565,18L565,0L729,0L729,109L727,110L718,110L710,115L697,122L685,134L681,141L679,142L676,143L660,152L657,153L653,161L650,166L645,165L637,156L629,153L616,147L611,146L599,145L581,144L565,138L565,128L565,128Z\" fill=\"#e8dfc8\" stroke=\"#fffdf8\" stroke-width=\"2\"/><text x=\"635\" y=\"90\" class=\"maplabel\">廈門市</text><text x=\"635\" y=\"110\" class=\"mapsub\">初一住一晚</text></g><g class=\"mapregion\" data-panel=\"transport\"><path d=\"M589,102L590,104L592,103L591,101L589,102Z\" fill=\"#dfd3b4\" stroke=\"#fffdf8\" stroke-width=\"2\"/><text x=\"739\" y=\"135\" class=\"maplabel\">金門縣</text></g><text x=\"345\" y=\"427\" class=\"maplabel\">陳岱鎮</text><text x=\"286\" y=\"402\" class=\"mapstar\">★</text><text x=\"308\" y=\"404\" class=\"maplabel\">竹港村</text><text x=\"640\" y=\"430\" class=\"mapsea-label\">台灣海峽</text><text x=\"24\" y=\"528\" class=\"mapsrc\">縣市實際行政邊界（OpenStreetMap）</text></svg>"
  +'</figure><div class="mappanel" id="panel1"><h4>列出的地點介紹</h4><p class="count">點左邊縣市看推薦</p></div>'
  +'<figure class="mapfig"><figcaption>雲霄縣與鄉鎮</figcaption>'
  +"<svg class=\"geomap\" viewBox=\"0 0 800 640\" role=\"img\" aria-label=\"雲霄縣實際邊界與鄉鎮位置\"><rect x=\"0\" y=\"0\" width=\"800\" height=\"640\" class=\"mapsea\"/><path d=\"M497,572L484,562L457,568L447,574L442,569L438,566L434,563L431,559L427,557L422,554L417,552L414,548L413,543L415,539L417,535L419,531L421,526L418,523L422,518L423,514L422,509L419,505L416,502L420,499L426,495L431,490L433,485L428,484L421,484L418,481L414,478L410,474L406,471L398,470L392,474L383,475L375,476L369,475L367,471L362,469L360,465L354,466L348,465L343,467L338,468L331,470L326,473L321,475L318,480L315,483L309,484L304,482L298,481L292,481L286,481L280,479L274,480L269,479L262,479L256,477L251,480L247,485L241,486L238,482L232,480L227,479L229,475L225,472L219,469L219,463L214,460L208,459L209,455L202,453L196,452L193,449L189,446L189,442L183,437L186,434L191,432L188,429L183,427L177,426L172,424L173,418L170,414L166,410L171,408L165,405L160,403L153,404L147,403L143,400L146,395L141,393L139,389L132,386L127,385L128,380L124,377L121,373L117,369L114,365L109,362L104,360L101,363L96,362L96,358L100,355L106,354L108,349L112,346L115,342L118,338L113,331L114,327L108,326L102,325L103,320L97,317L108,313L112,309L113,303L111,300L104,299L98,295L93,291L88,289L92,287L96,283L100,279L98,275L97,270L94,265L92,261L90,255L89,250L85,246L82,242L74,240L70,237L69,232L74,229L79,231L75,235L75,239L80,241L86,238L92,236L98,236L102,233L106,229L106,224L106,220L108,215L111,211L117,210L122,213L124,209L126,205L129,200L135,200L140,201L145,203L150,202L156,205L161,207L165,211L170,212L174,215L179,218L183,222L188,225L193,225L197,229L199,233L204,230L209,229L215,229L223,230L227,233L233,233L236,236L242,236L249,233L248,228L253,226L258,225L264,223L262,218L257,216L252,214L257,212L258,207L253,210L256,205L261,203L264,199L267,195L274,196L279,194L281,190L285,186L285,182L286,178L284,174L280,171L281,165L278,161L277,157L277,153L277,147L273,141L274,136L275,131L270,127L266,124L260,120L255,114L248,110L248,106L243,103L244,99L239,97L235,94L234,89L236,84L233,80L237,77L241,73L246,71L253,68L258,66L262,63L268,63L271,67L275,70L281,71L287,69L293,70L298,69L302,64L300,60L301,55L301,50L304,45L304,40L307,37L311,34L317,34L319,38L324,42L331,43L335,46L336,51L344,54L350,54L355,57L359,60L365,59L369,61L373,65L375,69L374,73L380,77L386,84L393,87L397,91L404,99L404,103L408,108L405,113L403,118L399,122L393,121L388,122L387,126L389,131L390,135L395,137L396,141L392,144L390,150L391,155L395,160L400,165L403,169L406,174L407,178L414,179L419,177L424,175L429,170L434,168L440,165L447,164L454,165L460,166L465,169L468,172L475,173L481,172L488,170L494,170L499,172L504,174L509,178L513,182L513,187L515,192L520,196L524,199L531,198L536,195L542,193L547,192L551,188L557,190L557,195L556,199L554,204L559,206L563,209L557,209L561,212L567,215L571,218L573,223L576,227L577,231L581,235L583,240L586,243L587,248L589,253L594,255L590,258L586,261L585,266L580,268L582,273L585,276L585,281L585,285L582,290L585,294L587,299L586,303L593,305L599,304L606,305L613,305L620,304L625,302L625,307L625,311L624,315L629,318L635,321L635,326L625,327L624,332L622,336L623,340L623,345L619,347L618,353L617,357L611,360L608,364L603,367L600,373L593,376L585,377L579,376L576,381L574,385L575,390L580,394L584,397L580,406L630,414L660,424L690,444L677,474L569,545L516,580L497,572Z\" fill=\"#eedfd4\" stroke=\"#fffdf8\" stroke-width=\"3\"/><g class=\"mapregion\" data-panel=\"zz-yunxiao\"><circle cx=\"392\" cy=\"361\" r=\"5\" fill=\"#a85638\"/><text x=\"354\" y=\"351\" class=\"maplabel\">雲陵鎮</text></g><g class=\"mapregion\" data-panel=\"zz-yunxiao\"><circle cx=\"431\" cy=\"379\" r=\"5\" fill=\"#a85638\"/><text x=\"471\" y=\"395\" class=\"maplabel\">莆美鎮</text></g><g class=\"mapregion\" data-go=\"zz-yunxiao\"><circle cx=\"523\" cy=\"391\" r=\"5\" fill=\"#a85638\"/><text x=\"523\" y=\"379\" class=\"maplabel\">東廈鎮</text></g><g class=\"mapregion\" data-go=\"zz-yunxiao\"><circle cx=\"600\" cy=\"486\" r=\"5\" fill=\"#a85638\"/><text x=\"600\" y=\"474\" class=\"maplabel\">列嶼鎮</text></g><g class=\"mapregion\" data-go=\"zz-yunxiao\"><circle cx=\"292\" cy=\"284\" r=\"5\" fill=\"#a85638\"/><text x=\"292\" y=\"272\" class=\"maplabel\">火田鎮</text></g><g class=\"mapregion\" data-go=\"zz-yunxiao\"><circle cx=\"185\" cy=\"190\" r=\"5\" fill=\"#a85638\"/><text x=\"185\" y=\"178\" class=\"maplabel\">下河鄉</text></g><g class=\"mapregion\" data-go=\"zz-yunxiao\"><circle cx=\"154\" cy=\"403\" r=\"5\" fill=\"#a85638\"/><text x=\"154\" y=\"391\" class=\"maplabel\">馬鋪鄉</text></g><g class=\"mapregion\" data-go=\"zz-yunxiao\"><circle cx=\"338\" cy=\"213\" r=\"5\" fill=\"#a85638\"/><text x=\"338\" y=\"201\" class=\"maplabel\">和平鄉</text></g><g class=\"mapregion\" data-go=\"zz-chendai\"><circle cx=\"369\" cy=\"521\" r=\"5\" fill=\"#a85638\"/><text x=\"369\" y=\"509\" class=\"maplabel\">常山開發區</text></g><g class=\"mapregion\" data-panel=\"zz-chendai\"><circle cx=\"486\" cy=\"512\" r=\"6\" fill=\"#a85638\"/><text x=\"486\" y=\"498\" class=\"maplabel\">陳岱鎮</text></g><text x=\"415\" y=\"480\" class=\"mapstar\">★</text><text x=\"441\" y=\"482\" class=\"maplabel\">竹港村（陳岱西北）</text><text x=\"600\" y=\"620\" class=\"mapsea-label\">東山灣 → 東山島</text><text x=\"24\" y=\"628\" class=\"mapsrc\">縣界為實際邊界（OSM）；鄉鎮為鎮中心位置</text></svg>"
  +'</figure><div class="mappanel" id="panel2"><h4>列出的地點介紹</h4><p class="count">點左邊鄉鎮看推薦</p></div></div>'
  +'<p class="count">竹港村在陳岱鎮西北面，南邊常山開發區、西邊詔安、324國道穿村；去縣城往北約30分鐘，去東山往東南約70分鐘。</p>';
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
  ["q","fRegion","fType","fAud","fPrice","fDur","fDrive","fTaste","fSight"].forEach(function(id){document.getElementById(id).value="";});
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
  else if(state.cat==="xiamen-trip"||state.cat==="zhangzhou-trip"||state.cat==="quanzhou-trip"){document.getElementById("main").innerHTML=sectionHTML(state.cat);bindGo();}
  else if(state.cat==="xm-stay"){document.getElementById("main").innerHTML=stayHTML();}
  else renderCards(state.cat);
}
function bindGo(){
  document.querySelectorAll("[data-go]").forEach(function(b){b.addEventListener("click",function(){goCat(b.dataset.go);});});
}
function bindMapPanels(){
  document.querySelectorAll("[data-panel]").forEach(function(g){
    g.style.cursor="pointer";
    g.addEventListener("click",function(){
      var cat=g.dataset.panel;
      var panel=g.closest("figure").nextElementSibling;
      var list;
      if(cat==="xiamen-trip")list=CARDS.filter(function(c){return c.r==="廈門"||c.r==="多地";});
      else if(cat==="transport")list=[];
      else list=CARDS.filter(function(c){return inCat(c,cat);});
      var label=g.querySelector("text")?g.querySelector("text").textContent:"";
      if(cat==="zz-around"&&label){
        var key=label.replace("市區","");
        var filtered=list.filter(function(c){return (c.n+c.desc+c.r).indexOf(key)>=0;});
        if(filtered.length)list=filtered;
      }
      list=list.sort(function(a,b){return a.drive-b.drive;}).slice(0,8);
      var NAMES={"xiamen-trip":"廈門","transport":"金門・小三通轉乘"}; var html="<h4>"+esc(NAMES[cat]||catLabel(cat)||cat)+" 推薦</h4>";
      if(cat==="transport")html+='<p class="count">金門水頭搭小三通到廈門五通，2027年2月船班尚未公布，出發前查官方公告。</p>'; else if(!list.length)html+='<p class="count">此區暫無卡片。</p>';
      list.forEach(function(c,i){
        html+='<div class="panelitem"><b>'+(i+1)+'. '+esc(c.n)+'</b><span class="tag">'+esc(c.t)+'</span><p>'+esc(c.desc)+'</p><p>'+esc(c.driveTxt)+'</p></div>';
      });
      html+='<button type="button" class="subcard" data-go="'+cat+'"><b>看全部推薦 →</b></button>';
      panel.innerHTML=html; bindGo();
    });
  });
}
function bindOverview(){
  bindGo(); bindMapPanels();
  var d1=document.querySelector('[data-panel="zz-yunxiao"]'); if(d1)d1.dispatchEvent(new Event("click"));
  var d2=document.querySelectorAll('[data-panel="zz-chendai"]'); if(d2.length)d2[d2.length-1].dispatchEvent(new Event("click"));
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
["q","fRegion","fType","fAud","fPrice","fDur","fDrive","fTaste","fSight"].forEach(function(id){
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
