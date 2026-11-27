
import { useEffect, useState } from 'react'
import './App.css'

const API =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? 'https://cinescope-1-j0q4.onrender.com'
    : 'http://localhost:5000')

const IMG = 'https://image.tmdb.org/t/p/w500'
const BACKDROP = 'https://image.tmdb.org/t/p/original'
const LOGO = 'https://image.tmdb.org/t/p/w92'

// STREAMING PLATFORM LINKS

function getPlatformUrl(platform, movieTitle) {
  const movie = encodeURIComponent(movieTitle)
  const name = platform.toLowerCase()

  if (name.includes('youtube')) {
    return `https://www.youtube.com/results?search_query=${movie}+movie`
  }

  if (name.includes('jiohotstar') || name.includes('hotstar')) {
    return `https://www.hotstar.com/in/search?q=${movie}`
  }

  if (name.includes('netflix')) {
    return `https://www.netflix.com/search?q=${movie}`
  }

  if (name.includes('amazon') || name.includes('prime video')) {
    return `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${movie}`
  }

  if (name.includes('sony liv') || name.includes('sonyliv')) {
    return `https://www.sonyliv.com/search?query=${movie}`
  }

  if (name.includes('aha')) {
    return `https://www.aha.video/search?query=${movie}`
  }

  if (name.includes('zee5') || name.includes('zee 5')) {
    return `https://www.zee5.com/search?q=${movie}`
  }

  if (name.includes('sun nxt') || name.includes('sunnxt')) {
    return `https://www.sunnxt.com/search?query=${movie}`
  }

  if (name.includes('apple tv')) {
    return `https://tv.apple.com/search?term=${movie}`
  }

  if (name.includes('lionsgate')) {
    return 'https://www.lionsgateplay.com/'
  }

  if (name.includes('mx player') || name.includes('amazon mx')) {
    return 'https://www.mxplayer.in/'
  }

  if (name.includes('hoichoi')) {
    return 'https://www.hoichoi.tv/'
  }

  if (name.includes('eros now')) {
    return 'https://erosnow.com/'
  }

  if (name.includes('mubi')) {
    return 'https://mubi.com/'
  }

  if (name.includes('google play')) {
    return `https://play.google.com/store/search?q=${movie}&c=movies`
  }

  return 'https://www.themoviedb.org/'
}

