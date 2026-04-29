# Coolors Picker 本機選色工具

這是一個輕量的本機選色工具，適合在製作簡報、文件、提案或設計稿時，快速取得圖片或畫面上的顏色資訊。

## 功能

- 點擊圖片畫布取得顏色。
- 顯示 `RGB`、`CMYK / YMCK`、`HEX` 色碼。
- 支援上傳圖片、拖曳圖片、貼上截圖。
- 可輸入線上圖片網址，若網站允許跨來源讀取即可取色。
- Chrome / Edge 可使用原生螢幕取色。
- 不支援原生螢幕取色時，可用「擷取畫面」作為備援。
- 可複製色碼，並保留最近的取色紀錄。

## 瀏覽器支援

- Chrome / Edge：原生「螢幕取色」支援最好，使用的是 `EyeDropper API`。
- Safari：原生螢幕取色可能無法使用。建議改用「擷取畫面」，或先截圖後貼到工具中取色。
- GitHub Pages 使用 HTTPS，較適合部署這類需要瀏覽器權限的靜態工具。

## 本機啟動

在這個資料夾中執行：

```bash
python3 -m http.server 8000
```

然後打開：

```text
http://localhost:8000/
```

如果你是在上一層資料夾啟動伺服器，請打開：

```text
http://localhost:8000/coolors-picker/
```

也可以使用 Coolors 命名路徑：

```text
http://localhost:8000/coolors-picker/coolors/
```

## 部署到 GitHub Pages

1. 建立一個 GitHub repository。
2. 將這個資料夾內的檔案推上 GitHub。
3. 進入 GitHub repository 頁面。
4. 前往 `Settings` -> `Pages`。
5. `Source` 選擇 `Deploy from a branch`。
6. Branch 選 `main`，資料夾選 `/root`。
7. 儲存後等待 GitHub 發布網站。

發布後網址通常會像這樣：

```text
https://你的帳號.github.io/你的-repository/
```

## 檔案說明

- `index.html`：主要工具頁面。
- `coolors/index.html`：Coolors 命名路徑版本。
- `styles.css`：版面與視覺樣式。
- `app.js`：取色、圖片載入、複製與紀錄邏輯。

## 注意事項

CMYK 是由 sRGB 近似轉換而來。若要用於正式印刷，建議再依照印刷流程或設計軟體中的色彩描述檔確認數值。
