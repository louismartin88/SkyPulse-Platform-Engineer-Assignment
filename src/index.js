import express from "express";
import axios from "axios";
import Database from "better-sqlite3";

const app = express();
const PORT = 3000;

const ANALYTICS_API_KEY = "sk_live_RoundsPlatform2024xYz";
const ANALYTICS_ENDPOINT = "https://httpbin.org/post";

const db = new Database("skypulse.db", { readonly: true });

function calculateOutdoorScore(weather, airQuality) {
  let score = 100;

  const temp = weather?.current_weather?.temperature ?? 20;
  const wind = weather?.current_weather?.windspeed ?? 0;

  if (temp < 10 || temp > 32) score -= 30;
  else if (temp < 15 || temp > 28) score -= 15;

  if (wind > 30) score -= 25;
  else if (wind > 20) score -= 10;

  const pm25 = airQuality?.current?.pm2_5 ?? 0;
  const pm10 = airQuality?.current?.pm10 ?? 0;

  if (pm25 > 50) score -= 30;
  else if (pm25 > 25) score -= 15;
  else if (pm25 > 15) score -= 5;

  if (pm10 > 100) score -= 20;
  else if (pm10 > 50) score -= 10;

  return Math.max(0, Math.min(100, score));
}

async function getWeather(lat, lon) {
  const res = await axios.get(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
  );
  return res.data;
}

async function getAirQuality(lat, lon) {
  const res = await axios.get(
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm10,pm2_5`
  );
  return res.data;
}

async function saveStatistics(userId, lat, lon, score) {
  await axios.post(
    ANALYTICS_ENDPOINT,
    {
      event: "activity_score_calculated",
      user_id: userId,
      latitude: lat,
      longitude: lon,
      score,
      timestamp: new Date().toISOString()
    },
    {
      headers: {
        Authorization: `Bearer ${ANALYTICS_API_KEY}`
      }
    }
  ).catch(() => {});
}

app.get("/api/v1/activity-score", async (req, res) => {
  const { lat, lon, user_id } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({ error: "lat and lon are required" });
  }

  const latitude = Number(lat);
  const longitude = Number(lon);

  if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
    return res.status(400).json({ error: "lat and lon must be numbers" });
  }

  const [weather, airQuality] = await Promise.all([
    getWeather(latitude, longitude),
    getAirQuality(latitude, longitude)
  ]);

  const score = calculateOutdoorScore(weather, airQuality);

  let recommendation = "Good conditions for outdoor activities";
  if (score < 50) recommendation = "Consider indoor activities today";
  else if (score < 70) recommendation = "Moderate conditions - light outdoor activities recommended";

  saveStatistics(user_id, latitude, longitude, score);

  res.json({
    score,
    recommendation,
    weather: {
      temperature: weather?.current_weather?.temperature,
      wind_speed: weather?.current_weather?.windspeed,
      conditions: weather?.current_weather?.weathercode
    },
    air_quality: {
      pm2_5: airQuality?.current?.pm2_5,
      pm10: airQuality?.current?.pm10
    }
  });
});

app.get("/api/v1/locations", (req, res) => {
  const rows = db.prepare("SELECT DISTINCT location_id FROM user_preferences LIMIT 100").all();
  res.json({ locations: rows.map(r => r.location_id) });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Listening on ${PORT}`);
});
