# travinfo

一個純前端的旅遊小書網站：首頁列出所有旅程與行程規劃，每個旅程都能單獨安裝成可離線使用的 PWA。

## 結構

```
packages/core   資料格式、載入與驗證、排序、搜尋、下一站
packages/ui     Framework7 React 頁面與 Rosé Pine 主題
packages/site   travinfo 指令：dev、build、preview、預渲染、PWA
apps/travel     設定與資料
```

## 指令

```sh
pnpm install
pnpm build                         # 建置所有 packages
pnpm --filter @travinfo/travel dev   # 開發伺服器
pnpm --filter @travinfo/travel build # 輸出到 apps/travel/dist/
pnpm check                         # typecheck 與測試
```

`pnpm --filter @travinfo/travel check-content` 只檢查設定檔與資料、不建置：設定檔欄位、每個 Markdown 的 frontmatter、檔案放的位置、本文引用的圖片與檔案是否存在，有問題會列出檔案與原因。

`travinfo dev` 與 `preview` 接受 `--port <number>` 與 `--host`。`build` 可以用 `--base <path>` 蓋過設定檔的 `base`，例如 `pnpm --filter @travinfo/travel build --base /travinfo/`。

## 資料

所有資料都在 `apps/travel/`，Markdown 加 YAML frontmatter；建置時會驗證，有問題會列出檔案與原因。給 LLM 看的英文版資料格式說明在根目錄的 [`llm.txt`](llm.txt)。

**地點** `places/**/*.md`：檔名就是 id，資料夾層級隨意。

```yaml
name: 京都
parent: kansai          # 選填，上層地區的 id
aliases: [Kyoto]        # 選填，搜尋用
license: CC BY 4.0      # 選填，這份介紹的授權
link: https://ja.wikipedia.org/wiki/京都市  # 選填，介紹連結
coordinates: { lat: 35.0116, lng: 135.7681 }  # 選填
```

`link` 可以只寫一個網址，也可以寫成清單；每一項可以是網址，或用 `label` 自訂顯示的名稱。沒寫 `label` 時依網站命名，例如 Google 地圖、維基百科，其他網站顯示網域。

```yaml
link:
  - https://maps.app.goo.gl/abc
  - { label: 官網, url: "https://kyoto.travel/" }
```

本文是地點介紹，會出現在每個造訪它的旅程與規劃的景點頁；圖片放在同一個資料夾，用相對路徑引用。

**旅程** `travels/<slug>/`，資料夾名稱只能用小寫英文、數字和 `-`。

```
index.md       title、startDate、endDate、timezone、destinations、tags、summary、banner、license
days/01.md     第 1 天的 stops，本文是當天說明
memos/*.md     備忘錄，frontmatter 有 title，選填 catalog（分類）、order、refOnly
places/**/*.md 選填，只屬於這個旅程的地點，格式和共用的 places/ 一樣
todos.md       Markdown 任務清單，可以用 ## 分組
icon.png       選填，PWA 圖示，建議 1024×1024
banner.jpg     選填，在 index.md 寫 banner: banner.jpg
```

每一站：

```yaml
stops:
  - time: "08:20"
    end: "11:00"                    # 選填
    title: 華航 CI120 桃園 → 那霸     # 和 place 至少要有一個；兩個都有時顯示 title
    place: naha-airport              # 選填，places/ 裡的地點 id；不在 places/ 裡就當成名稱直接顯示
    kind: flight                     # 選填，決定圖示與標籤
    note: 起飛前 2 小時到機場          # 選填
    move: 開車約 20 分               # 選填，到下一站的交通
    info:                            # 選填，更多資訊，每一項寫 place、memo、url 其中一個
      - { memo: flight, label: 電子機票 }   # memos/ 裡的備忘錄（檔名），只有旅程可以用
      - { memo: transport#508 公車 }        # 指到備忘錄裡的某個標題
      - { place: naha-city }                # places/ 裡的地點
      - { url: "https://example.com/", label: 報到須知 }
```

`label` 是清單上顯示的名稱，沒寫時備忘錄用它的 title（有指到標題時是「title・標題」）、地點用它的 name、網址依網站命名。只有一項時可以不寫成清單。

`memo` 的 `#` 後面寫備忘錄裡的標題文字，或是標題的 id；建置時會檢查標題是否存在，打開時會捲到那個標題。Markdown 的每個標題都會自動產生 id：保留文字與數字、空白換成 `-`、英文轉小寫，例如 `## 508 公車` 是 `508-公車`；同名的標題依序加上 `-1`、`-2`。

卡片有去處時右下角會出現 i：去處包括 place 的介紹文與每個 link，以及 info 的每一項。只有一個時直接打開，有好幾個時跳出清單選擇；info 那一項有寫 `label` 時，就算只有一個也會跳出清單，讓人先看到 label 再決定。info 引用的地點也會列在旅程的景點頁。

`kind` 可以是 flight、train、bus、car、walk、ferry、food、cafe、sight、shopping、hotel、activity。

旅程自己的 `places/` 適合只有這趟會去的小店：其他旅程看不到它們，id 不能和共用的 places/ 重複，`parent` 可以指向共用的地點。`destinations` 只能用共用的地點。

