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
    buffetKinds:n.includes('瑰麗半島')?['海鮮']:[],
    n,r,q,addr,tip,review,report,budget,cat:r==='廈門'?'xiamen':'zhangzhou',
    t:'餐廳',a:'mixed',d:'short',p:budget<30?1:budget<100?2:3,
    desc:'自助餐吃到飽｜'+price+'／人。攜程／Trip.com '+rating+'。'+food,
    reminder:budget<30?'舊價待確認':'春節餐價另詢',
    closed:'出發前確認營業、吃到飽方案與假日加價。'
  })
}

// 每列按門市記錄參考價，午晚不同時按午餐排序。來源不等同可購買的餐券。
const grillAndPot = [
  [
    "廈門",
    "古魯特烤肉自助（加州廣場店）",
    "厦门 古鲁特烤肉自助餐厅 加州广场店",
    43.2,
    "百度地圖人均 ¥43.2",
    "燒烤",
    "思明區蓮前東路 117–129 號，加州廣場 214 號",
    "品牌主打黑豬五花與韓式烤肉。",
    "地圖人均含不同消費方式，先問成人單人券價。",
    "https://map.baidu.com/mobile/webapp/search/search/qt%3Ds%26wd%3D%E5%8E%A6%E9%97%A8%E5%B8%82%E6%80%9D%E6%98%8E%E5%8C%BA%E8%8E%B2%E5%89%8D%E4%B8%9C%E8%B7%AF117-129%E5%8F%B7%E5%8A%A0%E6%B4%B2%E5%9F%8E%E5%B8%82%E5%B9%BF%E5%9C%BA214%E5%8F%B7/",
    "https://gulutezz.com/index.html"
  ],
  [
    "廈門",
    "古魯特烤肉自助（杏林萬科里）",
    "厦门 杏林万科里 古鲁特烤肉自助",
    50,
    "2025 年 12 月影片報價 ¥50 多",
    "燒烤",
    "集美區杏林萬科里",
    "逛杏林時可選，影片介紹單人烤肉不限量。",
    "舊價僅供參考，確認分店營業及假日單人價。",
    "https://www.douyin.com/video/7584857260640914747"
  ],
  [
    "廈門",
    "閩小寶牛排自助火鍋（江華里）",
    "厦门 江华里57号 闽小宝超大块牛排自助火锅",
    59.9,
    "探店價 ¥59.9",
    "火鍋",
    "湖里區江華里 57 號",
    "帶骨牛排、牛雜可續，喜歡大塊燉肉可優先考慮。",
    "部分肉帶筋，想吃薄切牛肉可改選名鷺。請核對江華里店。",
    "https://www.bilibili.com/video/BV1uwvkBRE81/",
    "https://www.sina.cn/gc/article/niptaew0455836.html"
  ],
  [
    "漳州",
    "姜胖胖無限自助烤肉（碧湖萬達店）",
    "漳州 姜胖胖无限自助烤肉 碧湖万达店",
    69.9,
    "2026 年 12 月報導 ¥69.9",
    "燒烤／火鍋",
    "龍文區碧湖萬達廣場 3 樓",
    "韓式烤肉搭部隊鍋，還能吃牛肉、厚切五花和冷麵。",
    "9 月宣傳價 ¥65.9，先按較高價抓預算，確認部隊鍋是否包含。",
    "https://www.sina.cn/gc/article/nkcmecq6052330.html",
    "https://www.douyin.com/video/7684452213367901503"
  ],
  [
    "漳州",
    "豬圈火鍋（漳州印象匯店）",
    "漳州 猪圈火锅 印象汇店 沃尔玛",
    80,
    "大眾點評人均 ¥80",
    "火鍋",
    "薌城區丹霞路 122–124 號，印象匯 4 樓",
    "沃爾瑪旁，2026 年 11 月曾推出午晚通用的單人涮肉暢吃券。",
    "平台人均與暢吃券價可能不同，先問鍋底、活蝦是否另計。",
    "https://www.dianping.com/shop/8070762/photos/album",
    "https://www.douyin.com/video/7707405688377634216"
  ],
  [
    "廈門",
    "名鷺潮汕自助牛肉火鍋（杏前路）",
    "厦门 名鹭潮汕自助牛肉火锅 杏前路189-103",
    87,
    "攜程人均 ¥87",
    "火鍋／海鮮",
    "集美區杏前路 189-103 號",
    "牛肉鍋搭生蠔。攜程菜單列出生蠔任吃，另有牛舌、胸口油和牛肉丸。",
    "先問生蠔是否限餐期或需升級。電話 0592-6773386。",
    "https://gs.ctrip.com/html5/you/foods/fooddetail/21/122854984.html",
    "https://you.ctrip.com/food/21/122854984.html"
  ],
  [
    "廈門",
    "名鷺潮汕自助牛肉火鍋（湖里店）",
    "厦门 名鹭潮汕自助牛肉火锅 湖里店 联发欣悦里",
    87,
    "2026 年 1 月團購午 ¥87、晚 ¥97",
    "火鍋／燒烤",
    "湖里區園山南路，聯發欣悅里 3 樓",
    "鮮切牛肉可以烤也可以涮。食客當時免另付鍋底費。",
    "烤生蠔只見於晚餐告示，先問當天供應及券價。",
    "https://www.bilibili.com/video/BV1b56mBSEBX/"
  ],
  [
    "廈門",
    "臻牛坊潮汕牛肉自助火鍋（湖里）",
    "厦门 湖里 臻牛坊潮汕牛肉自助火锅",
    93,
    "2026 年 1 月探店價 ¥93",
    "火鍋",
    "湖里區，導航請核對店名",
    "鮮切牛肉和烤榴槤。兩次探店都提到已取消蒸汽海鮮。",
    "預算只剩 ¥7，確認門市位置及鍋底費後再前往。",
    "https://www.bilibili.com/video/BV1jmi1ByEcw/",
    "https://www.bilibili.com/video/BV1eUB5B8ECD/"
  ]
]
for (const [r,n,q,budget,price,kinds,addr,food,tip,review,report] of grillAndPot) {
  CARDS.push({
    n,r,q,addr,tip,review,report,budget,buffetKinds:kinds.split('／'),
    cat:r==='廈門'?'xiamen':'zhangzhou',t:'餐廳',a:'mixed',d:'short',p:budget<60?1:2,
    desc:kinds+'吃到飽｜'+price+'／人。'+food,
    reminder:'自助餐參考價',closed:'春節請先確認含鍋底、飲料及假日加價的每人總額。'
  })
}

