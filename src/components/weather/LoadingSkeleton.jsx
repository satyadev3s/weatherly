export default function LoadingSkeleton() {
  return <div className="dashboard-skeleton" aria-label="Loading weather" role="status">
    <div className="skeleton hero-skeleton"><div className="skeleton-line short" /><div className="skeleton-line title" /><div className="skeleton-line medium" /></div>
    <div className="skeleton section-skeleton"><div className="skeleton-line medium" /><div className="skeleton-metrics">{Array.from({ length: 6 }, (_, index) => <div className="skeleton-metric" key={index}><div className="skeleton-line short" /><div className="skeleton-line medium" /></div>)}</div></div>
    <span className="sr-only">Loading current conditions and forecast…</span>
  </div>
}
