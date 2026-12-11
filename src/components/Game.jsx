import { useId, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFloppyDisk } from '@fortawesome/free-solid-svg-icons'
import { CART_SIZES, PLATFORMS } from '../lib/games'
import { fileToCover } from '../lib/image'
import '../App.css'

const draftOf = (game) => ({
  title: game.title ?? '',
  platform: game.platform ?? '',
  genre: game.genre ?? '',
  releaseYear: game.releaseYear ?? '',
  developer: game.developer ?? '',
  cover: game.cover ?? '',
  coverFile: null
})

function Game({ game, removeGame, updateGame, showButtons }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(() => draftOf(game))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [coverFailed, setCoverFailed] = useState(false)
  const ids = useId()
  const cartSize = CART_SIZES[game.platform]
  const hasCartridge = Boolean(cartSize)

  const update = (field) => (event) => {
    setDraft(current => ({ ...current, [field]: event.target.value }))
  }

  const startEdit = () => {
    setDraft(draftOf(game))
    setError('')
    setCoverFailed(false)
    setEditing(true)
  }

  const cancelEdit = () => {
    setEditing(false)
    setError('')
  }

  const save = async (event) => {
    event.preventDefault()
    const title = draft.title.trim()
    if (!title) return setError('Enter a title.')

    const releaseYear = draft.releaseYear === '' ? null : Number(draft.releaseYear)
    if (releaseYear !== null && !Number.isInteger(releaseYear)) {
      return setError('Enter the release year as a whole number.')
    }

    setError('')
    setBusy(true)
    try {
      updateGame({
        ...game,
        title,
        platform: draft.platform,
        genre: draft.genre.trim(),
        releaseYear,
        developer: draft.developer.trim(),
        cover: draft.coverFile ? await fileToCover(draft.coverFile) : draft.cover
      })
      setCoverFailed(false)
      setEditing(false)
    } catch (err) {
      setError(err.message || 'Could not read that image.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="game-card-wrapper">
      <div className="card game-card">
        <div className={`game-media ${hasCartridge ? 'cartridge' : 'disc'}`}>
          {hasCartridge && (
            <img className="cartridge-img" src={`cartridges/${game.platform}.webp`} alt="" width={cartSize[0]} height={cartSize[1]} />
          )}
          {game.cover && !coverFailed ? (
            <img
              className={`cover-img ${hasCartridge ? `cover-${game.platform}` : 'cover-disc'}`}
              src={game.cover}
              alt={`${game.title} cover`}
              loading="lazy"
              onError={() => setCoverFailed(true)}
            />
          ) : (
            <span className="cover-fallback">No cover</span>
          )}
        </div>

        {editing ? (
          <form className="game-edit p-2" onSubmit={save}>
            <label className="retro-label" htmlFor={`${ids}-title`}>Title</label>
            <input id={`${ids}-title`} className="form-control retro-input mb-2" value={draft.title} onChange={update('title')} required />

            <label className="retro-label" htmlFor={`${ids}-platform`}>Platform</label>
            <select id={`${ids}-platform`} className="form-select retro-input mb-2" value={draft.platform} onChange={update('platform')}>
              {PLATFORMS.map(platform => <option key={platform} value={platform}>{platform}</option>)}
            </select>

            <label className="retro-label" htmlFor={`${ids}-genre`}>Genre</label>
            <input id={`${ids}-genre`} className="form-control retro-input mb-2" value={draft.genre} onChange={update('genre')} />

            <label className="retro-label" htmlFor={`${ids}-year`}>Release Year</label>
            <input id={`${ids}-year`} type="number" min="1950" max="2100" className="form-control retro-input mb-2" value={draft.releaseYear} onChange={update('releaseYear')} />

            <label className="retro-label" htmlFor={`${ids}-developer`}>Developer</label>
            <input id={`${ids}-developer`} className="form-control retro-input mb-2" value={draft.developer} onChange={update('developer')} />

            <label className="retro-label" htmlFor={`${ids}-cover`}>Replace cover</label>
            <input
              id={`${ids}-cover`}
              type="file"
              accept="image/*"
              className="form-control retro-input mb-2"
              onChange={event => setDraft(current => ({ ...current, coverFile: event.target.files[0] ?? null }))}
            />

            {error && <p className="form-error" role="alert">{error}</p>}

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-warning flex-grow-1" disabled={busy}>
                Save <FontAwesomeIcon icon={faFloppyDisk} />
              </button>
              <button type="button" className="btn btn-outline-light" onClick={cancelEdit}>Cancel</button>
            </div>
          </form>
        ) : (
          <>
            <ul className="list-group list-group-flush" aria-label={`${game.title} details`}>
              <li className="list-group-item game-title"><h3>{game.title}</h3></li>
              <li className="list-group-item"><span className="sr-only">Platform: </span>{game.platform}</li>
              <li className="list-group-item"><span className="sr-only">Genre: </span>{game.genre || '—'}</li>
              <li className="list-group-item"><span className="sr-only">Release year: </span>{game.releaseYear ?? '—'}</li>
              <li className="list-group-item"><span className="sr-only">Developer: </span>{game.developer || '—'}</li>
            </ul>
            {showButtons && (
              <div className="card-footer d-flex justify-content-between p-2">
                <button type="button" className="btn btn-sm btn-danger" onClick={() => removeGame(game)}>Delete</button>
                <button type="button" className="btn btn-sm btn-warning" onClick={startEdit}>Edit</button>
              </div>
            )}
          </>
        )}
      </div>
    </article>
  )
}

export default Game
