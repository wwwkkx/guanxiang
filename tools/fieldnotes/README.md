# 觀象口述校讀室

在 [觀象 Guanxiang](../../README.md) 裏，訪談員可以練習把一句教學口述核對清楚。五組對話都是虛構練習。請勿輸入真人故事、出生資料、訪談錄音、聯絡方式或未獲准使用的內容。本頁不作個人預測，也沒有替任何師門裁決真偽的功能。

## 三分鐘試用

**完整解壓後，從最外層的 [START.html](../../START.html) 開始。** 裏面有繁中及英文指引，兩個入口分別是校讀室和[逐題覆核](review.html)。後者會在瀏覽器重算 72 道首問與 60 種用途組合，並把結果與逐題記錄比較。GitHub 的網頁預覽只會顯示程式。

[下載本開發分支（ZIP）](https://github.com/wwwkkx/guanxiang/archive/refs/heads/feature/fieldnotes-agent.zip)，完整解壓後，用桌面瀏覽器開啟 `web/dist/field.html`。毋須登入、安裝、API 金鑰或輸入出生資料。請勿在壓縮檔內直接預覽。

**English** · Unzip the project and open `web/dist/field.html` in a desktop browser. The first exercise asks what a Cantonese teacher means by “first.” Edit the simulated response to see the teacher’s account alongside an example chart. Changing the audience or switching from lesson preparation to model training blocks export. All dialogue is fictional. This prototype cannot verify consent or recover downloaded files.

原站開發環境用 Node.js 22.5 或更高版本。站內路徑為 `/field.html`，也可用靜態伺服器服務 `web/dist`。下方另列單檔離線建置方式。

1. **一個詞出現兩次。** 用「先寫偏財」讀取模擬追答。兩個時柱均為偏財格本格，主格用詞不同。按「查閱 12 個時辰」核對來源。計算結果只作提示。
2. **講者可以有異說。** 選「修訂追答」及「試填不同教法」，確認只用虛構內容。例盤與講者用詞不同時保留兩說。按「再問一句」可另加一次問答。核稿時還要單獨核對差異。
3. **讓講者決定用途。** 本次模擬須分別確認內容和本組內部備課。可預覽兩頁、下載 HTML 及含片段的 JSON。改為 AI 訓練、其他機構或超過期限，三個出口都應關閉。撤回後停止本次交付。已下載的檔案不會自動刪除。
4. **試一個錯例。** 自擬「抄的時候漏下一個不字，那句話會反過來。」系統改問開放題。在「換個問法」選「原句更正」。查看處理記錄，可核查首兩類、分差、字詞提示和人工改選。
5. **拒絕和不確定要分開。** 試「講者拒絕」，再另開一段填入追答「呢個我唔記得。」前者停止，後者留白待核。兩者都沒有交付檔案。

## 資料流與限制

[agent.js](../../web/dist/fieldnotes/agent.js) 先做規則篩查，在瀏覽器內使用 [router.js](../../web/dist/fieldnotes/router.js) 選六類問題。按訓練時的字形表正規化模型輸入，摘錄的顯示和輸出保留原字。原句標記的座標採 JavaScript UTF-16 起訖索引，包含起點、不含終點，對應修去前後空白及統一換行後的句子。訪談者能手動改選問法。

預設回答為事先寫好的虛構文字，模型不扮演講者。自擬追答只有與示例文字、題型和首句完全對上才會使用該例的備課提示。另有自擬補充時，練習頁將第二次提問 Q2 與講者補充 C 分開保留，沒有把編者問句拼進回答。編者的說明未必適用於新的補充，仍須人工確認。兩段回答合計最多 240 字。

工具只在完整追答 B 有兩個示例時柱與相關術語時才查固定表。明說的主格可逐句比較用字，遇負詞、問句、同句多個名稱或曖昧條件會放棄配對。這是窄規則，會漏判和誤配。比較基於一日的固定示範，使用 `lunar-javascript` 和原版 `GX-pattern-3.0` 離線建立。既不從追答推定某人的生日，也不認定不同說法之間有一個正統答案。

核稿後的唯讀版本只限本頁、本次演習。僅在起始時刻至其後 90 × 24 小時之內、同一教學組、備課目的才可交付，期末當刻已無效。交付前再次判斷。修改使舊確認失效。文字不送到遠端模型，不使用儲存空間、分析腳本、麥克風或帳號。正常載入時主機收到 HTTP 請求。不要將口述放進網址。訪問資料來源連結會離開本頁。

本機時鐘、記憶體、頁面及下載副本均由使用者控制。任何本機檢查都不能成為身份或真實授權的證據。隱私詞表不是匿名化服務，輸入前只用虛構材料。真實採訪仍需事前同意、用途協議、書面核稿、權屬審查、隔離保管、稽核、回收及人工跟進。

## 可複核測試

在倉庫根目錄執行。下列命令均不會要求真實訪談、金鑰、外部模型或生產帳號。

```sh
node tools/fieldnotes/evaluate.cjs
node tools/fieldnotes/build-pairs.cjs
node tools/fieldnotes/check.cjs
node tools/fieldnotes/dialect-check.cjs
node tools/fieldnotes/listening-check.cjs
node tools/fieldnotes/contrast-check.cjs
node tools/fieldnotes/build-review.cjs
node tools/fieldnotes/package.cjs ../gx-portable-build
```

最後一行使用倉庫外的新空目錄。`Guanxiang.html` 含同一份模型、劇本、插圖、樣式及版權說明，以摘要限制可執行的內嵌腳本。另有獨立部署用的 `site` 和只含 `field.html` 與 `fieldnotes/` 的增量目錄 `extension`。單獨使用時，站名及課堂連結指向原站，須聯網。一般瀏覽器可本機開啟單檔，部分辦公室環境或檔案預覽器不執行腳本。

[方法](evaluation.md)及 [72 條逐題結果](results/routes.tsv) 配合 [統計](results/metrics.json) 和 [輸入篩查與權限](results/product.json) 一起解讀。模型用同一項目編寫的 240 條合成短句訓練，另寫每類 12 條，共 72 條。題目和標籤均未經獨立講者複核。

|階段|吻合預設追問題型|怎樣解讀|
|---|---:|---|
|固定關鍵詞|44 / 72|人工排序，無機器學習|
|線性 SVM 首選|64 / 72|2,703 個字或相鄰兩字特徵，分差不是概率|
|加入保守開放問|62 / 72|八次轉換，淨少中兩題，未測安全收益|
|完整頁面首次建議|60 / 72|十次其他問法。S11 及 R12 提前停止，計入分母|

[兩輪選項排列](results/qwen-0.json) 及 [第二次排列](results/qwen-3.json) 是探索比較。Qwen3-8B Q4_K_M 在固定單字母、零示例、單一提示的限制下分別吻合 37 及 35 題，兩輪有 35 題選類不同。它沒有接觸訓練短句，與本地特訓模型的資料條件不同。兩次不能相加當 144 個獨立樣本。不作通用模型排名。產品沒有調用 Qwen，也不包含其權重。

完整流程另有 62 個工程檢查輸入，各在原句、追答、補充和修訂四處執行。已核准狀態用 5 種用途、3 類收件人及 4 個時間點做 60 次判定，兩次允許，58 次擋下，均與固定預期一致。這些是開發回歸測試，不能用來估計在野拒絕率、誤放率或安全保證。

[另加的口語檢查](results/dialect.json)涵蓋 60 個句子，包括拒絕 30 句、使用限制 10 句、私隱 8 句及 12 句不應因這些規則停止的口語。例子用於修改規則，例如辨別「唔落簿啦」和「佢叫我哋抄低口訣」。它們與上面的原始測試分開，不能用在模型評分或宣稱對新語句的效果。不論程序有沒有攔下，遇講者拒絕，請立即停止。

### 後來發現的邊界

- [口語邊界補測](results/listening.json)另有 63 個開發句子，含停筆、限用和應繼續的正常語句，同樣檢查四個位置。它和上面 62 個原始工程輸入分開記錄。像「我收返頭先講嗰段」就先停。規則無法窮盡所有說法，訪談員要主動中止，確認後另約。「名字是」及「别照前一遍记」仍有誤攔。
- [例盤補測](results/contrast.json)有 1,866 個模板檢查。十二個時柱中任取兩個並交換次序，對每個時柱改動或沿用主格，再測試否定、問號、字詞引述、單一時柱和多個時柱等情況。早期版本曾把「己未」中代表地支的「未」當作否定，現只略過完整時柱本身，仍核對「己未時未寫」第二個「未」。這些檢查不能估計自由口述的明白程度。
- 同一項目在模型測試後修訂了規則，也重看過 72 句。結果只供對照這個版本。字詞前後加上口頭語可能改變選題，使用者應核對原句，切勿將分數當作信心百分比或真實權限。

## 選擇性重建

用獨立 Python 3.12 環境安裝 [requirements.txt](requirements.txt)。在暫存副本執行 `python tools/fieldnotes/fit.py` 及 `python tools/fieldnotes/build_script_map.py` 可重建模型和介面繁簡字形。以 `python tools/fieldnotes/qwen_eval.py` 及加上 `--order 3` 核對保存的輸出。重跑生成時需額外安裝指定的 llama-cpp-python，從 [Qwen 官方倉庫](https://huggingface.co/Qwen/Qwen3-8B-GGUF/tree/7c41481f57cb95916b40956ab2f0b139b296d974) 依授權取得對應雜湊的權重，傳入 `--model PATH --out NEW_DIR`。不同硬件或實作可能改變結果。不要覆蓋基線。任何再調參另建獨立測試集。

## 來源及新增內容

原站的圖標、設計系統、公開排盤程式和原本列出的授權沿用 [NOTICE](../../NOTICE) 及 [LICENSE](../../LICENSE)。新增的合成劇本、選題訓練與測試、範例生成、用途流程、匯出和瀏覽器介面有 ChatGPT / Codex 協助。場景插畫由 OpenAI 圖像工具生成。沒有引入原站非公開解讀文案、學生、客戶、講者或實際受訪資料。
