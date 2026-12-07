import { WeatherProvider } from './context/WeatherContext.jsx'
import Dashboard from './pages/Dashboard.jsx'
import { Route, Routes } from 'react-router-dom'

export default function App() {
  return <WeatherProvider><Routes><Route path="/" element={<Dashboard />} /><Route path="*" element={<main className="welcome-state"><h1>Page not found</h1><a href="/">Back to Weatherly</a></main>} /></Routes></WeatherProvider>
}
