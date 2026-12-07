import { weatherIcon } from '../../utils/weather.js'

export default function WeatherIcon({ code, size = 28, className = '' }) {
  const Icon = weatherIcon(code)
  return <Icon size={size} strokeWidth={1.55} className={`weather-icon ${className}`} aria-hidden="true" />
}
