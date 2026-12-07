import { Activity, Droplets, Eye, Gauge, Sunrise, Sunset, Wind } from 'lucide-react'
import { useWeather } from '../../context/WeatherContext.jsx'
import { formatLocalTime } from '../../utils/weather.js'

function Highlight({ icon: Icon, label, value, detail }) {
  return <article className="highlight-item"><div className="highlight-heading"><Icon size={17} strokeWidth={1.7} /><span>{label}</span></div><strong>{value}</strong><small>{detail}</small></article>
}

export default function Highlights() {
  const { weather } = useWeather()
  const windKmh = Math.round(weather.wind.speed * 3.6)
  return <section className="section-block">
    <div className="section-heading"><div><h2>Today’s highlights</h2><p>A closer look at current conditions</p></div></div>
    <div className="highlights-grid panel">
      <Highlight icon={Droplets} label="Humidity" value={`${weather.main.humidity}%`} detail="Relative humidity" />
      <Highlight icon={Wind} label="Wind speed" value={`${windKmh} km/h`} detail={weather.wind.deg != null ? `${weather.wind.deg}° direction` : 'Current wind'} />
      <Highlight icon={Eye} label="Visibility" value={Number.isFinite(weather.visibility) ? `${(weather.visibility / 1000).toFixed(1)} km` : '—'} detail="Horizontal visibility" />
      <Highlight icon={Gauge} label="Pressure" value={`${weather.main.pressure} hPa`} detail="Sea-level pressure" />
      <Highlight icon={Activity} label="UV index" value={Number.isFinite(weather.uvi) ? weather.uvi.toFixed(1) : '—'} detail="Current UV level" />
      <Highlight icon={Sunrise} label="Sunrise" value={formatLocalTime(weather.sys.sunrise, weather.timezone)} detail="Local time" />
      <Highlight icon={Sunset} label="Sunset" value={formatLocalTime(weather.sys.sunset, weather.timezone)} detail="Local time" />
      <Highlight icon={Activity} label="Cloud cover" value={`${weather.clouds?.all ?? '—'}%`} detail="Sky coverage" />
    </div>
  </section>
}
