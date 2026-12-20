// 旅宿獨立管理，避免被套用景點的停留時間、消費分級。
const lodgings = [
  {n:HOTELS[0],r:'雲霄',q:'云霄尚豪大酒店',area:'漳發路 68 號',tag:'將軍山周邊',d:'想清早到將軍山公園散步，可先看這一帶。自駕旅客可向櫃檯確認停車入口與早餐供應時間。'},
  {n:HOTELS[1],r:'雲霄',q:'云霄仟钰智能酒店',area:'將軍大道 648 號',tag:'長住機能',d:'在意洗衣或泡茶空間，可先查自助洗衣設備和客房茶桌。訂房時確認所選房型的配置。'},
  {n:HOTELS[2],r:'雲霄',q:'云霄君逸假日酒店',area:'元光西路 8–10 號',tag:'市區用餐',d:'在元光西路附近吃飯方便。帶小孩可先核對床型、早餐計費與臨街房隔音。'},
  {n:'廈門海景千禧大酒店',r:'廈門',q:'厦门海景千禧大酒店',area:'鎮海路',tag:'老城散步',d:'喜歡逛中山路、吃老城小吃，可比較這裡到鎮海路站的步行動線。',url:'https://www.millenniumhotels.com/zh-tw/xiamen/millennium-harbourview-hotel-xiamen'},
  {n:'廈門康萊德酒店',r:'廈門',q:'厦门康莱德酒店',area:'沙坡尾周邊',tag:'高樓海景',d:'鄰近廈門大學和南普陀寺。想從房間看鼓浪嶼，訂房前先確認房型面向。',url:'https://www.hilton.com/zh-hant/hotels/xmncici-conrad-xiamen/'},
  {n:'泉州泰禾洲際酒店',r:'泉州',q:'泉州泰禾洲际酒店',area:'豐澤區豐海路 1005 號',tag:'豐澤區',d:'適合以豐澤區為活動範圍的旅客。若常往返西街或開元寺，先比較進古城的車程。',url:'https://www.ihg.com/intercontinental/hotels/cn/zh/quanzhou/jjnqc/hoteldetail'}
]
CARDS.push(
  {n:'竹港村龍船池與街巷',r:'陳岱',cat:'chendai',t:'景觀',a:'local',p:1,d:'short',q:'竹港村龙船池 陈岱',desc:'從龍船池周邊的公共道路散步，看閩南村落的水岸與街巷。',tip:'沿開放道路走，拍照時避開民宅。',reminder:'白天散步'},
  {n:'竹港中學周邊小吃',r:'陳岱',cat:'chendai',t:'小吃',a:'local',p:1,d:'short',q:'竹港中学 校门口小吃',desc:'學校周邊的平價攤點，從麻辣燙到放學時段的小吃，品項隨攤商變動。',tip:'寒暑假攤位可能較少，先確認有沒有出攤。',reminder:'假期攤況不定'},
  {n:'東山灣灘塗風景・竹港海邊',r:'陳岱',cat:'chendai',t:'景觀',a:'local',p:1,d:'short',q:'竹港村 东山湾 海边',desc:'從岸上看東山灣的潮汐、魚塭和貝類養殖景觀，適合拍水面倒影。',tip:'留在開放的岸邊道路，避開灘塗和養殖作業區。',reminder:'注意潮汐'}
)
function isStayQuery(q){
  return /^(住宿|住宿推薦|飯店|酒店|旅館)$/.test(q) || (q.length>=2 && !/^(廈門|厦门|泉州|雲霄|云霄|海景|假日|將軍|智能|酒店)$/.test(q) && lodgings.some(h=>h.n.includes(q)||h.q.includes(q)))
}

// 同一場域的廟宇、攤商、湯池和餐廳各有自己的營業時段。
for(const place of CARDS){
  if(['威惠廟＋廟會夜市美食廣場','威惠廟美食街烤串＋一碗四果湯','威惠廟美食文化廣場'].includes(place.n)){
    place.reminder='巡安期間人多'
    place.closed='廟宇白天開放，廣場與夜市攤商各自營業。'
  }
  if(place.n.startsWith('金湯灣海水溫泉')){
    place.reminder='泡湯時段參考'
    place.closed='平日 13:00–24:00，週末與假日 10:00 起。假期請先向場館確認。'
  }
  if(place.n==='金湯灣溫泉酒店餐廳'){
    place.reminder='供餐時間另查'
    place.closed='餐廳和湯池分開營業，請先向飯店確認最後點餐時間。'
  }
}

