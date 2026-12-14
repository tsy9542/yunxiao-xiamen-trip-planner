/* 金廈小三通旅遊企劃 — 主程式
   搜尋與篩選、卡片渲染、總覽／住宿／交通頁、臨時想出門快速組合、回程倒推計算。
   依賴 js/data.js 的 CATS 與 CARDS，載入順序：data.js → app.js。 */
"use strict";
var state={group:"plan",page:"overview"};
var AUD={local:"本地人常去",mixed:"本地＋觀光客",tourist:"觀光客愛去"};
var DUR={short:"1–2 小時",half:"半日",full:"一日"};
var PRICE={1:"¥ 便宜",2:"¥¥ 中等",3:"¥¥¥ 較貴"};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function gaode(q){return "https://ditu.amap.com/search?query="+encodeURIComponent(q);}
function cardHTML(c){
  return '<article class="card"><h3>'+esc(c.n)+'</h3>'
  +'<div class="tags"><span class="tag '+c.a+'">'+AUD[c.a]+'</span><span class="tag">'+esc(c.r)+'</span><span class="tag">'+esc(c.t)+'</span><span class="tag">'+PRICE[c.p]+'</span><span class="tag">'+DUR[c.d]+'</span></div>'
  +'<p>'+esc(c.desc)+'</p><p class="tip">'+esc(c.tip)+'</p>'
  +'<div class="meta"><span>車程：'+esc(c.driveTxt)+'</span><span>春節：'+esc(c.spring)+'</span></div>'
  +'<div class="gaode"><a href="'+gaode(c.q)+'" target="_blank" rel="noopener">在高德搜尋「'+esc(c.n.split("（")[0])+'」</a></div></article>';
}
function filters(){
  return {q:document.getElementById("q").value.trim(),region:document.getElementById("fRegion").value,
  type:document.getElementById("fType").value,aud:document.getElementById("fAud").value,
  price:document.getElementById("fPrice").value,dur:document.getElementById("fDur").value,
  drive:document.getElementById("fDrive").value};
}
function match(c,f){
  if(f.q && (c.n+c.r+c.t+c.desc+c.tip).indexOf(f.q)<0) return false;
  if(f.region && c.r!==f.region) return false;
  if(f.type && c.t!==f.type) return false;
  if(f.aud && c.a!==f.aud) return false;
  if(f.price && c.p!==+f.price) return false;
  if(f.dur && c.d!==f.dur) return false;
  if(f.drive && c.drive>+f.drive) return false;
  return true;
}
function anyFilter(f){return f.q||f.region||f.type||f.aud||f.price||f.dur||f.drive;}
var PAGELEDE={
 "xm-food":"初一在廈門只有大半天到一晚：先吃市場與夜市，觀光客景點都標了標籤，自己取捨。住哪一區決定晚上去哪個夜市，見「住宿推薦」。",
 "xm-drinks":"廈門是瑞幸的總部，全市約 400 家；本地品牌快樂番薯、八婆婆燒仙草、壺見才是台灣喝不到的。門店數為公開資料整理約數。",
 "xm-chains":"初一晚上想吃海底撈、逛 MINISO 或買零食都在這裡；好想來、趙一鳴、糖巢在廈門與漳州都找得到。",
 "zz-yunxiao":"縣城是離竹港村最近的逛吃圈：水面早餐、威惠廟夜市、老街散步，半日就能來回，下午回村陪家人剛好。",
 "zz-chendai":"離家最近、價格最親民的一圈。集市、浮棗、老街小吃，沒行程的日子來這裡晃半天最舒服。",
 "zz-dongshan":"大阿姨在東山，順路玩但避開景區高價：主攻銅陵與西埔的本地市場吃小吃，海灘挑免費的、人少的。",
 "zz-ancient":"古城逛氛圍、吃東西走出古城：北橋市場、菜市路、柑仔市才是本地價。車程約 1.5 小時，排一日遊。",
 "zz-drinks":"雲霄縣城就有 8 家瑞幸，古茗 12 家、蜜雪 11 家；茵菲樂、四果湯、片仔癀草甘蔗汁是在地味。門店數為公開資料整理約數。",
 "zz-chains":"零食店、MINISO、海底撈在雲霄與漳州的實際門市狀況：查得到的寫清楚，查不到的標未查證，用高德連結現場確認。",
 "zz-nature":"紅樹林、烏山、東山海岸線。2 月海邊風大不能下水，散步看景剛好；登山行程先查天氣。"
};
function pageCards(page){
  return CARDS.filter(function(c){
    return c.cat===page.cat&&(!page.regions||page.regions.indexOf(c.r)>=0);
  });
}
function renderCards(page){
  var f=filters(),list=CARDS.filter(function(c){return match(c,f)&&(anyFilter(f)||pageCards(page).indexOf(c)>=0);});
  var title=anyFilter(f)?"搜尋／篩選結果（全站）":page.label;
  var html="<h2>"+esc(title)+"</h2>";
  if(!anyFilter(f)&&PAGELEDE[page.id]) html+='<p class="lede">'+PAGELEDE[page.id]+"</p>";
  html+='<p class="count">共 '+list.length+' 張卡片。觀光客愛去的都已加標籤，價格與車程為概念估算。</p>';
  if(!list.length) html+='<div class="warn">沒有符合的卡片，試著放寬篩選條件。</div>';
  else html+='<div class="grid">'+list.map(cardHTML).join("")+"</div>";
  document.getElementById("main").innerHTML=html;
}
function overviewHTML(){
  return '<h2>總覽行程</h2><p class="lede">骨幹先定下來，細節用各分類卡片自由組合。2/8–2/13 不用每天排滿：挑 3–4 個半日／一日遊，其餘時間留在村裡陪家人。</p>'
  +'<div class="route" aria-label="路線示意">'
  +'<button class="node" data-go="transport"><b>松山機場</b><span>2/6 08:00 起飛</span></button><span class="arrow">→</span>'
  +'<button class="node" data-go="transport"><b>金門水頭</b><span>轉小三通船</span></button><span class="arrow">→</span>'
  +'<button class="node" data-go="xm-food"><b>廈門五通</b><span>2/6 住一晚</span></button><span class="arrow">→</span>'
  +'<button class="node" data-go="transport"><b>廈門北站</b><span>2/7 動車</span></button><span class="arrow">→</span>'
  +'<button class="node" data-go="zz-yunxiao"><b>雲霄站</b><span>接駁回村</span></button><span class="arrow">→</span>'
  +'<button class="node" data-go="zz-chendai"><b>竹港村</b><span>探親基地</span></button></div>'
  +'<p class="count">路線示意（非比例地圖），點節點跳到對應分類；實際導航請用卡片的高德連結。</p>'
  +'<table><thead><tr><th>日期</th><th>安排</th><th>重點</th></tr></thead><tbody>'
  +'<tr><td data-l="日期"><b>2/6（六）初一</b></td><td data-l="安排">08:00 松山飛金門 → 水頭搭船到廈門五通 → 入住廈門。下午：八市／七市或集美學村＋石鼓路；晚上：夜市或海底撈（先訂位）</td><td data-l="重點">船班表未公布，先確認再訂住宿區域；初一小店多休息，夜市與商場最穩</td></tr>'
  +'<tr><td data-l="日期"><b>2/7（日）初二</b></td><td data-l="安排">廈門北站搭動車到雲霄站（廈深鐵路，車程約 40–60 分鐘，以訂票為準），接駁回竹港村。下午在村裡陪家人，傍晚可去陳岱晃晃</td><td data-l="重點">春節車票熱門，開賣就訂；住集美離廈門北站最近</td></tr>'
  +'<tr><td data-l="日期"><b>2/8–2/9</b></td><td data-l="安排">雲霄縣城半日遊：五板橋水面早餐 → 綏陽市場 → 和平路老街 → 威惠廟夜市；另一天陳岱集市＋浮棗＋紅樹林</td><td data-l="重點">近程先行，下午回村；初三後小店陸續恢復營業</td></tr>'
  +'<tr><td data-l="日期"><b>2/10–2/11</b></td><td data-l="安排">東山島一日遊（探望大阿姨）：西埔中心市場 → 蘇峰山環島路／岩雅村 → 銅陵人民市場吃小吃 → 馬鑾灣或金鑾灣看海</td><td data-l="重點">市場吃小吃避開景區大排檔；查潮汐</td></tr>'
  +'<tr><td data-l="日期"><b>2/12</b></td><td data-l="安排">漳州古城一日遊：北橋市場早餐 → 菜市路／柑仔市 → 古城逛氛圍 → 青年路四果湯 → 萬達海底撈或姑奶奶晚餐</td><td data-l="重點">車程約 1.5 小時，早上出發、傍晚回村</td></tr>'
  +'<tr><td data-l="日期"><b>2/13</b></td><td data-l="安排">將軍山傍晚看夕陽＋窯雞，或金典爵士牛排／姑奶奶家庭聚餐；買零食與伴手禮（好想來／糖巢／MINISO）</td><td data-l="重點">最後採買日，行李先整理</td></tr>'
  +'<tr><td data-l="日期"><b>2/14（日）初八</b></td><td data-l="安排">竹港村 → 廈門五通碼頭搭船 → 金門水頭 → 金門機場飛松山，20:00 抵達</td><td data-l="重點">用下方倒推工具算最晚出發時間，春節預留塞車與通關緩衝</td></tr>'
  +'</tbody></table>'
  +'<h3>回程倒推（2/14）</h3><div class="calc"><p style="margin-top:0">船班與航班確認後填入，自動算出最晚從竹港村出發的時間。預設值只是範例，不是實際班表。</p>'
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
  return '<h2>廈門住宿：三個區域怎麼選</h2><p class="lede">只住初一一晚，選區域比選飯店重要。2027 春節房價現在查不到準確數字，下表只給價格帶概念，訂房時再比價；春節熱門區域建議提早訂、可取消的方案優先。</p>'
  +'<table><thead><tr><th>區域</th><th>優點</th><th>缺點</th><th>價格帶概念</th><th>適合</th></tr></thead><tbody>'
  +'<tr><td data-l="區域"><span class="rank">推薦 2</span><b>思明老城</b><br>中山路／八市周邊</td><td data-l="優點">逛吃最方便：八市、百家村、中山路步行可達，海底撈中山路店在這裡</td><td data-l="缺點">觀光客多、春節房價最高；初二去廈門北站要跨海，約 50–60 分鐘</td><td data-l="價格帶">¥¥¥ 春節明顯上漲</td><td data-l="適合">想把初一晚上吃好逛滿</td></tr>'
  +'<tr><td data-l="區域"><span class="rank">推薦 3</span><b>廈門站／湖里</b><br>殿前夜市、SM 廣場一帶</td><td data-l="優點">本地生活圈：殿前夜市、明發夜宵、SM 廣場；去五通碼頭與廈門站都折衷</td><td data-l="缺點">離老城景點與廈門北站都不算近，晚上逛街選擇以夜市為主</td><td data-l="價格帶">¥¥ 相對實在</td><td data-l="適合">想體驗本地夜市、預算優先</td></tr>'
  +'<tr><td data-l="區域"><span class="rank">推薦 1</span><b>集美學村／石鼓路</b></td><td data-l="優點">學生價小吃、學村與十里長堤散步舒服；離廈門北站近，初二搭動車去雲霄最從容</td><td data-l="缺點">進島去八市／中山路要搭地鐵約 40 分鐘；初一小店可能休息</td><td data-l="價格帶">¥–¥¥ 三區最便宜</td><td data-l="適合">重視初二動線與性價比（本行程首選）</td></tr>'
  +'</tbody></table>'
  +'<div class="warn"><strong>推薦理由：</strong>這趟重點是探親與本地逛吃，廈門只停一晚。住集美，初一下午逛學村＋石鼓路吃學生價小吃，初二早上輕鬆到廈門北站搭動車；想吃八市與中山路，就改住思明老城，但要接受春節高房價與初二跨海趕車。五通碼頭到集美車程約 35–45 分鐘（估算），到思明老城約 30–40 分鐘，差異不大。</div>'
  +'<h3>訂房檢查清單</h3><table><tbody>'
  +'<tr><td>先確認 2/6 船班抵達五通的時間，再決定住宿區域與當晚行程</td></tr>'
  +'<tr><td>選可免費取消的方案，春節行程變數多</td></tr>'
  +'<tr><td>確認飯店離地鐵站步行距離，初二拖行李去廈門北站才輕鬆</td></tr>'
  +'<tr><td>春節早餐可能簡化，石鼓路／八市的早餐店是備案（先查營業）</td></tr>'
  +'</tbody></table>';
}
function transportHTML(){
  return '<h2>交通</h2><p class="lede">骨幹：松山 → 金門 →（船）廈門五通 →（動車）雲霄站 → 竹港村。周邊半日／一日遊以自駕、包車或叫車估算，春節車流大，車程都要加緩衝。</p>'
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
function curPage(){return PAGES.filter(function(p){return p.id===state.page;})[0];}
function goPage(id){
  state.page=id;state.group=curPage().group;render();
}
function renderNav(){
  var groups=document.getElementById("groupTabs"),subs=document.getElementById("subTabs");
  groups.innerHTML="";subs.innerHTML="";
  NAV_GROUPS.forEach(function(g){
    var b=document.createElement("button");b.type="button";b.dataset.group=g[0];
    b.setAttribute("aria-pressed",g[0]===state.group?"true":"false");
    b.innerHTML="<b>"+esc(g[1])+"</b><span>"+esc(g[2])+"</span>";
    b.addEventListener("click",function(){
      state.group=g[0];
      state.page=PAGES.filter(function(p){return p.group===g[0];})[0].id;
      render();
    });
    groups.appendChild(b);
  });
  var pages=PAGES.filter(function(p){return p.group===state.group;});
  if(pages.length<2){subs.hidden=true;return;}
  subs.hidden=false;
  pages.forEach(function(page){
    var b=document.createElement("button");b.type="button";b.dataset.page=page.id;
    b.setAttribute("aria-pressed",page.id===state.page?"true":"false");
    var n=page.special?0:pageCards(page).length;
    b.innerHTML=esc(page.label)+(n?' <span class="n">'+n+"</span>":"");
    b.addEventListener("click",function(){state.page=page.id;render();});
    subs.appendChild(b);
  });
}
function render(){
  renderNav();
  var page=curPage();
  if(page.special==="overview"&&!anyFilter(filters())){document.getElementById("main").innerHTML=overviewHTML();bindOverview();}
  else if(page.special==="stay"&&!anyFilter(filters())){document.getElementById("main").innerHTML=stayHTML();}
  else if(page.special==="transport"&&!anyFilter(filters())){document.getElementById("main").innerHTML=transportHTML();}
  else renderCards(page);
}
function bindOverview(){
  document.querySelectorAll("[data-go]").forEach(function(b){b.addEventListener("click",function(){goPage(b.dataset.go);window.scrollTo(0,0);});});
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
 afternoon:{label:"只剩一下午（近程優先）",pick:function(c){return c.drive<=35&&c.d!=="full"&&c.cat!=="xiamen";}},
 snack:{label:"想吃便宜小吃",pick:function(c){return c.p===1&&(c.t==="小吃"||c.t==="小吃街區"||c.t==="夜市")&&c.cat!=="xiamen";}},
 market:{label:"想逛市場挖寶",pick:function(c){return (c.t==="市場"||c.t==="零食店"||c.t==="挖寶店"||c.t==="便宜百貨")&&c.cat!=="xiamen";}},
 sea:{label:"想看海",pick:function(c){return c.t==="景觀"||c.t==="自然";}},
 rain:{label:"下雨天備案（室內優先）",pick:function(c){return c.t==="便宜百貨"||c.t==="零食店"||c.t==="挖寶店"||c.t==="餐廳"||c.t==="溫泉";}},
 drink:{label:"想喝飲料（近的先）",pick:function(c){return c.cat==="drinks"&&c.r!=="廈門";}}
};
document.querySelectorAll("[data-quick]").forEach(function(b){
  b.addEventListener("click",function(){
    var q=QUICK[b.dataset.quick];
    var list=CARDS.filter(q.pick).sort(function(x,y){return x.drive-y.drive;}).slice(0,4);
    document.getElementById("quickOut").innerHTML="<p style='margin:10px 0 0'><b>"+q.label+"</b>，建議路線（由近到遠）：</p><ol>"
      +list.map(function(c){return "<li><b>"+esc(c.n)+"</b>（"+esc(c.r)+"，車程約 "+c.drive+" 分鐘）— "+esc(c.tip)+' <a href="'+gaode(c.q)+'" target="_blank" rel="noopener">高德搜尋</a></li>';}).join("")
      +"</ol><p class='count'>出發前用高德確認春節營業；下午出門建議挑前 2–3 站，傍晚回村陪家人。</p>";
  });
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
