import { getOpenMeteoData } from '../src/server/openMeteo.js'
import { getOpenWeatherData } from '../src/server/openWeather.js'

export default async function weatherHandler(req, res, endpoint) {
  const apiKey = process.env.OPENWEATHERMAP_API_KEY
  const { city, lat, lon } = req.query
  const bundle = endpoint === 'weather' && req.query.bundle === '1'
  if ((!city && (!lat || !lon)) || (city && (lat || lon))) return res.status(400).json({ error: 'Provide a city or latitude and longitude.' })
  if (!apiKey) {
    try {
      const result = await getOpenMeteoData({ city, lat, lon })
      return res.status(200).json(bundle ? result : endpoint === 'weather' ? result.current : result.forecast)
    } catch (error) {
      return res.status(error.status || 502).json({ error: error.message || 'Unable to connect to the weather service.' })
    }
  }
  try {
    const data = await getOpenWeatherData({ apiKey, city, lat, lon, endpoint, bundle })
    return res.status(200).json(data)
  } catch (error) {
    return res.status(error.status || 502).json({ error: error.message || 'Unable to connect to OpenWeatherMap.' })
  }
}
