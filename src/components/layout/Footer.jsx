import { CloudSun } from 'lucide-react'
import { useWeather } from '../../context/WeatherContext.jsx'

export default function Footer() {
  const { weather } = useWeather()
  const source = weather?._provider || 'OpenWeatherMap'
  const sourceUrl = source === 'Open-Meteo' ? 'https://open-meteo.com/' : 'https://openweathermap.org/'
  return <footer className="footer"><span><CloudSun size={16} /> Weatherly</span><p>Weather data provided by <a href={sourceUrl} target="_blank" rel="noreferrer">{source}</a>. Conditions can change quickly.</p><span className="footer-year">A clearer view of your day</span></footer>
}
