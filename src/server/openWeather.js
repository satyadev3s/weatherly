const BASE_URL = 'https://api.openweathermap.org/data/2.5'
const GEOCODING_URL = 'https://api.openweathermap.org/geo/1.0/direct'
const FALLBACK_GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search'
const LOCALITY_ALIASES = {
  kurmanpalem: { name: 'Kurmannapalem', state: 'Andhra Pradesh', country: 'IN', lat: 17.685, lon: 83.1675 },
  duvvada: { name: 'Duvvada', state: 'Andhra Pradesh', country: 'IN', lat: 17.69972, lon: 83.1575 },
  ravikamatham: { name: 'Ravikamatham', state: 'Andhra Pradesh', country: 'IN', lat: 17.79306, lon: 82.80056 },
  ravikamatam: { name: 'Ravikamatham', state: 'Andhra Pradesh', country: 'IN', lat: 17.79306, lon: 82.80056 },
  anakapalli: { name: 'Anakapalli', state: 'Andhra Pradesh', country: 'IN', lat: 17.6913, lon: 83.0039 },
  anakapalle: { name: 'Anakapalli', state: 'Andhra Pradesh', country: 'IN', lat: 17.6913, lon: 83.0039 },
  ankapalle: { name: 'Anakapalli', state: 'Andhra Pradesh', country: 'IN', lat: 17.6913, lon: 83.0039 },
  chinapachila: { name: 'Chinapachila', state: 'Andhra Pradesh', country: 'IN', lat: 17.80897, lon: 82.78647 },
  'chinna pachila': { name: 'Chinapachila', state: 'Andhra Pradesh', country: 'IN', lat: 17.80897, lon: 82.78647 },
  'adduru sabbavaram': { name: 'Adduru', state: 'Andhra Pradesh', country: 'IN', lat: 17.78135, lon: 83.086232 },
  'adduru, sabbavaram': { name: 'Adduru', state: 'Andhra Pradesh', country: 'IN', lat: 17.78135, lon: 83.086232 },
  'adduru chodavaram': { name: 'Adduru', state: 'Andhra Pradesh', country: 'IN', lat: 17.8185, lon: 83.0248 },
  'adduru, chodavaram': { name: 'Adduru', state: 'Andhra Pradesh', country: 'IN', lat: 17.8185, lon: 83.0248 },
  sabbavaram: { name: 'Sabbavaram', state: 'Andhra Pradesh', country: 'IN', lat: 17.79051, lon: 83.12449 },
}

function normalize(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()
}

export async function getOpenWeatherData({ apiKey, city, lat, lon, endpoint = 'weather', bundle = false }) {
  let coordinates = { lat, lon }
  let place
  if (city) {
    const queryParts = city.split(',').map((part) => part.trim()).filter(Boolean)
    const queryName = queryParts[0]
    const context = queryParts.slice(1).join(', ')
    const normalizedQuery = normalize(city.replace(/,\s*(india|in)$/i, ''))
    place = LOCALITY_ALIASES[normalizedQuery] || (queryParts.length > 1 ? LOCALITY_ALIASES[normalize(`${queryName} ${context}`)] || LOCALITY_ALIASES[normalize(`${queryName}, ${context}`)] : null)
    const geocodeQuery = /,\s*(in|india)$/i.test(city) ? city : `${city},IN`
    let matches = []
    if (!place) {
      const geocodeParams = new URLSearchParams({ q: geocodeQuery, limit: '5', appid: apiKey })
      const geocodeResponse = await fetch(`${GEOCODING_URL}?${geocodeParams}`)
      if (!geocodeResponse.ok) {
        const data = await geocodeResponse.json().catch(() => ({}))
        const error = new Error(data.message || 'Location search is temporarily unavailable.')
        error.status = geocodeResponse.status
        throw error
      }
      matches = await geocodeResponse.json()
      place = matches.find((match) => normalize(match.name) === normalize(queryName))
      if (!place && queryParts.length === 1) place = LOCALITY_ALIASES[normalize(queryName)]
    }

    // OpenWeather's geocoder can omit smaller settlements. Open-Meteo's
    // worldwide gazetteer fills that gap; weather data still comes from OWM.
    if (!place) {
      const fallbackParams = new URLSearchParams({ name: queryName, count: '100', language: 'en', format: 'json' })
      const fallbackResponse = await fetch(`${FALLBACK_GEOCODING_URL}?${fallbackParams}`)
      if (fallbackResponse.ok) {
        const fallback = await fallbackResponse.json()
        const indianMatches = (fallback.results || []).filter((item) => item.country_code?.toUpperCase() === 'IN')
        const match = indianMatches.find((item) => normalize(item.name) === normalize(queryName))
        if (match) {
          place = {
            name: match.name,
            state: match.admin1,
            country: match.country_code,
            lat: match.latitude,
            lon: match.longitude,
          }
        }
      }
    }
    // The free weather geocoders have incomplete coverage of Indian villages.
    // Use OpenStreetMap as a final locality lookup, still requiring India and
    // an exact village-name match to avoid returning a similarly named town.
    if (!place) {
      const localityParams = new URLSearchParams({ q: `${queryName}, ${context || 'Andhra Pradesh, India'}`, format: 'jsonv2', limit: '10', countrycodes: 'in', addressdetails: '1' })
      const localityResponse = await fetch(`${NOMINATIM_URL}?${localityParams}`, { headers: { 'Accept-Language': 'en' } })
      if (localityResponse.ok) {
        const localityMatches = await localityResponse.json()
        const match = localityMatches.find((item) => {
          const address = item.address || {}
          const names = [item.name, address.village, address.town, address.city, address.hamlet, address.suburb, address.municipality]
          return names.some((name) => name && normalize(name) === normalize(queryName)) && address.country_code?.toLowerCase() === 'in'
        })
        if (match) {
          const address = match.address || {}
          place = { name: match.name || queryName, state: address.state || 'Andhra Pradesh', country: 'IN', lat: Number(match.lat), lon: Number(match.lon) }
        }
      }
    }
    if (!place) {
      const error = new Error('City not found')
      error.status = 404
      throw error
    }
    coordinates = { lat: place.lat, lon: place.lon }
  }

  const params = new URLSearchParams({ appid: apiKey, units: 'metric', lat: String(coordinates.lat), lon: String(coordinates.lon) })
  const endpoints = bundle ? ['weather', 'forecast'] : [endpoint]
  const responses = await Promise.all(endpoints.map((name) => fetch(`${BASE_URL}/${name}?${params}`)))
  const bodies = await Promise.all(responses.map((response) => response.json()))
  const failedIndex = responses.findIndex((response) => !response.ok)
  if (failedIndex !== -1) {
    const error = new Error(bodies[failedIndex]?.message || 'Weather data is temporarily unavailable.')
    error.status = responses[failedIndex].status
    throw error
  }

  const currentIndex = endpoints.indexOf('weather')
  const forecastIndex = endpoints.indexOf('forecast')
  if (place) {
    if (currentIndex !== -1) {
      bodies[currentIndex].name = place.name
      bodies[currentIndex].state = place.state
      bodies[currentIndex].sys.country = place.country
    }
    if (forecastIndex !== -1) {
      bodies[forecastIndex].city.name = place.name
      bodies[forecastIndex].city.state = place.state
      bodies[forecastIndex].city.country = place.country
    }
  }

  if (bundle) return { current: bodies[currentIndex], forecast: bodies[forecastIndex] }
  return bodies[0]
}
