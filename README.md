# YouBike 與時間查詢助理 (bike-time-helper)

結合 **YouBike 站點查詢工具** 與 **現在時間工具** 的 AI 助理。使用者可以用自然語言詢問目前時間、指定行政區是否有 YouBike 可以借，也可以同時詢問。

系統會根據使用者問題，自動判斷該呼叫哪一個工具：

- 詢問時間時：呼叫 `get_current_time`
- 詢問 YouBike 站點時：呼叫 `search_youbike_by_area`
- 同時詢問時間與 YouBike 時：呼叫兩個工具並整合回答

## 安裝方式

```bash
# 安裝套件
npm install

# 設定環境變數
cp .env.example .env
# 編輯 .env，填入你的 OpenAI API Key

# 執行
npm start
```

## 專案結構

```
youbike-helper-agent/
├── README.md
├── main.js                   # 主程式，註冊工具與處理對話流程
├── tools/
│   ├── timeTool.js           # 時間工具，回傳目前日期時間
│   └── youbikeTool.js        # YouBike 工具，依行政區查詢站點資訊
├── package.json
├── .env.example
└── .gitignore
```

## 測試紀錄

### 測試一：查詢現在時間

使用者輸入：
> 現在幾點？

工具呼叫：
> get_current_time

執行結果：
> 目前時間是 2026-06-24 00:50:56 (星期三)。

---

### 測試二：查詢 YouBike

使用者輸入：
> 信義區有 YouBike 可以借嗎？

工具呼叫：
> search_youbike_by_area

工具參數：
> area = 信義區

執行結果：
> 信義區目前有 113 個站點可以借 YouBike，共 126 個站點。建議前往可借車數較多的站點。

---

### 測試三：同時查詢時間與 YouBike

使用者輸入：
> 現在幾點？大安區還有 YouBike 可以借嗎？

工具呼叫：
> get_current_time
> search_youbike_by_area

工具參數：
> area = 大安區

執行結果：
> 目前時間是 2026-06-24 00:50:56 (星期三)。大安區目前仍有多個站點可以借 YouBike，建議選擇可借數量較多的站點前往。