function App() {
  const [trending, setTrending] = useState([])
  const [popular, setPopular] = useState([])
  const [topRated, setTopRated] = useState([])
  const [nowPlaying, setNowPlaying] = useState([])
  const [featured, setFeatured] = useState(null)
  const [movies, setMovies] = useState([])
  const [recommendations, setRecommendations] = useState([])

  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [details, setDetails] = useState(null)

  const [providers, setProviders] = useState([])
  const [providerLink, setProviderLink] = useState('')
  const [providerLoading, setProviderLoading] = useState(false)

  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const [activePage, setActivePage] = useState('Home')
  const [showSuggestions, setShowSuggestions] = useState(false)

  const [watchlist, setWatchlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cinescope-watchlist')) || []
    } catch {
      return []
    }
  })

  useEffect(() => {
    loadHome()
  }, [])

  useEffect(() => {
    localStorage.setItem(
      'cinescope-watchlist',
      JSON.stringify(watchlist)
    )
  }, [watchlist])

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([])
      return
    }

    const timer = setTimeout(async () => {
      try {
        const data = await getData(
          `search?query=${encodeURIComponent(query)}`
        )

        setSuggestions((data.results || []).slice(0, 6))
      } catch {
        setSuggestions([])
      }
    }, 350)

    return () => clearTimeout(timer)
  }, [query])

  async function getData(path) {
    const response = await fetch(`${API}/api/${path}`)

    if (!response.ok) {
      throw new Error('Request failed')
    }

    return response.json()
  }

  async function loadHome() {
    setLoading(true)
    setError('')

    try {
      const [trend, pop, top, playing] = await Promise.all([
        getData('trending'),
        getData('popular'),
        getData('top-rated'),
        getData('now-playing')
      ])

      const trends = trend.results || []

      setTrending(trends)
      setPopular(pop.results || [])
      setTopRated(top.results || [])
      setNowPlaying(playing.results || [])

      setFeatured(
        trends.find(movie => movie.backdrop_path) ||
        trends[0] ||
        null
      )
    } catch {
      setError(
        'Unable to load movies. Check your internet and server.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function searchMovies(term = query) {
    if (!term.trim()) return

    setSearching(true)
    setError('')
    setShowSuggestions(false)
    setActivePage('Search')

    try {
      const data = await getData(
        `search?query=${encodeURIComponent(term)}`
      )

      setMovies(data.results || [])
      setQuery(term)
      setFeatured(null)
      setRecommendations([])

      if (!data.results?.length) {
        setError('No movies found. Try another title.')
      }

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    } catch {
      setError('Search failed. Please try again.')
    } finally {
      setSearching(false)
    }
  }

  async function openMovie(movie) {
    setDetails(null)
    setProviders([])
    setProviderLink('')
    setProviderLoading(true)
    setError('')

    try {
      const [movieData, providerData] = await Promise.all([
        getData(`movie/${movie.id}`),
        getData(`movie/${movie.id}/providers`)
      ])

      setDetails(movieData)

      const india = providerData.results?.IN

      const allProviders = [
        ...(india?.flatrate || []),
        ...(india?.rent || []),
        ...(india?.buy || [])
      ]

      const uniqueProviders = allProviders.filter(
        (provider, index, list) =>
          list.findIndex(
            item => item.provider_id === provider.provider_id
          ) === index
      )

      setProviders(uniqueProviders)
      setProviderLink(india?.link || '')
    } catch {
      setError('Unable to load movie details.')
    } finally {
      setProviderLoading(false)
    }
  }

  async function loadRecommendations(movie) {
    setSearching(true)
    setError('')

    try {
      const data = await getData(
        `movie/${movie.id}/recommendations`
      )

      setRecommendations(data.results || [])
      setFeatured(movie)
      setMovies([])
      setActivePage('Home')

      setTimeout(() => {
        document.getElementById('recommendations')?.scrollIntoView({
          behavior: 'smooth'
        })
      }, 100)
    } catch {
      setError('Unable to load recommendations.')
    } finally {
      setSearching(false)
    }
  }

  function toggleWatchlist(movie) {
    setWatchlist(current => {
      const exists = current.some(item => item.id === movie.id)

      return exists
        ? current.filter(item => item.id !== movie.id)
        : [...current, movie]
    })
  }

  function isSaved(movie) {
    return watchlist.some(item => item.id === movie.id)
  }

  function closeMovie() {
    setDetails(null)
    setProviders([])
    setProviderLink('')
  }

  function goHome() {
    setActivePage('Home')
    setMovies([])
    setRecommendations([])
    setQuery('')
    setError('')
    setShowSuggestions(false)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  function navigate(page) {
    setActivePage(page)
    setError('')
    setRecommendations([])

    if (page === 'Home') {
      goHome()
      return
    }

    setFeatured(null)

    setMovies(
      page === 'Trending'
        ? trending
        : page === 'Movies'
          ? popular
          : []
    )

    setShowSuggestions(false)

    setTimeout(() => {
      document.getElementById('library')?.scrollIntoView({
        behavior: 'smooth'
      })
    }, 50)
  }

  function MovieCard({ movie, index = 0 }) {
    return (
      <article
        className="movie-card"
        style={{ animationDelay: `${index * 35}ms` }}
      >
        <div className="poster-wrap">
          {movie.poster_path ? (
            <img
              src={`${IMG}${movie.poster_path}`}
              alt={movie.title}
              loading="lazy"
            />
          ) : (
            <div className="no-poster">NO POSTER</div>
          )}

          <span className="rating">
            ★ {movie.vote_average?.toFixed(1) || 'N/A'}
          </span>

          <div className="card-actions">
            <button onClick={() => openMovie(movie)}>
              Details
            </button>

            <button
              className={isSaved(movie) ? 'saved' : ''}
              onClick={() => toggleWatchlist(movie)}
              title="Toggle watchlist"
            >
              {isSaved(movie) ? '♥' : '＋'}
            </button>
          </div>
        </div>

        <div className="movie-details">
          <h3>{movie.title}</h3>
          <p>{movie.release_date?.slice(0, 4) || 'Unknown year'}</p>
        </div>
      </article>
    )
  }

  function MovieRow({ title, subtitle, list }) {
    if (!list?.length) return null

    return (
      <section className="movie-section">
        <div className="row-heading">
          <div>
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>

          <span className="row-mark">CINESCOPE</span>
        </div>

        <div className="movie-row">
          {list.map((movie, index) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              index={index}
            />
          ))}
        </div>
      </section>
    )
  }

  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="#home" onClick={goHome}>
          <span className="brand-symbol">C</span>
          <span>
            CINE<span className="brand-highlight">SCOPE</span>
          </span>
        </a>

        <nav className="nav-links">
          {['Home', 'Movies', 'Trending', 'My List'].map(page => (
            <button
              key={page}
              className={activePage === page ? 'active' : ''}
              onClick={() => navigate(page)}
            >
              {page}
            </button>
          ))}
        </nav>

        <button
          className="profile-button"
          onClick={() => navigate('My List')}
        >
          MY
        </button>
      </header>

      <main id="home">
        {activePage === 'Home' && featured && (
          <section className="hero">
            <div
              className="hero-backdrop"
              style={{
                backgroundImage: `url(${BACKDROP}${featured.backdrop_path})`
              }}
            />

            <div className="poster-wall">
              {trending
                .slice(0, 12)
                .filter(movie => movie.poster_path)
                .map(movie => (
                  <img
                    key={movie.id}
                    src={`${IMG}${movie.poster_path}`}
                    alt=""
                    loading="lazy"
                  />
                ))}
            </div>

            <div className="hero-overlay" />

            <div className="hero-content">
              <span className="hero-label">
                <i /> THIS WEEK'S TRENDING
              </span>

              <h1>{featured.title}</h1>

              <div className="hero-meta">
                <span className="hero-rating">
                  ★ {featured.vote_average?.toFixed(1)}
                </span>

                <span>{featured.release_date?.slice(0, 4)}</span>

                <span className="quality-tag">TRENDING</span>
              </div>

              <p>{featured.overview}</p>

              <div className="hero-buttons">
                <button
                  className="primary-button"
                  onClick={() => openMovie(featured)}
                >
                  ▶ &nbsp; Explore movie
                </button>

                <button
                  className="secondary-button"
                  onClick={() => loadRecommendations(featured)}
                >
                  Discover similar
                </button>
              </div>
            </div>

            <div className="hero-counter">
              <span>01</span> / {String(trending.length).padStart(2, '0')}
            </div>
          </section>
        )}

        <section className="search-section">
          <div className="search-heading">
            <div>
              <span className="eyebrow">THE WORLD OF CINEMA</span>
              <h2>Find your next story.</h2>
            </div>

            <p>Discover. Explore. Watch.</p>
          </div>

          <div className="search-area">
            <form
              className="search-box"
              onSubmit={event => {
                event.preventDefault()
                searchMovies()
              }}
            >
              <span className="search-icon">⌕</span>

              <input
                value={query}
                onChange={event => {
                  setQuery(event.target.value)
                  setShowSuggestions(true)
                }}
                onFocus={() => setShowSuggestions(true)}
                placeholder="Search for movies..."
              />

              {query && (
                <button
                  type="button"
                  className="clear-search"
                  onClick={() => {
                    setQuery('')
                    setSuggestions([])
                  }}
                >
                  ×
                </button>
              )}

              <button className="search-button">Search</button>
            </form>

            {showSuggestions && suggestions.length > 0 && (
              <div className="suggestion-list">
                {suggestions.map(movie => (
                  <button
                    key={movie.id}
                    onClick={() => searchMovies(movie.title)}
                  >
                    {movie.poster_path && (
                      <img
                        src={`${IMG}${movie.poster_path}`}
                        alt=""
                      />
                    )}

                    <span>
                      <strong>{movie.title}</strong>
                      <small>
                        {movie.release_date?.slice(0, 4)}
                      </small>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="library" id="library">
          {loading && (
            <div className="loading-state">
              <div className="loader" />
              <p>Preparing your cinema experience...</p>
            </div>
          )}

          {searching && (
            <div className="loading-inline">
              <div className="loader" />
              Loading movies...
            </div>
          )}

          {error && (
            <div className="empty-state">
              <h3>{error}</h3>
              <button onClick={goHome}>Back to home</button>
            </div>
          )}

          {!loading && activePage === 'Home' && !error && (
            <>
              <MovieRow
                title="Trending this week"
                subtitle="The movies everyone is talking about"
                list={trending}
              />

              <MovieRow
                title="Popular movies"
                subtitle="Crowd favourites worth discovering"
                list={popular}
              />

              <MovieRow
                title="Now playing"
                subtitle="Fresh stories from the cinema"
                list={nowPlaying}
              />

              <MovieRow
                title="Top rated"
                subtitle="The highest rated movies"
                list={topRated}
              />

              <div id="recommendations">
                <MovieRow
                  title="More like this"
                  subtitle="Stories you may enjoy"
                  list={recommendations}
                />
              </div>
            </>
          )}

          {!loading && activePage === 'My List' && !error && (
            <>
              {watchlist.length > 0 ? (
                <section className="movie-section">
                  <div className="row-heading">
                    <div>
                      <h2>My watchlist</h2>
                      <p>Your saved movies</p>
                    </div>
                  </div>

                  <div className="result-grid">
                    {watchlist.map((movie, index) => (
                      <MovieCard
                        key={movie.id}
                        movie={movie}
                        index={index}
                      />
                    ))}
                  </div>
                </section>
              ) : (
                <div className="empty-state">
                  <h3>Your watchlist is empty</h3>
                  <p>
                    Save movies using the plus button on a movie card.
                  </p>
                  <button onClick={goHome}>Explore movies</button>
                </div>
              )}
            </>
          )}

          {!loading && movies.length > 0 && !error && (
            <section className="movie-section">
              <div className="row-heading">
                <div>
                  <h2>
                    {activePage === 'Search'
                      ? 'Search results'
                      : activePage === 'Trending'
                        ? 'Trending movies'
                        : 'Popular movies'}
                  </h2>

                  <p>{movies.length} movies to explore</p>
                </div>

                <button className="back-button" onClick={goHome}>
                  ← Back home
                </button>
              </div>

              <div className="result-grid">
                {movies.map((movie, index) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    index={index}
                  />
                ))}
              </div>
            </section>
          )}
        </section>
      </main>

      {details && (
        <div className="modal-backdrop" onClick={closeMovie}>
          <div
            className="movie-modal"
            onClick={event => event.stopPropagation()}
          >
            <button className="modal-close" onClick={closeMovie}>
              ×
            </button>

            {details.backdrop_path && (
              <img
                className="modal-backdrop-image"
                src={`${BACKDROP}${details.backdrop_path}`}
                alt=""
              />
            )}

            <div className="modal-content">
              <span className="eyebrow">
                CINESCOPE MOVIE PROFILE
              </span>

              <h2>{details.title}</h2>

              <div className="modal-meta">
                <span>★ {details.vote_average?.toFixed(1)}</span>
                <span>{details.release_date?.slice(0, 4)}</span>
                <span>
                  {details.runtime ? `${details.runtime} min` : ''}
                </span>
              </div>

              <p>{details.overview || 'No description available.'}</p>

              <div className="genre-list">
                {details.genres?.map(genre => (
                  <span key={genre.id}>{genre.name}</span>
                ))}
              </div>

              {/* AVAILABLE STREAMING PLATFORMS */}

              <section className="streaming-section">
                <div className="streaming-heading">
                  <div>
                    <span className="eyebrow">WHERE TO WATCH</span>
                    <h3>Available in India</h3>
                  </div>

                  <span className="country-label">INDIA</span>
                </div>

                {providerLoading ? (
                  <p className="provider-message">
                    Finding streaming platforms...
                  </p>
                ) : providers.length > 0 ? (
                  <>
                    <div className="provider-list">
                      {providers.map(provider => (
                        <a
                          className="provider-card"
                          key={provider.provider_id}
                          href={getPlatformUrl(
                            provider.provider_name,
                            details.title
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`Search ${details.title} on ${provider.provider_name}`}
                        >
                          {provider.logo_path ? (
                            <img
                              src={`${LOGO}${provider.logo_path}`}
                              alt={provider.provider_name}
                            />
                          ) : (
                            <span>{provider.provider_name}</span>
                          )}

                          <span>{provider.provider_name}</span>
                        </a>
                      ))}
                    </div>

                    {providerLink && (
                      <a
                        className="provider-more"
                        href={providerLink}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View official availability details ↗
                      </a>
                    )}
                  </>
                ) : (
                  <p className="provider-message">
                    No streaming availability information is currently
                    available for this movie in India.
                  </p>
                )}
              </section>

              <div className="modal-buttons">
                <button
                  className="primary-button"
                  onClick={() => toggleWatchlist(details)}
                >
                  {isSaved(details)
                    ? '♥ Remove from list'
                    : '＋ Add to watchlist'}
                </button>

                <button
                  className="secondary-button"
                  onClick={() => {
                    closeMovie()
                    loadRecommendations(details)
                  }}
                >
                  Similar movies
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}

      <footer className="footer">
        <div className="footer-horizontal">
          <div className="footer-brand">
            <a className="brand" href="#home" onClick={goHome}>
              <span className="brand-symbol">C</span>
              <span>
                CINE<span className="brand-highlight">SCOPE</span>
              </span>
            </a>

            <p>A world of stories, in one place.</p>

            <small>
              Movie information and images provided by TMDB.
            </small>
          </div>

          <div className="team-credit">
            <span className="team-caption">
              DESIGNED & DEVELOPED BY
            </span>

            <h2 className="team-name">
              NOOB CODERS <span>TEAM</span>
            </h2>

            <p className="team-tagline">
              Turning ideas into experiences.
            </p>
          </div>
        </div>

        <small className="copyright">
          © 2026 CineScope. All rights reserved.
        </small>
      </footer>

      <nav className="mobile-nav">
        <button onClick={() => navigate('Home')}>
          ⌂<span>Home</span>
        </button>

        <button onClick={() => navigate('Trending')}>
          ↗<span>Trending</span>
        </button>

        <button onClick={() => navigate('Movies')}>
          ▤<span>Movies</span>
        </button>

        <button onClick={() => navigate('My List')}>
          ♡<span>My List</span>
        </button>
      </nav>
    </div>
  )
}

export default App
