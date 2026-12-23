# 羽序官網 V2.0 Alpha 1

此分支為審閱版本；不要在審閱前合併 main。原有 GitHub Pages 網站不受影響。

## 開發與本機預覽
下載分支或 checkout 後，在 Visual Studio Code 使用 Live Server，或執行 `python -m http.server 8000`，開啟 http://localhost:8000/ 。無須 Node 或額外伺服器。

## 公開資料管理
`assets/public-data.js` 只存放本人已同意公開的資料（公開 GitHub 分支也能被閱覽）。未批准資料、私人聯絡方式及原始內部文件絕不能進入這個 repository。approved 欄位是顯示規則，並非安全或存取控制。

成員格式：id（唯一 ASCII 小寫 slug）、category（artists / partners / creators / illustrators / editors / designers / founder）、name、summary、bio、image（已授權 asset 或 HTTPS）、links（{label,url} 陣列）、works（{image,alt} 陣列）、approved: true。個人頁網址 profile.html?id=成員ID。若尚無成員，顯示敬請期待。改動資料前先確認素材著作權與成員同意。

公告格式：id（唯一 slug）、date（YYYY-MM-DD）、title、summary、body、approved: true。公告詳情頁 news.html?id=公告ID。只在官方確認後才加入公告。

已納入經同意公開的創始人及首批合作夥伴；額外官方社群網址及正式公告尚待提供，本版不宣稱招募已開放。

## Alpha 3
合作夥伴總覽 collaborators.html，新增 creators.html、designers.html。合作總覽排除旗下藝人與創始人。未提供個人圖片或作品時保留文字介紹與已提供的對外連結。

## Alpha 4
新增 world.html 純文字世界觀專區「群羽之境」，保留原 Logo 及深紫色風格，沒有新增任何圖片或媒體。所有頁面導覽、首頁及品牌歷程均提供入口。幻想稱呼僅為敘事設定，不代表現實職務或契約權限。
