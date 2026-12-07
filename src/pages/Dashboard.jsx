import { CloudSun, Search } from 'lucide-react'
import { useWeather } from '../context/WeatherContext.jsx'
import Footer from '../components/layout/Footer.jsx'
import Header from '../components/layout/Header.jsx'
import Highlights from '../components/weather/Highlights.jsx'
import LoadingSkeleton from '../components/weather/LoadingSkeleton.jsx'
import { FiveDayForecast, HourlyForecast } from '../components/weather/Forecasts.jsx'
import WeatherHero from '../components/weather/WeatherHero.jsx'
import { weatherBackdrop } from '../utils/weather.js'

function WelcomeState() {
  const { searchCity, loading, error } = useWeather()
  return <section className="welcome-state panel">
    <div className="welcome-symbol"><CloudSun size={42} strokeWidth={1.4} /></div>
    <h1>Weather, wherever you are.</h1>
    <p>Search for a city or use your location to see the latest conditions and forecast.</p>
    <form className="welcome-search" onSubmit={(event) => { event.preventDefault(); searchCity(new FormData(event.currentTarget).get('city') || '') }}>
      <Search size={18} aria-hidden="true" /><label htmlFor="welcome-city" className="sr-only">City name</label>
      <input id="welcome-city" name="city" placeholder="Try a city, e.g. Copenhagen" aria-label="Search city" />
      <button type="submit" disabled={loading}>Find weather</button>
    </form>
    {error && <p className="inline-error" role="alert">{error}</p>}
  </section>
}

export default function Dashboard() {
  const { weather, loading, error, theme } = useWeather()
  return <div className={`app-shell ${weather ? `condition-${weatherBackdrop(weather)}` : ''}`} data-theme={theme}>
    <Header />
    <main className="dashboard-main">
      <div className="page-title"><div><p className="eyebrow">Your personal forecast</p><h1>{weather ? `Weather in ${weather.name}` : 'Weather, at a glance'}</h1></div><p className="updated-label">{weather ? `Updated ${new Date(weather.dt * 1000 + weather.timezone * 1000).toLocaleTimeString('en-US', { timeZone: 'UTC', hour: 'numeric', minute: '2-digit' })}` : 'Live conditions, wherever you go'}</p></div>
      {loading && !weather ? <LoadingSkeleton /> : weather ? <>
        {error && <p className="inline-error" role="alert">{error}</p>}
        <WeatherHero />
        <Highlights />
        <HourlyForecast />
        <FiveDayForecast />
      </> : <WelcomeState />}
    </main>
    <Footer />
  </div>
}
