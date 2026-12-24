// ---- Live weather from Open-Meteo (free for non-commercial use, data under CC BY 4.0) ----
const SKY = [[0, 'Clear'], [1, 'Mostly clear'], [2, 'Partly cloudy'], [3, 'Cloudy'], [48, 'Fog'], [57, 'Drizzle'], [65, 'Rain'], [67, 'Freezing rain'], [77, 'Snow'], [82, 'Showers'], [86, 'Snow showers'], [99, 'Thunderstorms']];
const sky = (code) => (SKY.find((x) => code <= x[0]) || [0, ''])[1];
const dateKey = (d) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
// Gives the same shape as the example weeks: 14 days back, today, then 7 ahead, each [high, low, rain mm, reference water use mm].
const readWeather = (j) => {
  const q = j.daily, n = q.time.length;
  const days = q.time.map((_, i) => [q.temperature_2m_max[i], q.temperature_2m_min[i], q.precipitation_sum[i], q.et0_fao_evapotranspiration[i]]);
  if (n !== 22 || days.some((d) => d.some((v) => typeof v !== 'number')) || typeof j.current.temperature_2m !== 'number') throw new Error('Incomplete weather');
  const [y, m, d] = q.time[14].split('-').map(Number);
  return { live: true, y, m: m - 1, d, days, temp: j.current.temperature_2m, sum: sky(j.current.weather_code), snow: q.weather_code.some((c) => (c >= 71 && c <= 77) || c === 85 || c === 86) };
};
const getWeather = async (place) => {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
  const ask = new URLSearchParams({ latitude: place.at[0], longitude: place.at[1], current: 'temperature_2m,weather_code', daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,et0_fao_evapotranspiration', past_days: 14, forecast_days: 8, timezone: 'auto' });
  try {
    const r = await fetch('https://api.open-meteo.com/v1/forecast?' + ask, { signal: stop.signal });
    if (!r.ok) throw new Error('Weather service said ' + r.status);
    return readWeather(await r.json());
  } finally { clearTimeout(timer); }
};
