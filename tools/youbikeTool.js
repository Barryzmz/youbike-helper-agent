const YOUBIKE_API =
  "https://tcgbusfs.blob.core.windows.net/dotapp/youbike/v2/youbike_immediate.json";

export const youbikeToolDef = {
  type: "function",
  function: {
    name: "search_youbike_by_area",
    description: "依台北市行政區名稱查詢 YouBike 站點與可借車輛數",
    parameters: {
      type: "object",
      properties: {
        area: {
          type: "string",
          description: "台北市行政區名稱，例如：大安區、信義區、中山區",
        },
      },
      required: ["area"],
    },
  },
};

export async function searchYoubikeByArea(area) {
  let data;
  try {
    const res = await fetch(YOUBIKE_API);
    data = await res.json();
  } catch {
    return JSON.stringify({
      area,
      totalStations: 0,
      availableStations: 0,
      stations: [],
      message: "無法取得 YouBike 資料，請稍後再試。",
    });
  }

  const matched = data.filter((s) => s.sarea === area);

  if (matched.length === 0) {
    return JSON.stringify({
      area,
      totalStations: 0,
      availableStations: 0,
      stations: [],
      message:
        "目前只支援台北市行政區查詢，請輸入例如：大安區、信義區、內湖區。",
    });
  }

  let availableCount = 0;
  const stations = matched.map((s) => {
    const bikes = Number(s.available_rent_bikes ?? 0);
    const spaces = Number(s.available_return_bikes ?? 0);
    if (bikes > 0) availableCount++;
    return {
      name: s.sna ?? "",
      availableBikes: bikes,
      availableSpaces: spaces,
      address: s.ar ?? "",
    };
  });

  stations.sort((a, b) => b.availableBikes - a.availableBikes);

  return JSON.stringify({
    area,
    totalStations: stations.length,
    availableStations: availableCount,
    stations,
    message: `${area}目前有 ${availableCount} 個站點可以借 YouBike。`,
  });
}
