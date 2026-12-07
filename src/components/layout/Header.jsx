import { CloudSun, LocateFixed, LoaderCircle, Moon, Search, Sun, Thermometer, X } from 'lucide-react'
import { useState } from 'react'
import { useWeather } from '../../context/WeatherContext.jsx'

function SearchBar() {
  const { searchCity, history, favorites, clearHistory, loading } = useWeather()
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const [geoError, setGeoError] = useState('')

  function submit(event) {
    event.preventDefault()
    setGeoError('')
    if (!query.trim()) { searchCity(''); return }
    searchCity(query)
    setFocused(false)
  }

  function locate() {
    setGeoError('')
    if (!navigator.geolocation) { setGeoError('Location is not supported by this browser.'); return }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => searchCity({ lat: coords.latitude, lon: coords.longitude }),
      () => setGeoError('Location access was unavailable. Check your browser permissions.'),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    )
  }

  const suggestions = [...favorites, ...history].filter((city, index, all) => all.findIndex((item) => item.toLowerCase() === city.toLowerCase()) === index).slice(0, 5)
  return <div className="search-wrap">
    <form className="search-form" role="search" onSubmit={submit}>
      <Search className="search-mark" size={17} aria-hidden="true" />
      <label className="sr-only" htmlFor="city-search">Search city</label>
      <input id="city-search" value={query} onChange={(event) => { setQuery(event.target.value); setGeoError('') }} onFocus={() => setFocused(true)} onBlur={() => window.setTimeout(() => setFocused(false), 150)} placeholder="Search city…" autoComplete="off" />
      {query && <button className="icon-button clear-input" type="button" aria-label="Clear search" onMouseDown={(event) => event.preventDefault()} onClick={() => setQuery('')}><X size={15} /></button>}
      <button className="search-submit" type="submit" disabled={loading} aria-label="Search weather">{loading ? <><LoaderCircle size={14} className="spin" /> Loading</> : 'Search'}</button>
      {focused && suggestions.length > 0 && <div className="suggestions" role="listbox" aria-label="Recent and favorite cities">
        {suggestions.map((city) => <button key={city} role="option" aria-selected="false" type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => { setGeoError(''); setQuery(city); searchCity(city); setFocused(false) }}>{city}<span>{favorites.includes(city) ? 'Favorite' : 'Recent'}</span></button>)}
        {history.length > 0 && <button className="clear-history" type="button" onMouseDown={(event) => event.preventDefault()} onClick={clearHistory}>Clear search history</button>}
      </div>}
    </form>
    <button className="control-button location-button" onClick={locate} type="button" aria-label="Use current location"><LocateFixed size={17} /><span>My location</span></button>
    {geoError && <p className="search-error" role="status">{geoError}</p>}
  </div>
}

export default function Header() {
  const { theme, setTheme, unit, setUnit } = useWeather()
  return <header className="topbar">
    <div className="brand"><span className="brand-mark"><CloudSun size={23} strokeWidth={1.8} /></span><span>weatherly</span></div>
    <SearchBar />
    <div className="top-actions">
      <div className="unit-toggle" role="group" aria-label="Temperature unit">
        <Thermometer size={15} aria-hidden="true" />
        <button type="button" aria-pressed={unit === 'C'} onClick={() => setUnit('C')}>°C</button>
        <span aria-hidden="true">/</span>
        <button type="button" aria-pressed={unit === 'F'} onClick={() => setUnit('F')}>°F</button>
      </div>
      <button className="icon-button theme-button" type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
        {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
      </button>
    </div>
  </header>
}
