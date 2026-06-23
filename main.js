import "dotenv/config";
import readline from "node:readline";
import OpenAI from "openai";
import { timeToolDef, getCurrentTime } from "./tools/timeTool.js";
import { youbikeToolDef, searchYoubikeByArea } from "./tools/youbikeTool.js";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `你是一個可以查詢台北市 YouBike 與目前時間的智慧助理。

你可以使用兩個工具：
1. get_current_time：當使用者詢問現在時間、日期或幾點時使用。
2. search_youbike_by_area：當使用者詢問台北市某行政區是否有 YouBike 可以借時使用。

YouBike 查詢只支援台北市行政區名稱，例如：大安區、信義區、中山區、內湖區、松山區。
如果使用者只說「台北市」，請提醒他需要提供行政區名稱。
如果使用者同時詢問時間與 YouBike 的話，你需要呼叫兩個工具，並把結果整合成一段自然、清楚的回答。`;

const tools = [timeToolDef, youbikeToolDef];

const toolHandlers = {
  get_current_time: () => getCurrentTime(),
  search_youbike_by_area: ({ area }) => searchYoubikeByArea(area),
};

async function chat(userInput) {
  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: userInput },
  ];

  let response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    tools,
  });

  let assistantMsg = response.choices[0].message;

  while (assistantMsg.tool_calls) {
    messages.push(assistantMsg);

    for (const toolCall of assistantMsg.tool_calls) {
      const fnName = toolCall.function.name;
      const fnArgs = JSON.parse(toolCall.function.arguments);

      console.log(`  [工具呼叫] ${fnName}(${JSON.stringify(fnArgs)})`);

      const handler = toolHandlers[fnName];
      const result = await handler(fnArgs);

      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: result,
      });
    }

    response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      tools,
    });
    assistantMsg = response.choices[0].message;
  }

  return assistantMsg.content;
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function prompt() {
  rl.question("\n你: ", async (input) => {
    const trimmed = input.trim();
    if (!trimmed || ["quit", "exit", "q"].includes(trimmed.toLowerCase())) {
      console.log("再見！");
      rl.close();
      return;
    }

    try {
      const reply = await chat(trimmed);
      console.log(`\n助理: ${reply}`);
    } catch (err) {
      console.error(`\n錯誤: ${err.message}`);
    }

    prompt();
  });
}

console.log("=".repeat(50));
console.log("YouBike 與時間查詢助理");
console.log("輸入 quit 結束對話");
console.log("=".repeat(50));

prompt();
