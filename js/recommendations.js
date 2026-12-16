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
