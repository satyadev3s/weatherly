# Weatherly

A responsive weather dashboard built with React, Vite, Tailwind CSS, React Router, Axios, and Lucide icons. Server-side API routes use OpenWeatherMap when `OPENWEATHERMAP_API_KEY` is configured, and automatically use Open-Meteo when it is absent. Neither provider credential is bundled into browser JavaScript.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- An OpenWeatherMap API key is optional; without it, Open-Meteo provides live weather data automatically

## Local setup

```bash
npm install
Copy-Item .env.example .env
```

To use OpenWeatherMap as the provider, add your key to `.env`:

```env
OPENWEATHERMAP_API_KEY=your_key_here
```

Start Vite:

```bash
npm run dev
```

The Vite development middleware serves `/api/weather` and `/api/forecast` and keeps `OPENWEATHERMAP_API_KEY` server-side. Without a key, the same routes use Open-Meteo and still support city search and geolocation. Do not rename the OpenWeatherMap key with a `VITE_` prefix. Restart the dev server after changing `.env`.

## Production build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Push the project to a Git provider and import the repository in Vercel.
2. Keep the detected Vite settings, or set the build command to `npm run build` and output directory to `dist`.
3. In **Project Settings → Environment Variables**, add `OPENWEATHERMAP_API_KEY` with the key value. Apply it to Production and Preview (and Development if you use Vercel's dev environment).
4. Redeploy after setting the variable. Vercel serves `api/weather.js` and `api/forecast.js` as serverless functions; the key is only read in those functions.
5. For local Vercel function emulation, install the Vercel CLI and run `vercel dev` after creating `.env`.

Never commit `.env` or place the OpenWeatherMap key in a `VITE_*` variable. Browser requests go to the same-origin `/api` routes.

## App behavior

- Search by city, Enter, or the search button; use the location control for browser geolocation.
- Current conditions and the 5-day / 3-hour forecast load together from reusable weather services.
- Celsius/Fahrenheit, theme, favorites, and recent city history persist in `localStorage`.
- An identical city search is skipped while it is already selected; refresh explicitly reloads the selected location.
- Current weather fields include temperature, feels-like, daily high/low, humidity, wind, visibility, pressure, UV index, sunrise, and sunset. UV index is provided by the Open-Meteo fallback; OpenWeatherMap's selected endpoints do not include it, so it displays as unavailable with that provider.

## Project structure

```text
api/                    Vercel serverless OpenWeatherMap proxy
src/
  components/layout/    Header, footer, and app shell pieces
  components/weather/   Weather cards, forecasts, icons, and loading state
  context/              Shared weather and preference state
  pages/                Dashboard screen
  services/             Axios client and weather API functions
  utils/                Unit conversion, time, icons, and forecast shaping
```
