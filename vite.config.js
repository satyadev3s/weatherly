import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { getOpenMeteoData } from './src/server/openMeteo.js'
import { getOpenWeatherData } from './src/server/openWeather.js'

function weatherApiProxy(apiKey) {
  return {
    name: 'weatherly-local-weather-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url || '/', 'http://localhost')
        const match = url.pathname.match(/^\/api\/(weather|forecast)$/)
        if (!match) return next()
        const city = url.searchParams.get('city')
        const lat = url.searchParams.get('lat')
        const lon = url.searchParams.get('lon')
        const bundled = match[1] === 'weather' && url.searchParams.get('bundle') === '1'
        if ((!city && (!lat || !lon)) || (city && (lat || lon))) {
          res.statusCode = 400
          res.setHeader('Content-Type', 'application/json')
          return res.end(JSON.stringify({ error: 'Provide a city or latitude and longitude.' }))
        }
        try {
          if (!apiKey) {
            const result = await getOpenMeteoData({ city, lat, lon })
            res.statusCode = 200
            res.setHeader('Content-Type', 'application/json')
            return res.end(JSON.stringify(bundled ? result : match[1] === 'weather' ? result.current : result.forecast))
          }
          const result = await getOpenWeatherData({ apiKey, city, lat, lon, endpoint: match[1], bundle: bundled })
          res.statusCode = 200
          res.setHeader('Content-Type', 'application/json')
          return res.end(JSON.stringify(result))
        } catch (error) {
          res.statusCode = error.status || 502
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: error.message || 'Unable to connect to the weather service.' }))
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss(), weatherApiProxy(env.OPENWEATHERMAP_API_KEY)],
  }
})
