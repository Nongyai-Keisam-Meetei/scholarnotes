
export default function SplashScreen() {
  return (
    <div className="scholar-splash" role="status"
      aria-label="Loading ScholarNotes">
      <div className="splash-content">
        <div className="splash-logo">
          <svg viewBox="0 0 64 64" fill="none">
            <path className="book-page left"
              d="M9 16 Q21 12 31 21 L31 48 Q20 40 9 44Z" />
            <path className="book-page right"
              d="M55 16 Q43 12 33 21 L33 48 Q44 40 55 44Z" />
            <path d="M32 21V49" stroke="currentColor"
              strokeWidth="2" />
            <path d="M16 24L25 26 M16 30L25 32
              M39 26L48 24 M39 32L48 30"
              stroke="#7185AA" strokeWidth="1.5"
              strokeLinecap="round"/>
          </svg>
        </div>

        <h1 className="splash-title">ScholarNotes</h1>
        <p className="splash-tagline">
          Your knowledge, organized.
        </p>

        <div className="splash-loader">
          <div className="splash-loader-fill" />
        </div>

        <span className="splash-caption">
          PREPARING YOUR WORKSPACE
        </span>
      </div>
    </div>
  );
}
