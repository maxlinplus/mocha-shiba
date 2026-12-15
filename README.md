# 柴犬摩卡 Mocha Shiba

專屬柴犬摩卡的互動陪伴與精選回憶網頁，收錄來自 Google Drive 的 **205 張精選照片** 與 **50 段精選影片**（共 255 個片段，全程不含人臉），依七種情緒分類呈現。

## 功能特色

- **七種情緒切換**：日常、開心、撒嬌、討零食、睡覺、興奮、委屈，支援照片與動態短片無縫播放。
- **互動陪伴小窩**：點擊摩卡照片即可摸摸頭（附愛心／肉球特效），支援「摸摸頭、給肉乾、去散步、哄睡覺」互動與智慧關鍵字對話。
- **精選相簿與 Lightbox**：依情緒、我的最愛或照片／影片篩選瀏覽，支援鍵盤左右切換與影片播放。
- **數位相框模式**：一鍵進入全螢幕相框輪播模式，顯示即時時間與溫暖語錄，適合放在平板或桌面常駐陪伴。
- **支援加到主畫面（PWA）**：手機瀏覽器可直接加入主畫面當作專屬 App 使用。

## 本地預覽

此專案為純靜態 HTML / CSS / JavaScript，無須建置步驟：

```bash
python3 -m http.server 8080
```

開啟 `http://localhost:8080` 即可瀏覽。

## 線上網址與部署

- **GitHub Pages**：[https://maxlinplus.github.io/mocha-shiba/](https://maxlinplus.github.io/mocha-shiba/)
- 每次推送至 `main` 分支時，會透過 `.github/workflows/deploy-pages.yml` 自動部署至 GitHub Pages。
- 亦附上 `vercel.json`，可隨時匯入 Vercel 或 Cloudflare Pages 部署。
