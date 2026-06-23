import json
import requests

TOOL_SCHEMA = {
    "type": "function",
    "function": {
        "name": "search_youbike_by_area",
        "description": "依台北市行政區名稱查詢 YouBike 站點與可借車輛數",
        "parameters": {
            "type": "object",
            "properties": {
                "area": {
                    "type": "string",
                    "description": "台北市行政區名稱，例如：大安區、信義區、中山區",
                },
            },
            "required": ["area"],
        },
    },
}

YOUBIKE_API_URL = (
    "https://tcgbusfs.blob.core.windows.net/dotapp/youbike/v2/youbike_immediate.json"
)


def search_youbike_by_area(area: str) -> str:
    try:
        resp = requests.get(YOUBIKE_API_URL, timeout=10)
        resp.raise_for_status()
        data = resp.json()
    except Exception:
        return json.dumps(
            {
                "area": area,
                "totalStations": 0,
                "availableStations": 0,
                "stations": [],
                "message": "無法取得 YouBike 資料，請稍後再試。",
            },
            ensure_ascii=False,
        )

    matched = [s for s in data if s.get("sarea") == area]

    if not matched:
        return json.dumps(
            {
                "area": area,
                "totalStations": 0,
                "availableStations": 0,
                "stations": [],
                "message": (
                    "目前只支援台北市行政區查詢，"
                    "請輸入例如：大安區、信義區、內湖區。"
                ),
            },
            ensure_ascii=False,
        )

    stations = []
    available_count = 0
    for s in matched:
        bikes = int(s.get("available_rent_bikes", 0))
        spaces = int(s.get("available_return_bikes", 0))
        if bikes > 0:
            available_count += 1
        stations.append(
            {
                "name": s.get("sna", ""),
                "availableBikes": bikes,
                "availableSpaces": spaces,
                "address": s.get("ar", ""),
            }
        )

    stations.sort(key=lambda x: x["availableBikes"], reverse=True)

    return json.dumps(
        {
            "area": area,
            "totalStations": len(stations),
            "availableStations": available_count,
            "stations": stations,
            "message": f"{area}目前有 {available_count} 個站點可以借 YouBike。",
        },
        ensure_ascii=False,
    )