// 2026-12-20 查核。參考價用於排序，並非春節報價。
const buffetPicks = [
  [
    "廈門",
    "寶香素食自助餐廳",
    "宝香素食自助餐厅 厦门店",
    18,
    "舊食記到店 ¥18，團購 ¥17",
    "4.5／5・2 則",
    "湖濱南路金輝園底商",
    "素食熱炒、滷菜和甜芋泥。想吃芋泥可先問補菜時間。",
    "評論少，先電詢現價及是否照常供餐。17750662358",
    "https://tw.trip.com/restaurant/china/xiamen/detail/restaurant-33249331/",
    "https://you.ctrip.com/food/21/16470320.html"
  ],
  [
    "漳州",
    "善巧素食自助餐（古城店）",
    "漳州 善巧素食自助餐 古城店",
    19,
    "2023 年食記 ¥19",
    "5.0／5・7 則",
    "延安北路 1 號中閩百匯 8 樓",
    "逛古城時想換清淡口味，可試素麵線糊、手抓麵和紅燒茄子。",
    "評論少，先問商場假期開放時間及餐費。0596-2926292",
    "https://hk.trip.com/restaurant/china/zhangzhou/detail/restaurant-32532933/",
    "https://you.ctrip.com/food/zhangzhou334/16213123.html"
  ],
  [
    "廈門",
    "南普陀寺素菜館（普照樓）",
    "厦门 南普陀寺 普照楼",
    69,
    "平台人均 ¥69",
    "4.8／5・36 則",
    "思明南路 515 號南普陀寺內",
    "逛南普陀寺、廈大周邊可順路吃素齋。2026 年初有 ¥69 自助餐食記。",
    "評分含單點。先向寺方確認自助餐所在樓層、場次與入寺安排。",
    "https://gs.ctrip.com/html5/you/foods/fooddetail/21/4926447.html",
    "https://www.youtube.com/watch?v=l4Ux-cH8EfY"
  ],
  [
    "漳州",
    "瑰麗半島酒店・原素全日制餐廳",
    "漳州瑰丽半岛酒店 原素全日制餐厅",
    89,
    "平台人均 ¥89",
    "4.5／5・9 則",
    "水仙大街 88 號酒店 1 樓",
    "有大桌，適合多人聚餐。可留意烤牛排、燉湯和榴槤布丁。",
    "海鮮鮮度評價不一，平台未列餐期，先問是否開放自助餐。",
    "https://gs.ctrip.com/html5/you/foods/fooddetail/334/7755761.html"
  ],
  [
    "漳州",
    "萬達嘉華酒店・美食匯全日餐廳",
    "漳州万达嘉华酒店 美食汇全日餐厅",
    120,
    "平台人均 ¥120",
    "4.7／5・20 則",
    "九龍大道 1018 號碧湖萬達廣場酒店 2 樓",
    "逛碧湖萬達後可就近聚餐。食客提到白灼蝦、烤羊肉和在地小吃。",
    "評價包含早餐。先確認午晚餐是否開自助及長輩優惠。",
    "https://gs.ctrip.com/html5/you/foods/fooddetail/2/6965686.html"
  ],
  [
    "廈門",
    "泛太平洋大酒店・凱撒三西餐廳",
    "厦门泛太平洋大酒店 凯撒三西餐厅",
    120,
    "平台人均 ¥120",
    "4.4／5・40 則",
    "湖濱北路 19 號酒店 3 樓",
    "喜歡新加坡料理可留意叻沙、海南雞飯、肉骨茶。",
    "有食客提到僅週末供應自助午晚餐，訂位時確認當天餐型。",
    "https://gs.ctrip.com/html5/you/foods/Xiamen21/5158691.html"
  ],
  [
    "漳州",
    "明發溫德姆至尊豪廷・星璨全日餐廳",
    "漳州明发温德姆至尊豪廷大酒店 星璨全日餐厅",
    125,
    "平台人均 ¥125",
    "4.6／5・9 則",
    "新浦東路 28 號酒店內",
    "想同桌吃海鮮和烤肉可考慮晚餐，食客推薦白灼蝦、烤生蠔和羊排。",
    "平台列晚餐 17:30–21:00，先確認開餐日與最後取餐時間。",
    "https://gs.ctrip.com/html5/you/foods/fooddetail/2684/16624704.html"
  ]
]
for (const [r,n,q,budget,price,rating,addr,food,tip,review,report] of buffetPicks) {
  CARDS.push({
    n,r,q,addr,tip,review,report,budget,cat:r==='廈門'?'xiamen':'zhangzhou',
    t:'餐廳',a:'mixed',d:'short',p:budget<30?1:budget<100?2:3,
    desc:'自助餐吃到飽｜'+price+'／人。攜程／Trip.com '+rating+'。'+food,
    reminder:budget<30?'舊價待確認':'春節餐價另詢',
    closed:'出發前確認營業、吃到飽方案與假日加價。'
  })
}