備忘錄在列表上依 `catalog` 分組，沒寫分類的排在最前面；點開會進到單獨的一頁，網址是 `memos/<檔名>/`。`order` 是數字，小的在前，沒寫的排在有寫的後面，同順序再依檔名。`refOnly: true` 的備忘錄平常不出現在列表與數量裡，只能從某一站的 `info` 打開，返回時回到行程；列表上方的「顯示全部」開關可以把它們一起列出來，並標示「從行程引用」；沒有任何一站引用它時建置會失敗。

**行程規劃** `booklets/<slug>/`：和旅程一樣，但用 `days: 7` 取代日期與時區，只有 `days/` 與 `places/`。

Markdown 裡可以用相對路徑引用同一個資料夾裡的圖片。

## 部署

`dist/` 是純靜態檔案，每個路由都有自己的 `index.html`，也會產生 `404.html` 與 `.nojekyll`，可以直接放到 GitHub Pages。放在子路徑時，在 `travinfo.config.ts` 設定 `base`，例如 `base: '/travel/'`。

## 使用者自己新增的內容

旅程的備忘錄與待辦，除了寫在 repo 裡的，使用者也可以在頁面上自己新增、編輯、刪除。這些只存在該裝置的 localStorage，不會同步給旅伴，也不會出現在 repo 裡。

## 介面語言

介面有繁體中文與英文，預設跟著瀏覽器的語言，也可以在設定頁切換，選擇存在該裝置的 localStorage（`travel:lang`）。只翻譯介面，旅程、地點與備忘錄的內容維持原文。預渲染的頁面使用 `travinfo.config.ts` 的 `lang`，瀏覽器語言不同時，載入後才換成對應的語言。

字串在 `packages/ui/src/i18n/`：`zh-hant.ts` 定義所有字串，`en.ts` 的型別由它推導，少翻一個就無法通過型別檢查。

## 字型

使用[昭源環方 Chiron GoRound TC](https://github.com/chiron-fonts/chiron-go-round-tc)，透過 `@fontsource-variable/chiron-goround-tc` 依 unicode-range 分片提供。字型以 SIL Open Font License 1.1 授權，原始授權檔放在專案根目錄的 `licenses/chiron-goround-tc/`，建置時會複製到 `dist/licenses/`，設定頁也有連結。

## CI

- `test.yml`：開到 `main` 的 pull request 會跑 `pnpm check`（型別檢查與測試）
- `gh-page.yml`：開到 `gh-page` 的 pull request 只能修改 `apps/travel/travinfo.config.ts` 與 `travels/`、`booklets/`、`places/` 底下的檔案，改到其他檔案會留言列出並直接關閉；接著跑 schema-check（`travinfo check`）與 `pnpm check`，都通過後自動 merge，接著觸發部署；草稿 PR 與從 fork 開的 PR 不會自動 merge
- `pages.yml`：只部署 `gh-page` 分支，推到 `gh-page` 或由上一步觸發時建置並部署到 GitHub Pages；base 路徑取自 Pages 的設定，用自訂網域時是 `/`，否則是 `/travinfo/`
- `check.yml`：前兩者共用的測試步驟
- 第一次使用前，要在 repo 的 Settings → Pages 把 Source 設成 GitHub Actions，並在 Settings → Environments → github-pages 允許 `gh-page` 分支部署；如果 `gh-page` 有分支保護，要讓 GitHub Actions 能 merge
- 依賴更新交給 Renovate（`renovate.json`），每週一早上開 PR；要先在 repo 安裝 Renovate GitHub App

## PWA

- 每個旅程有自己的 manifest 與 service worker，範圍是 `/travels/<slug>/`，可以分別安裝
- 安裝後可以完全離線使用，每個旅程大約下載 3.5 MB，字型只會預先下載該旅程用到的分片
- 網站更新後，連線開啟時會在背景下載新版，再次開啟時換上；也可以在設定頁按「檢查更新」立即更新
- 設定頁會顯示版本，格式是 `v<版本> (<commit>)`，例如 `v1.0.0-beta (36c67ec)`，以及建置時間；版本取自 `packages/site/package.json`，`dist/version.json` 記錄同樣的資訊，不會被快取
- 待辦勾選、自己新增的備忘錄與待辦、主題、最後看到的頁面都只存在該裝置
- iOS 的 Safari 與加到主畫面的 PWA 不共用儲存空間，在 Safari 勾選或新增的待辦不會出現在已安裝的旅程裡，反之亦然

## 授權

- 程式碼以 [MIT](LICENSE) 授權
- 旅程、規劃與地點的內容（`apps/travel/` 裡的 `travels/`、`booklets/`、`places/` 的 Markdown 與圖片）不在 MIT 範圍內，每份內容在 frontmatter 的 `license` 個別標示授權，會顯示在該頁最下方；沒有標示的內容未授權他人使用
- 字型等第三方檔案依各自授權，原始授權檔放在專案根目錄的 `licenses/`，例如 `licenses/chiron-goround-tc/LICENSE.md`；建置後也會出現在 `dist/licenses/`