// 2026-12-20。舊優惠與待詢價資料只在海鮮專頁分區呈現，不納入一般百元篩選。
const seafoodLeads = [
  [
    "漳州",
    "牛太郎自助烤肉（印象匯店）",
    "漳州 牛太郎自助烤肉 印象汇店",
    60,
    "薌城區丹霞路 122 號，印象匯 4 樓",
    "2026 年 10 月國慶探店提到印象匯 4 樓牛太郎每人 ¥60 多。2020 年漳州圈專題提到活蝦、焗生蠔、扇貝可續。",
    "先確認現在的基本餐費是否含活蝦和焗蠔，舊活動已結束。",
    "https://www.douyin.com/video/7691516843193857507",
    "https://www.sohu.com/a/434457585_207616",
    "",
    "曾有海鮮不限量"
  ],
  [
    "漳州",
    "美而美牛排（新華西中閩店）",
    "漳州 美而美牛排 新华西中闽店",
    82,
    "薌城區新華西路 10 棟 2 樓，中閩百匯對面",
    "2022 年單人牛排套餐原價 ¥82，自助區曾有扇貝、螃蟹和生蠔。",
    "舊資料涵蓋多家分店。先查門市是否仍營業及海鮮是否補菜，牛排為單份。",
    "https://www.sohu.com/a/581612190_207616",
    null,
    "",
    "歷史菜單與價格"
  ],
  [
    "廈門",
    "N牛潮汕鮮牛肉自助火鍋（中華城）",
    "厦门 N牛自助潮汕鲜牛肉火锅 中华城",
    89.9,
    "思明南路中華城 A1 地塊 B 區 3 樓",
    "2023 年曾有 ¥89.9 牛肉海鮮自助券。更早的菜單有蝦、竹蟶、螃蟹及蒸生蠔。",
    "舊券已過期，門市現況待查。逛中山路時再核對商場名錄。",
    "https://www.sohu.com/a/639899309_443483",
    "https://www.sohu.com/a/416611961_157450",
    "",
    "歷史菜單與價格"
  ],
  [
    "東山島",
    "東山悅華酒店・自助晚餐",
    "漳州东山悦华酒店",
    null,
    "銅陵鎮隆昌路 3 號",
    "住客提到自助晚餐有海鮮。訂房頁的 ¥158 是成人早餐費，晚餐價格另詢。",
    "問非住客能否只買晚餐、哪天開餐、哪些蝦蟹貝類不限量。",
    "https://tw.trip.com/hotels/dongshan-county-hotel-detail-124965477/candd-hotel-dongshan-zhangzhou/?rankingId=100200084834",
    "https://www.amap.com/place/B0H6PZNINA",
    "0596-5876888",
    "有海鮮晚餐紀錄"
  ],
  [
    "雲霄",
    "紅樹林之夢・螃蟹飯",
    "云霄 东厦镇 红树林之梦民宿",
    null,
    "東廈鎮佳洲島",
    "民宿有螃蟹飯。雲霄紅樹林一帶曾有 ¥38 自助食記，無法核對是否為這家或是否可續蟹。",
    "先問散客是否要預訂，續飯時有沒有附蟹肉、蟹塊。",
    "https://hotels.ctrip.com/hotels/62667221.html",
    "https://www.douyin.com/video/7162820006911266055",
    "13348485510",
    "蟹肉能否續加待問"
  ],
  [
    "雲霄",
    "雲頂溫泉大酒店・日安西餐廳",
    "云霄 云顶温泉大酒店 日安西餐厅",
    null,
    "陳政路 362 號",
    "旅遊文章提到晚間有自助餐。二樓雲景中餐廳和日安西餐廳分開計價。",
    "請總機轉日安西餐廳，問春節是否開自助、海鮮品項與每人總價。",
    "https://weibo.com/2/detail/comos%3Aniqvvpa4507694",
    "https://www.amap.com/place/B025402XL6",
    "0596-8885666",
    "海鮮與餐價待問"
  ],
  [
    "漳州",
    "牛太郎自助烤肉（延安北店）",
    "漳州 牛太郎自助烤肉 延安北店",
    null,
    "薌城區延安北路 32–34 號，國美電器對面",
    "舊專題列出本店與印象匯店，介紹活蝦與焗貝類。兩店價格及供應可能不同。",
    "先問是否仍營業、是否還有海鮮無限供應及午晚餐差價。",
    "https://poi.mapbar.com/zhangzhou/MAPAFPYMSWYNSEHMQEYMTOZ",
    "https://www.sohu.com/a/434457585_207616",
    "0596-2868777",
    "分店餐價待問"
  ],
  [
    "廈門",
    "牛太郎自助烤肉海鮮火鍋（湖里萬達店）",
    "厦门 牛太郎自助烤肉海鲜火锅 湖里万达广场店",
    null,
    "湖里區仙岳路 4666 號，湖里萬達廣場 3 樓",
    "高德列為海鮮火鍋與烤肉自助。2026 年廈門牛太郎有 ¥89 探店紀錄，未標明分店。",
    "先問本店百元內方案可續哪些海鮮，是否另收鍋底費。",
    "https://www.amap.com/place/B0I3LSYK66",
    "https://www.youtube.com/watch?v=RnuxOk3TSYM",
    "0592-2207717",
    "本店價格待問"
  ]
]
for(const [r,n,q,historicalPrice,addr,desc,tip,review,report,phone,reminder] of seafoodLeads){
  CARDS.push({n,r,q,addr,desc,tip,review,report,phone,reminder,
    cat:({廈門:'xiamen',漳州:'zhangzhou',東山島:'dongshan',雲霄:'yunxiao'})[r],
    t:'餐廳',a:'mixed',d:'short',p:4,seaGroup:historicalPrice?'past':'ask',
    closed:historicalPrice?'非現行報價，先確認門市及海鮮續取規則。':'未確認成人餐費在 ¥100 內。'})
}
for(const place of CARDS){
  if(place.n==='金湯灣溫泉酒店餐廳'){
    Object.assign(place,{seaGroup:'ask',phone:'0596-6999999',review:'https://hotels.ctrip.com/hotels/700158.html',
      report:'https://ditu.amap.com/place/B0254038J6',reminder:'竹港村周邊・同鎮',
      closed:'¥68 為成人自助早餐。海鮮自助午晚餐及費用未確認。',
      tip:'從竹港村出發前，先詢問有沒有不含泡湯、住宿的海鮮自助餐券。'})
  }
  if(place.n==='名鷺潮汕自助牛肉火鍋（杏前路）') Object.assign(place,{phone:'0592-6773386',seaGroup:'menu'})
  if(place.n==='名鷺潮汕自助牛肉火鍋（湖里店）') place.seaGroup='mixed'
  if(place.n==='瑰麗半島酒店・原素全日制餐廳') place.seaGroup='mixed'
}
