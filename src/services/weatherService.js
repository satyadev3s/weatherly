import apiClient from './api/client.js'

export async function getWeatherBundle(location, { signal } = {}) {
  const params = typeof location === 'string' ? { city: location } : { lat: location.lat, lon: location.lon }
  const { data } = await apiClient.get('/weather', { params: { ...params, bundle: '1' }, signal })
  return data
}

export async function getCurrentWeather(location, { signal } = {}) {
  const { current } = await getWeatherBundle(location, { signal })
  return current
}

export async function getFiveDayForecast(location, { signal } = {}) {
  const { forecast } = await getWeatherBundle(location, { signal })
  return forecast
}

export function getWeatherError(error) {
  if (error.code === 'ERR_CANCELED') return ''
  const status = error.response?.status
  if (status === 404) return 'We couldn’t find that city. Check the spelling and try again.'
  if (status === 401) return 'Weather service configuration is incomplete. Please try again later.'
  if (!error.response) return 'Weatherly could not reach its API server. Check that the app server is running, then try again.'
  return error.response?.data?.error || 'Weather data is temporarily unavailable. Please try again.'
}
