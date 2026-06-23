import json
import os

from dotenv import load_dotenv
from openai import OpenAI

from tools.time_tool import TOOL_SCHEMA as TIME_TOOL_SCHEMA
from tools.time_tool import get_current_time
from tools.youbike_tool import TOOL_SCHEMA as YOUBIKE_TOOL_SCHEMA
from tools.youbike_tool import search_youbike_by_area

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

SYSTEM_PROMPT = """你是一個可以查詢台北市 YouBike 與目前時間的智慧助理。

你可以使用兩個工具：
1. get_current_time：當使用者詢問現在時間、日期或幾點時使用。
2. search_youbike_by_area：當使用者詢問台北市某行政區是否有 YouBike 可以借時使用。

YouBike 查詢只支援台北市行政區名稱，例如：大安區、信義區、中山區、內湖區、松山區。
如果使用者只說「台北市」，請提醒他需要提供行政區名稱。
如果使用者同時詢問時間與 YouBike 的話，你需要呼叫兩個工具，並把結果整合成一段自然、清楚的回答。"""

TOOLS = [TIME_TOOL_SCHEMA, YOUBIKE_TOOL_SCHEMA]

TOOL_FUNCTIONS = {
    "get_current_time": get_current_time,
    "search_youbike_by_area": search_youbike_by_area,
}


def chat(user_input: str) -> str:
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user_input},
    ]

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=messages,
        tools=TOOLS,
    )

    message = response.choices[0].message

    while message.tool_calls:
        messages.append(message)

        for tool_call in message.tool_calls:
            fn_name = tool_call.function.name
            fn_args = json.loads(tool_call.function.arguments)

            print(f"  [工具呼叫] {fn_name}({fn_args})")

            fn = TOOL_FUNCTIONS[fn_name]
            result = fn(**fn_args)

            messages.append(
                {
                    "role": "tool",
                    "tool_call_id": tool_call.id,
                    "content": result,
                }
            )

        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=messages,
            tools=TOOLS,
        )
        message = response.choices[0].message

    return message.content


def main():
    print("=" * 50)
    print("YouBike 與時間查詢助理")
    print("輸入 'quit' 結束對話")
    print("=" * 50)

    while True:
        user_input = input("\n你: ").strip()
        if not user_input:
            continue
        if user_input.lower() in ("quit", "exit", "q"):
            print("再見！")
            break

        reply = chat(user_input)
        print(f"\n助理: {reply}")


if __name__ == "__main__":
    main()
