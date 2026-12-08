# Arky & Sinta · 婚禮相簿

11月26日 · November 26 · 26 November

私人三語婚禮相簿網站，包含 13 個分類、329 張真實相片瀏覽版及 13 個相簿 ZIP。中文、英文與印尼文同時顯示。

線上私人相簿：[Arky & Sinta](https://arky-sinta-wedding-album.infinitelovelight000.chatgpt.site)

## 執行

需要 Node.js 18 或更新版本，毋須安裝額外套件：

```sh
node serve.mjs
```

然後開啟終端顯示的本機網址。可直接將 `dist/` 部署到支援靜態檔案的託管服務。

## 內容

- `dist/index.html`、`style.css`、`covers.css`：白底金字、花紋及響應式版面。
- `dist/app.js`、`covers.js`：相簿、放大瀏覽、精選隨機輪播、溶解過渡及同步縮圖。
- `dist/albums.json`：分類次序、三語名稱、原檔名與 Drive 檔案對應。
- `dist/photos/`：329 張最長邊 1600px 的瀏覽版相片。
- `dist/downloads/`：13 個已核對檔名及內容的相簿瀏覽版 ZIP。

單張及整輯原圖繼續透過原 Google Drive 權限存取。此儲存庫保持私人，未啟用 GitHub Pages 或公開分享。

## 檢查

```sh
node check.mjs
node check-covers.mjs
```

`prepare-downloads.mjs` 可從瀏覽版相片重新產生相簿 ZIP。
