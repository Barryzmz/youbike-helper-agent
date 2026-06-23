import json
from datetime import datetime, timezone, timedelta


TOOL_SCHEMA = {
    "type": "function",
    "function": {
        "name": "get_current_time",
        "description": "取得目前日期與時間",
        "parameters": {
            "type": "object",
            "properties": {},
            "required": [],
        },
    },
}

WEEKDAY_NAMES = [
    "Monday", "Tuesday", "Wednesday", "Thursday",
    "Friday", "Saturday", "Sunday",
]


def get_current_time() -> str:
    tz = timezone(timedelta(hours=8))
    now = datetime.now(tz)
    result = {
        "date": now.strftime("%Y-%m-%d"),
        "time": now.strftime("%H:%M:%S"),
        "weekday": WEEKDAY_NAMES[now.weekday()],
        "message": f"目前時間是 {now.strftime('%Y-%m-%d %H:%M:%S')}",
    }
    return json.dumps(result, ensure_ascii=False)
