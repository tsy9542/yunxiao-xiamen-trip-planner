# 金廈小三通旅遊企劃

[支持這個專案](https://sponsor.madebyseren.com/support?project=yunxiao-xiamen-trip-planner)

自由搭配廈門、漳州、泉州的景點、市場與在地小吃，查找小三通轉乘與住宿選區。

[開啟旅行工具](https://tsy9542.github.io/yunxiao-xiamen-trip-planner/)

## 使用方式

- 可依地區、類型、價格、可用時間與飲食偏好篩選，點選地圖查看周邊推薦。
- 在[住宿推薦](https://tsy9542.github.io/yunxiao-xiamen-trip-planner/#stays)比較廈門、雲霄和泉州的旅宿與選區。房價與空房請直接向旅宿查詢。
- 在總覽輸入已確認的開船時間、抵達碼頭所需分鐘和通關緩衝時間，即可倒推建議出發時間。
- 從卡片開啟高德地圖，選擇自己的出發位置查詢交通時間。
- 點選卡片右上角的書籤收藏地點，實心表示已收藏，再從右下角查看、移除或複製個人清單。資料只存在目前瀏覽器。

可直接複製目前分類網址與旅伴分享。瀏覽器的上一頁和下一頁會切換分類。

## 開發與資料維護

使用 HTML、CSS 和原生 JavaScript，無需建置。於專案目錄執行 `python -m http.server 8000`，開啟 http://localhost:8000/ 。GitHub Pages 使用 main 分支根目錄。

- `index.html` 提供頁面結構與導覽。
- `css/style.css` 負責響應式版面。
- `js/app.js` 處理搜尋、選單與卡片。請先載入 `js/data.js`，其中 CARDS 為地點、HOTELS 為住宿候選。地圖用地區及名稱搜尋，不預設旅客所在位置。
- `js/recommendations.js` 補充旅宿和在地景點，載入順序在 data.js 和 app.js 之間。
- `js/shortlist.js` 管理本機收藏。兩個旅行工具使用各自的儲存鍵。

## 資料說明

提供旅行規劃參考。營業時間、票價、店家狀態、活動和班次可能變動，請在出發前查核官方公告。網站不接受訂房或訂票。
