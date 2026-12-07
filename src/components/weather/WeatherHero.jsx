import { Heart, MapPin, RefreshCw } from 'lucide-react'
import { useWeather } from '../../context/WeatherContext.jsx'
import { formatLocalTime, temperature } from '../../utils/weather.js'
import WeatherIcon from './WeatherIcon.jsx'

export default function WeatherHero() {
  const { weather, unit, favorites, toggleFavorite, refresh, refreshing } = useWeather()
  const city = weather.name
  const isFavorite = favorites.some((item) => item.toLowerCase() === city.toLowerCase())
  return <section className="weather-hero panel">
    <div className="hero-copy">
      <div className="place-line"><MapPin size={15} /><span>{[city, weather.state, weather.sys.country].filter(Boolean).join(', ')}</span></div>
      <p className="hero-date">{new Date(weather.dt * 1000 + weather.timezone * 1000).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' })}</p>
      <div className="temperature-line"><h1>{temperature(weather.main.temp, unit)}</h1><div className="condition-block"><span>{weather.weather[0].description}</span><small>Feels like {temperature(weather.main.feels_like, unit)}</small></div></div>
      <div className="range-line"><span>H: {temperature(weather.main.temp_max, unit)}</span><span className="range-divider">/</span><span>L: {temperature(weather.main.temp_min, unit)}</span></div>
    </div>
    <div className="hero-art" aria-label={weather.weather[0].description}><div className="sun-orb" /><WeatherIcon code={weather.weather[0].icon} size={98} className="hero-weather-icon" /><span className="hero-orbit orbit-one" /><span className="hero-orbit orbit-two" /></div>
    <div className="hero-actions"><button type="button" className={`icon-button favorite-button ${isFavorite ? 'is-favorite' : ''}`} onClick={() => toggleFavorite(city)} aria-label={isFavorite ? `Remove ${city} from favorites` : `Add ${city} to favorites`} aria-pressed={isFavorite}><Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} /></button><button type="button" className="icon-button" onClick={refresh} disabled={refreshing} aria-label="Refresh weather" title="Refresh weather"><RefreshCw size={17} className={refreshing ? 'spin' : ''} /></button></div>
    <div className="sun-times"><span><b>Sunrise</b>{formatLocalTime(weather.sys.sunrise, weather.timezone)}</span><span><b>Sunset</b>{formatLocalTime(weather.sys.sunset, weather.timezone)}</span></div>
  </section>
}
