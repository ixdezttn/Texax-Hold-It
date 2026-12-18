# 決戰小便斗（Texas Hold It）網頁版

支援 **2–6 人即時連線** 與 **單人 AI 機器人** 的美式西部復古卡通風格網頁桌遊，相容手機與電腦瀏覽器，可直接部署至 **GitHub + Render** 讓朋友透過公開網址隨時連線遊玩！

## 特色功能
* **100% 還原 13 張實體牛仔牌（SVG 向量插畫）**：
  * 朝 🐍 毒蛇噴尿 × 4（斗篷槍手、蒙面悍匪、寬帽大盜、高帽老警長）
  * 朝 🌵 仙人掌噴尿 × 4（醉酒牛仔、咬錢富豪、紅巾游俠、雪茄狂徒）
  * 雙向放屁王 × 1（雙響屁王）
  * 安全無事 × 4（口哨牛仔、黑衣紳士、淑女名媛、噴茶貴族）
* **完整規則支援**：偷看並撒謊聲明、換位（鎖定檢查）、上廁所霸佔小便斗、憋住倒數收尾、淘汰後幽靈偷看搗亂、平手一對一決鬥。
* **單人測試與 AI 機器人**：首頁支援一鍵「單人快速開局（1人 + 3位 AI）」，大廳亦可自由增減 AI 補位至 2–6 人。
* **手機／電腦跨裝置連線**：支援房號加入、一鍵複製邀請連結、斷線自動重連、內建西部音效與 Render 休眠喚醒連線提示。

---

## 部署至 GitHub + Render 教學（免費公開網址）

### 步驟 1：推上 GitHub
1. 登入 [GitHub](https://github.com) → 右上角 `+` → **New repository**。
2. 命名為例如 `texas-hold-it`（選擇 Public 或 Private 皆可），**不要勾選** Add a README / .gitignore，點 **Create repository**。
3. 在本機專案資料夾 `C:\xci\ant\run\Texax Hold It` 打開終端機，執行（將網址換成你剛建立的 repo 網址）：
   ```bash
   git remote add origin https://github.com/<你的帳號>/texas-hold-it.git
   git push -u origin main
   ```

### 步驟 2：連接 Render 部署（推薦 Blueprint 一鍵設定）
1. 前往 [Render](https://render.com) 並使用 GitHub 帳號登入。
2. 點右上角 **New +** → 選擇 **Blueprint**（或選 **Web Service**）。
3. 選擇剛剛推上去的 `texas-hold-it` 儲存庫：
   * 若選 **Blueprint**：Render 會自動讀取專案內的 `render.yaml`（已自動設定好新加坡機房、Free 方案、建置指令與健康檢查），直接按 **Apply** 即可！
   * 若選 **Web Service**：手動確認以下欄位即可：
     * **Region**：`Singapore`（台灣連線最快）
     * **Build Command**：`npm install --include=dev && npm run build`
     * **Start Command**：`npm start`
     * **Instance Type**：`Free`
4. 等待約 1–2 分鐘部署完成，Render 會給你一個專屬公開網址（例如 `https://texas-hold-it.onrender.com`），傳給朋友就能用手機或電腦連線一起玩！

> **小提醒**：Render 免費方案在 15 分鐘沒人開啟時會自動休眠，下次打開網址時畫面會自動顯示「正在喚醒伺服器」，等待約 20–40 秒連上後就能正常開房遊玩。

---

## 本機開發啟動方式
```bash
npm install
npm run build
npm start
```
啟動後開啟 `http://localhost:3000`。
