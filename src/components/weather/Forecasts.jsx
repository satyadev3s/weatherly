import { Clock3, CloudSun } from 'lucide-react'
import { useWeather } from '../../context/WeatherContext.jsx'
import { formatLocalTime, getForecastDays, temperature } from '../../utils/weather.js'
import WeatherIcon from './WeatherIcon.jsx'

export function HourlyForecast() {
  const { forecast, unit } = useWeather()
  const entries = forecast.list.slice(0, 8)
  return <section className="section-block">
    <div className="section-heading"><div><h2>Hourly forecast</h2><p>Weather through the next 24 hours</p></div><Clock3 size={18} aria-hidden="true" /></div>
    <div className="hourly-track panel" aria-label="Hourly weather forecast">
      {entries.map((item, index) => <article className={`hour-card ${index === 0 ? 'hour-now' : ''}`} key={item.dt}>
        <span className="hour-time">{index === 0 ? 'Now' : formatLocalTime(item.dt, forecast.city?.timezone || 0)}</span>
        <WeatherIcon code={item.weather[0].icon} size={27} />
        <strong>{temperature(item.main.temp, unit)}</strong>
        <span className="hour-pop">{item.pop ? `${Math.round(item.pop * 100)}% rain` : item.weather[0].main}</span>
      </article>)}
    </div>
  </section>
}

export function FiveDayForecast() {
  const { forecast, unit } = useWeather()
  const days = getForecastDays(forecast)
  return <section className="section-block forecast-section">
    <div className="section-heading"><div><h2>5-day forecast</h2><p>Daily outlook for the week ahead</p></div><CloudSun size={18} aria-hidden="true" /></div>
    <div className="daily-list panel">
      {days.map((day) => <article className="daily-row" key={day.date}>
        <span className="daily-name">{day.label}</span>
        <WeatherIcon code={day.condition.weather[0].icon} size={23} />
        <span className="daily-condition">{day.condition.weather[0].description}</span>
        <div className="daily-range"><span>{temperature(day.high, unit)}</span><div className="range-track"><i style={{ left: `${Math.max(0, Math.min(80, (day.low + 10) * 1.7))}%`, width: `${Math.max(18, Math.min(85, (day.high - day.low) * 3))}%` }} /></div><span>{temperature(day.low, unit)}</span></div>
      </article>)}
    </div>
  </section>
}
