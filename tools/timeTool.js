export const timeToolDef = {
  type: "function",
  function: {
    name: "get_current_time",
    description: "取得目前日期與時間",
    parameters: {
      type: "object",
      properties: {},
      required: [],
    },
  },
};

export function getCurrentTime() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("zh-TW", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    weekday: "long",
  });

  const parts = formatter.formatToParts(now);
  const get = (type) => parts.find((p) => p.type === type)?.value ?? "";

  const date = `${get("year")}-${get("month")}-${get("day")}`;
  const time = `${get("hour")}:${get("minute")}:${get("second")}`;
  const weekday = get("weekday");

  return JSON.stringify({
    date,
    time,
    weekday,
    message: `目前時間是 ${date} ${time} (${weekday})`,
  });
}
