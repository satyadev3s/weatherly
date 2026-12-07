import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, Moon, Sun } from 'lucide-react'

export function temperature(value, unit = 'C') {
  if (!Number.isFinite(value)) return '—'
  const converted = unit === 'F' ? (value * 9) / 5 + 32 : value
  return `${Math.round(converted)}°`
}

export function weatherIcon(code = '01d') {
  const iconCode = String(code).slice(0, 2)
  const night = String(code).endsWith('n')
  if (iconCode === '11') return CloudLightning
  if (iconCode === '09') return CloudDrizzle
  if (iconCode === '10') return CloudRain
  if (iconCode === '13') return CloudSnow
  if (iconCode === '50') return CloudFog
  if (iconCode === '02' || iconCode === '03' || iconCode === '04') return Cloud
  if (iconCode === '01') return night ? Moon : Sun
  return Cloud
}

export function weatherBackdrop(weather) {
  const group = Number(String(weather?.weather?.[0]?.id || 800).slice(0, 1))
  if (group === 2) return 'storm'
  if (group === 3 || group === 5) return 'rain'
  if (group === 6) return 'snow'
  if (group === 7) return 'mist'
  if (weather?.weather?.[0]?.id === 800) return 'clear'
  return 'clouds'
}

export function formatLocalTime(timestamp, timezone = 0, options = {}) {
  return new Date(timestamp * 1000 + timezone * 1000).toLocaleTimeString('en-US', { timeZone: 'UTC', hour: 'numeric', minute: options.minutes ? '2-digit' : undefined })
}

export function getForecastDays(forecast) {
  if (!forecast?.list?.length) return []
  const offset = forecast.city?.timezone || 0
  const days = new Map()
  forecast.list.forEach((item) => {
    const date = new Date(item.dt * 1000 + offset * 1000).toISOString().slice(0, 10)
    const day = days.get(date) || { date, entries: [], high: -Infinity, low: Infinity }
    day.entries.push(item)
    day.high = Math.max(day.high, item.main.temp_max)
    day.low = Math.min(day.low, item.main.temp_min)
    days.set(date, day)
  })
  return [...days.values()].slice(0, 5).map((day, index) => ({ ...day, label: index === 0 ? 'Today' : new Date(`${day.date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long' }), condition: day.entries[Math.floor(day.entries.length / 2)] || day.entries[0] }))
}

