import { useState, useEffect } from "react";

const WEATHER_API_KEY = "b6b2fe3e9fda6cd636a14890002d6e0d";
const REFRESH_INTERVAL = 12000;

export interface WeatherData {
  city: string;
  temp: number;
  condition: string;
  description: string;
  icon: string;
}

export interface LocationData {
  lat: number;
  lon: number;
}

export function useWeather() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      pos => setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => setLocationError("Location access denied")
    );
  }, []);

  useEffect(() => {
    if (!location) return;

    const fetch_ = () => {
      fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${location.lat}&lon=${location.lon}&units=metric&appid=${WEATHER_API_KEY}`
      )
        .then(r => r.json())
        .then(d => {
          if (d.cod === 200) {
            setWeather({
              city: d.name,
              temp: Math.round(d.main.temp),
              condition: d.weather[0].main,
              description: d.weather[0].description,
              icon: d.weather[0].icon,
            });
            setWeatherError(null);
          } else {
            setWeatherError(d.message || "Weather unavailable");
          }
        })
        .catch(() => setWeatherError("Weather fetch failed"));
    };

    fetch_();
    const id = setInterval(fetch_, REFRESH_INTERVAL);
    return () => clearInterval(id);
  }, [location]);

  return { location, weather, weatherError, locationError };
}
