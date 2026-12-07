const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search'
const cache = new Map()
const LOCALITY_ALIASES = {
  chinapachila: { name: 'Chinapachila', state: 'Andhra Pradesh', country_code: 'IN', latitude: 17.80897, longitude: 82.78647 },
  'chinna pachila': { name: 'Chinapachila', state: 'Andhra Pradesh', country_code: 'IN', latitude: 17.80897, longitude: 82.78647 },
  'adduru sabbavaram': { name: 'Adduru', state: 'Andhra Pradesh', country_code: 'IN', latitude: 17.78135, longitude: 83.086232 },
  'adduru, sabbavaram': { name: 'Adduru', state: 'Andhra Pradesh', country_code: 'IN', latitude: 17.78135, longitude: 83.086232 },
  'adduru chodavaram': { name: 'Adduru', state: 'Andhra Pradesh', country_code: 'IN', latitude: 17.8185, longitude: 83.0248 },
  'adduru, chodavaram': { name: 'Adduru', state: 'Andhra Pradesh', country_code: 'IN', latitude: 17.8185, longitude: 83.0248 },
  sabbavaram: { name: 'Sabbavaram', state: 'Andhra Pradesh', country_code: 'IN', latitude: 17.79051, longitude: 83.12449 },
}
const normalize = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()

const conditions = (code = 0) => {
  if (code === 0) return { id: 800, main: 'Clear', description: 'clear sky' }
  if ([1, 2].includes(code)) return { id: 801, main: 'Clouds', description: code === 1 ? 'mainly clear' : 'partly cloudy' }
  if (code === 3) return { id: 804, main: 'Clouds', description: 'overcast' }
  if ([45, 48].includes(code)) return { id: 741, main: 'Fog', description: 'fog' }
  if ([51, 53, 55, 56, 57].includes(code)) return { id: 300, main: 'Drizzle', description: 'drizzle' }
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { id: 500, main: 'Rain', description: 'rain' }
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { id: 600, main: 'Snow', description: 'snow' }
  if ([95, 96, 99].includes(code)) return { id: 200, main: 'Thunderstorm', description: 'thunderstorm' }
  return { id: 800, main: 'Clear', description: 'clear sky' }
}

const iconFor = (code, day = true) => {
  const id = conditions(code).id
  const icons = { 800: day ? '01d' : '01n', 801: day ? '02d' : '02n', 804: day ? '04d' : '04n', 741: '50d', 300: '09d', 500: '10d', 600: '13d', 200: '11d' }
  return icons[id] || '02d'
}
const timeToUnix = (value, offset) => Math.floor(Date.parse(`${value}:00Z`) / 1000) - offset
const readJson = async (url) => {
  const cached = cache.get(url)
  if (cached && cached.expires > Date.now()) return cached.value
  const response = await fetch(url)
  if (!response.ok) {
    const error = new Error(response.status === 404 ? 'City not found' : 'Weather provider is temporarily unavailable')
    error.status = response.status
    throw error
  }
  const value = await response.json()
  cache.set(url, { value, expires: Date.now() + 60_000 })
  return value
}

export async function getOpenMeteoData({ city, lat, lon }) {
  let place
  if (city) {
    const parts = city.split(',').map((part) => part.trim()).filter(Boolean)
    const name = parts[0]
    const context = parts.slice(1).join(', ')
    place = LOCALITY_ALIASES[normalize(city.replace(/,\s*(india|in)$/i, ''))]
    if (!place && context) place = LOCALITY_ALIASES[normalize(`${name} ${context}`)] || LOCALITY_ALIASES[normalize(`${name}, ${context}`)]
    if (!place) {
      const query = new URLSearchParams({ name, count: '100', language: 'en', format: 'json' })
      const results = await readJson(`${GEOCODING_URL}?${query}`)
      const indianResults = (results.results || []).filter((item) => item.country_code?.toUpperCase() === 'IN')
      place = indianResults.find((item) => normalize(item.name) === normalize(name))
    }
    if (!place) {
      const query = new URLSearchParams({ q: `${name}, ${context || 'Andhra Pradesh, India'}`, format: 'jsonv2', limit: '10', countrycodes: 'in', addressdetails: '1' })
      const response = await fetch(`${NOMINATIM_URL}?${query}`, { headers: { 'Accept-Language': 'en' } })
      if (response.ok) {
        const results = await response.json()
        const match = results.find((item) => {
          const address = item.address || {}
          return [item.name, address.village, address.town, address.city, address.hamlet, address.suburb, address.municipality]
            .some((value) => value && normalize(value) === normalize(name)) && address.country_code?.toLowerCase() === 'in'
        })
        if (match) place = { latitude: Number(match.lat), longitude: Number(match.lon), name: match.name || name, country_code: 'IN', admin1: match.address?.state }
      }
    }
    if (!place) { const error = new Error('City not found'); error.status = 404; throw error }
  } else {
    place = { latitude: Number(lat), longitude: Number(lon), name: 'Current location', country_code: '' }
  }

  const query = new URLSearchParams({
    latitude: String(place.latitude), longitude: String(place.longitude), timezone: 'auto', forecast_days: '5',
    wind_speed_unit: 'ms',
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m,visibility,uv_index,cloud_cover',
    hourly: 'temperature_2m,precipitation_probability,weather_code,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset',
  })
  const data = await readJson(`${FORECAST_URL}?${query}`)
  const offset = data.utc_offset_seconds || 0
  const currentCode = conditions(data.current.weather_code)
  const current = {
    name: place.name, coord: { lat: place.latitude, lon: place.longitude }, timezone: offset,
    dt: timeToUnix(data.current.time, offset), _provider: 'Open-Meteo',
    main: { temp: data.current.temperature_2m, feels_like: data.current.apparent_temperature, temp_min: data.daily.temperature_2m_min[0], temp_max: data.daily.temperature_2m_max[0], pressure: Math.round(data.current.pressure_msl), humidity: data.current.relative_humidity_2m },
    weather: [{ ...currentCode, icon: iconFor(data.current.weather_code, data.current.is_day === 1) }],
    wind: { speed: data.current.wind_speed_10m, deg: data.current.wind_direction_10m },
    visibility: data.current.visibility, clouds: { all: data.current.cloud_cover }, uvi: data.current.uv_index,
    sys: { country: place.country_code || '', sunrise: timeToUnix(data.daily.sunrise[0], offset), sunset: timeToUnix(data.daily.sunset[0], offset) },
  }
  const list = data.hourly.time.map((time, index) => {
    const dayIndex = data.daily.time.indexOf(time.slice(0, 10))
    const weather = conditions(data.hourly.weather_code[index])
    return {
      dt: timeToUnix(time, offset),
      main: { temp: data.hourly.temperature_2m[index], temp_min: data.daily.temperature_2m_min[Math.max(dayIndex, 0)], temp_max: data.daily.temperature_2m_max[Math.max(dayIndex, 0)], humidity: data.current.relative_humidity_2m, pressure: Math.round(data.current.pressure_msl) },
      weather: [{ ...weather, icon: iconFor(data.hourly.weather_code[index], data.hourly.is_day[index] === 1) }],
      wind: { speed: data.current.wind_speed_10m }, pop: (data.hourly.precipitation_probability[index] || 0) / 100,
    }
  }).filter((item) => item.dt >= current.dt)
  const forecast = { city: { name: place.name, country: place.country_code || '', coord: current.coord, timezone: offset }, list, _provider: 'Open-Meteo' }
  return { current, forecast }
}

export { conditions, iconFor }
