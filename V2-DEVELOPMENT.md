# 羽序官網 V2.0 Beta 2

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

## Beta 1 測試方式
- Node 22+：`node --test tests/qa.mjs`（不需額外 npm 套件）。
- 真實瀏覽器測試：安裝 Python Playwright 與 Chromium 後執行 `python tests/browser-qa.py`；自動開啟暫時本機 HTTP 服務，不部署正式網站。
- 開發分支 CI（如 GitHub Actions 可用）僅進行測試，不發布站點。
- 本機 15 個 HTML、284 個相對連結及 4 個圖片已靜態校驗；9 項功能回歸測試通過。修正手機選單 aria-label、Escape 焦點還原及對 Object.hasOwn 缺失的相容性問題；手機短視窗選單加上可捲動及 44px 操作區。
- 測試環境原有 Chromium 執行檔缺失，安裝下載遭拒，本機未完成真實桌機/手機畫面驗收。外部 Clibo 委託頁可開啟；兩個 X 與 Discord 本輪搜尋工具無法重新驗證（不代表連結失效）。正式合併前應檢查真實瀏覽器測試及外部連結。


## Beta 2
- Beta 1 GitHub Actions 成功完成七種解析度、154 項真實 Chromium 檢查及 9 項回歸測試，執行環境鎖定 Ubuntu 24.04。
- 改善成員目錄的圖片／文字卡片布局、個人頁閱讀排版、分類返回路徑、目前頁面提示、鍵盤跳至主要內容、焦點對比及手機觸控範圍。保留所有公開資料及世界觀純文字。
- CI 加入桌機與手機 8 種頁面各一張全頁截圖，供人工核對（GitHub Actions artifact，保留 14 天）。未部署；Safari 與實體手機仍需驗收。
- 不新增公告、招募日期、合作夥伴或外部連結；Clibo 可驗證，Discord 與兩個 X 外部目的地仍待直接確認。

## Beta 2 Discord 連結修正
- 2026-12-23：全站 15 頁、18 處官方 Discord 入口統一換成新邀請網址：https://discord.gg/kAsdC5jS5S 。已實際確認 Discord 邀請頁顯示羽序，未加入伺服器或建立帳號；邀請期限仍應由管理端確認。
- 新增全站邀請連結回歸測試；保留開發分支，不部署 main。
