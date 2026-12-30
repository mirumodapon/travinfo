# 旅遊小書

一個純前端的旅遊小書網站：首頁列出所有旅程與行程規劃，每個旅程都能單獨安裝成可離線使用的 PWA。

## 結構

```
packages/core   資料格式、載入與驗證、排序、搜尋、下一站
packages/ui     Framework7 React 頁面與 Rosé Pine 主題
packages/site   travel-site 指令：dev、build、preview、預渲染、PWA
apps/travel     設定與資料
```

## 指令

```sh
pnpm install
pnpm build                         # 建置所有 packages
pnpm --filter @travel/travel dev   # 開發伺服器
pnpm --filter @travel/travel build # 輸出到 apps/travel/dist/
pnpm check                         # typecheck 與測試
```

`travel-site dev` 與 `preview` 接受 `--port <number>` 與 `--host`。

## 資料

所有資料都在 `apps/travel/`，Markdown 加 YAML frontmatter；建置時會驗證，有問題會列出檔案與原因。

**地點** `places/**/*.md`：檔名就是 id，資料夾層級隨意。

```yaml
name: 京都
parent: kansai          # 選填，上層地區的 id
aliases: [Kyoto]        # 選填，搜尋用
coordinates: { lat: 35.0116, lng: 135.7681 }  # 選填
```

**旅程** `travels/<slug>/`，資料夾名稱只能用小寫英文、數字和 `-`。

```
index.md       title、startDate、endDate、timezone、destinations、tags、summary、banner
days/01.md     第 1 天的 stops（time、end、place、note），本文是當天說明
memos/*.md     備忘錄，frontmatter 只有 title
todos.md       Markdown 任務清單，可以用 ## 分組
icon.png       選填，PWA 圖示，建議 1024×1024
banner.jpg     選填，在 index.md 寫 banner: banner.jpg
```

**行程規劃** `booklets/<slug>/`：和旅程一樣，但用 `days: 7` 取代日期與時區，只有 `days/`。

Markdown 裡可以用相對路徑引用同一個資料夾裡的圖片。

## 部署

`dist/` 是純靜態檔案，每個路由都有自己的 `index.html`，也會產生 `404.html` 與 `.nojekyll`，可以直接放到 GitHub Pages。放在子路徑時，在 `travel.config.ts` 設定 `base`，例如 `base: '/travel/'`。

## PWA

- 每個旅程有自己的 manifest 與 service worker，範圍是 `/travels/<slug>/`，可以分別安裝
- 安裝後可以完全離線使用；網站更新後，連線開啟時會在背景下載新版，再次開啟時換上
- 待辦勾選、主題、最後看到的頁面都只存在該裝置
- iOS 的 Safari 與加到主畫面的 PWA 不共用儲存空間，在 Safari 勾選的待辦不會出現在已安裝的旅程裡，反之亦然
