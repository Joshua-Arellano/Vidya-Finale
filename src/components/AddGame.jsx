import { useId, useState } from 'react'
import { PLATFORMS } from '../lib/games'
import { fileToCover } from '../lib/image'
import '../App.css'

const EMPTY_FORM = {
  title: '',
  platform: '',
  genre: '',
  releaseYear: '',
  developer: '',
  cover: null
}

function AddGame({ addGame, genres, developers }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const ids = useId()

  const update = (field) => (event) => {
    setForm(current => ({ ...current, [field]: event.target.value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const title = form.title.trim()
    if (!title) return setError('Enter a title.')
    if (!form.platform) return setError('Choose a platform.')

    const releaseYear = form.releaseYear === '' ? null : Number(form.releaseYear)
    if (releaseYear !== null && !Number.isInteger(releaseYear)) {
      return setError('Enter the release year as a whole number.')
    }

    setError('')
    setBusy(true)
    try {
      addGame({
        title,
        platform: form.platform,
        genre: form.genre.trim(),
        releaseYear,
        developer: form.developer.trim(),
        cover: form.cover ? await fileToCover(form.cover) : ''
      })
      setForm(EMPTY_FORM)
      event.target.reset()
    } catch (err) {
      setError(err.message || 'Could not read that image.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="retro-panel" id="addGame">
      <h2 className="retro-title mb-4">Add New Game</h2>

      <form className="row g-3" onSubmit={submit}>
        <div className="col-md-4">
          <label className="retro-label" htmlFor={`${ids}-title`}>Title</label>
          <input
            id={`${ids}-title`}
            className="form-control retro-input"
            value={form.title}
            onChange={update('title')}
            required
          />
        </div>

        <div className="col-md-4">
          <label className="retro-label" htmlFor={`${ids}-platform`}>Platform</label>
          <select
            id={`${ids}-platform`}
            className="form-select retro-input"
            value={form.platform}
            onChange={update('platform')}
            required
          >
            <option value="">Choose a platform</option>
            {PLATFORMS.map(platform => <option key={platform} value={platform}>{platform}</option>)}
          </select>
        </div>

        <div className="col-md-4">
          <label className="retro-label" htmlFor={`${ids}-genre`}>Genre</label>
          <input
            id={`${ids}-genre`}
            className="form-control retro-input"
            list={`${ids}-genres`}
            value={form.genre}
            onChange={update('genre')}
          />
          <datalist id={`${ids}-genres`}>
            {genres.map(genre => <option key={genre} value={genre} />)}
          </datalist>
        </div>

        <div className="col-md-4">
          <label className="retro-label" htmlFor={`${ids}-year`}>Release Year</label>
          <input
            id={`${ids}-year`}
            type="number"
            min="1950"
            max="2100"
            className="form-control retro-input"
            value={form.releaseYear}
            onChange={update('releaseYear')}
          />
        </div>

        <div className="col-md-4">
          <label className="retro-label" htmlFor={`${ids}-developer`}>Developer</label>
          <input
            id={`${ids}-developer`}
            className="form-control retro-input"
            list={`${ids}-developers`}
            value={form.developer}
            onChange={update('developer')}
          />
          <datalist id={`${ids}-developers`}>
            {developers.map(developer => <option key={developer} value={developer} />)}
          </datalist>
        </div>

        <div className="col-md-4">
          <label className="retro-label" htmlFor={`${ids}-cover`}>Cover Image</label>
          <input
            id={`${ids}-cover`}
            type="file"
            accept="image/*"
            className="form-control retro-input"
            onChange={event => setForm(current => ({ ...current, cover: event.target.files[0] ?? null }))}
          />
        </div>

        {error && <p className="form-error col-12" role="alert">{error}</p>}

        <div className="col-12 text-end mt-3">
          <button type="submit" className="retro-btn" disabled={busy}>
            {busy ? 'Adding…' : '+ Add Game'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default AddGame
