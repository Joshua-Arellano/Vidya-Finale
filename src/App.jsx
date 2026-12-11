import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { nanoid } from 'nanoid'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBars, faXmark } from '@fortawesome/free-solid-svg-icons'
import AddGame from './components/AddGame'
import Game from './components/Game'
import { cleanFilters, filterGames, options, readGames, writeGames } from './lib/games'
import './App.css'

const EMPTY_FILTERS = { keywords: '', releaseYear: '', genre: '', developer: '' }

function App() {
  const [games, setGames] = useState(readGames)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [showButtons, setShowButtons] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const searchToggle = useRef(null)
  const editToggle = useRef(null)

  const results = useMemo(() => filterGames(games, filters), [games, filters])
  const releaseYears = useMemo(() => options(games, 'releaseYear', { numeric: true }), [games])
  const genres = useMemo(() => options(games, 'genre'), [games])
  const developers = useMemo(() => options(games, 'developer'), [games])
  const hasFilters = Object.values(filters).some(Boolean)
  const collectionCount = `${games.length} ${games.length === 1 ? 'game' : 'games'}`

  const saveGames = (next) => {
    setGames(next)
    setStorageError(!writeGames(next))
    // A filter whose only matching game disappeared must not stay applied while its select shows "All".
    setFilters(current => cleanFilters(current, next))
  }

  const addGame = (newGame) => {
    saveGames([...games, { ...newGame, id: nanoid() }])
    // Do not leave the new card hidden behind filters it does not match.
    if (filterGames([newGame], filters).length === 0) setFilters(EMPTY_FILTERS)
  }

  const removeGame = (game) => {
    if (!window.confirm(`Delete "${game.title}" from your collection?`)) return
    saveGames(games.filter(g => g.id !== game.id))
    editToggle.current?.focus()
  }

  const updateGame = (updatedGame) => {
    saveGames(games.map(g => (g.id === updatedGame.id ? updatedGame : g)))
  }

  const updateFilter = (field) => (event) => {
    setFilters(current => ({ ...current, [field]: event.target.value }))
  }

  const focusToggle = useCallback(() => requestAnimationFrame(() => searchToggle.current?.focus()), [])

  const closeSearch = () => {
    setShowSearch(false)
    focusToggle()
  }

  useEffect(() => {
    if (!showSearch) return
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return
      setShowSearch(false)
      focusToggle()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [showSearch, focusToggle])

  // The drawer only exists on narrow screens; close it when the window grows past that breakpoint.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 768px)')
    const onChange = () => {
      if (wide.matches) setShowSearch(false)
    }
    wide.addEventListener('change', onChange)
    return () => wide.removeEventListener('change', onChange)
  }, [])

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Vidya Storage</h1>
        <p>Your retro game shelf</p>
      </header>

      <p className="storage-warning" role="status">
        {storageError ? 'Changes are kept for this session only: the browser could not save them.' : ''}
      </p>

      <div className="app-layout">
        <button
          type="button"
          ref={searchToggle}
          className="toggle-search-btn d-md-none"
          aria-expanded={showSearch}
          aria-controls="search-panel"
          inert={showSearch}
          onClick={() => setShowSearch(open => !open)}
        >
          <FontAwesomeIcon icon={faBars} /> Search
        </button>

        <aside
          id="search-panel"
          className={`search-sidebar ${showSearch ? 'open' : ''}`}
          aria-label="Search games"
          role={showSearch ? 'dialog' : undefined}
          aria-modal={showSearch ? 'true' : undefined}
        >
          <form className="search-panel" onSubmit={(event) => event.preventDefault()}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="mb-0 retro-title">Search Games</h2>
              <button type="button" className="icon-btn d-md-none" aria-label="Close search" onClick={closeSearch}>
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <div className="row g-3">
              <div className="col-12">
                <label htmlFor="search-title">Search by title</label>
                <input
                  id="search-title"
                  type="search"
                  className="form-control"
                  placeholder="Enter game title"
                  value={filters.keywords}
                  onChange={updateFilter('keywords')}
                />
              </div>

              <div className="col-12">
                <label htmlFor="search-year">Release year</label>
                <select id="search-year" className="form-select" value={filters.releaseYear} onChange={updateFilter('releaseYear')}>
                  <option value="">All years</option>
                  {releaseYears.map(year => <option key={year} value={year}>{year}</option>)}
                </select>
              </div>

              <div className="col-12">
                <label htmlFor="search-genre">Genre</label>
                <select id="search-genre" className="form-select" value={filters.genre} onChange={updateFilter('genre')}>
                  <option value="">All genres</option>
                  {genres.map(genre => <option key={genre} value={genre}>{genre}</option>)}
                </select>
              </div>

              <div className="col-12">
                <label htmlFor="search-developer">Developer</label>
                <select id="search-developer" className="form-select" value={filters.developer} onChange={updateFilter('developer')}>
                  <option value="">All developers</option>
                  {developers.map(developer => <option key={developer} value={developer}>{developer}</option>)}
                </select>
              </div>

              <div className="col-12">
                <button type="button" className="retro-btn w-100" onClick={() => setFilters(EMPTY_FILTERS)} disabled={!hasFilters}>
                  Clear filters
                </button>
              </div>
            </div>
          </form>
        </aside>

        {showSearch && (
          <button
            type="button"
            className="sidebar-backdrop d-md-none"
            aria-hidden="true"
            tabIndex={-1}
            onClick={closeSearch}
          />
        )}

        <main className="main-content" inert={showSearch}>
          <AddGame addGame={addGame} genres={genres} developers={developers} />

          <div className="d-flex justify-content-between align-items-center mb-3" id="allGames">
            <h2>
              Current Games <span className="game-count">{hasFilters ? `${results.length} of ${games.length}` : collectionCount}</span>
            </h2>
            <button ref={editToggle} type="button" className="btn btn-warning" aria-pressed={showButtons} onClick={() => setShowButtons(open => !open)}>
              {showButtons ? 'Done' : 'Edit Games'}
            </button>
          </div>

          {results.length === 0 ? (
            <p className="empty-state">
              {games.length === 0
                ? 'Your collection is empty. Add a game above to get started.'
                : 'No games match these filters.'}
            </p>
          ) : (
            <div className="games-grid">
              {results.map(game => (
                <Game key={game.id} game={game} removeGame={removeGame} updateGame={updateGame} showButtons={showButtons} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default App
