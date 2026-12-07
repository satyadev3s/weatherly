import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { getWeatherBundle, getWeatherError } from '../services/weatherService.js'

const WeatherContext = createContext(null)
const readStored = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
const locationKey = (location) => typeof location === 'string' ? location.trim().toLowerCase() : `${location.lat.toFixed(3)},${location.lon.toFixed(3)}`

export function WeatherProvider({ children }) {
  const [unit, setUnit] = useState(() => readStored('weatherly-unit', 'C'))
  const [theme, setTheme] = useState(() => readStored('weatherly-theme', 'dark'))
  const [favorites, setFavorites] = useState(() => readStored('weatherly-favorites', []))
  const [history, setHistory] = useState(() => readStored('weatherly-history', []))
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState(null)
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const activeRequest = useRef(null)
  const lastKey = useRef('')

  useEffect(() => { localStorage.setItem('weatherly-unit', JSON.stringify(unit)) }, [unit])
  useEffect(() => { localStorage.setItem('weatherly-theme', JSON.stringify(theme)); document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => { localStorage.setItem('weatherly-favorites', JSON.stringify(favorites)) }, [favorites])
  useEffect(() => { localStorage.setItem('weatherly-history', JSON.stringify(history)) }, [history])

  const loadWeather = useCallback(async (location, { force = false, record = true } = {}) => {
    if (typeof location === 'string' && !location.trim()) {
      activeRequest.current?.controller.abort()
      activeRequest.current = null
      lastKey.current = ''
      setWeather(null)
      setForecast(null)
      setSelectedLocation(null)
      setLoading(false)
      setRefreshing(false)
      setError('Enter a city name to search.')
      return
    }
    const key = locationKey(location)
    if (!force && key === lastKey.current && weather) { setError(''); return }
    if (activeRequest.current?.key === key) return
    activeRequest.current?.controller.abort()
    if (!force) {
      lastKey.current = ''
      setWeather(null)
      setForecast(null)
      setSelectedLocation(null)
    }
    const controller = new AbortController()
    activeRequest.current = { key, controller }
    setLoading(true)
    setRefreshing(Boolean(force && weather))
    setError('')
    try {
      const { current, forecast: nextForecast } = await getWeatherBundle(location, { signal: controller.signal })
      setWeather(current)
      setForecast(nextForecast)
      const resolvedCoordinates = { lat: current.coord.lat, lon: current.coord.lon }
      setSelectedLocation(resolvedCoordinates)
      lastKey.current = locationKey(typeof location === 'string' ? current.name : resolvedCoordinates)
      if (record) setHistory((previous) => [current.name, ...previous.filter((city) => city.toLowerCase() !== current.name.toLowerCase())].slice(0, 6))
    } catch (requestError) {
      if (requestError.code !== 'ERR_CANCELED') setError(getWeatherError(requestError))
    } finally {
      if (activeRequest.current?.controller === controller) {
        activeRequest.current = null
        setLoading(false)
        setRefreshing(false)
      }
    }
  }, [weather])

  const searchCity = useCallback((city) => loadWeather(city.trim()), [loadWeather])
  const refresh = useCallback(() => selectedLocation && loadWeather(selectedLocation, { force: true, record: false }), [loadWeather, selectedLocation])
  const toggleFavorite = useCallback((city) => setFavorites((previous) => previous.some((item) => item.toLowerCase() === city.toLowerCase()) ? previous.filter((item) => item.toLowerCase() !== city.toLowerCase()) : [...previous, city]), [])
  const clearHistory = useCallback(() => setHistory([]), [])
  const value = useMemo(() => ({ unit, setUnit, theme, setTheme, favorites, history, weather, forecast, selectedLocation, loading, refreshing, error, searchCity, loadWeather, refresh, toggleFavorite, clearHistory }), [unit, theme, favorites, history, weather, forecast, selectedLocation, loading, refreshing, error, searchCity, loadWeather, refresh, toggleFavorite, clearHistory])

  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>
}

export function useWeather() {
  const context = useContext(WeatherContext)
  if (!context) throw new Error('useWeather must be used within WeatherProvider')
  return context
}
