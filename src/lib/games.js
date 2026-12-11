export const PLATFORMS = ['NES', 'SNES', 'N64', 'Genesis', 'PSX']

// Intrinsic pixel size of each cartridge image, so the browser can reserve space.
export const CART_SIZES = {
  NES: [543, 600],
  SNES: [600, 390],
  N64: [600, 386],
  Genesis: [600, 407]
}

// Platforms with cartridge art in public/cartridges. A platform without an entry is treated as a disc.
export const CART_PLATFORMS = Object.keys(CART_SIZES)

const STORAGE_KEY = 'games'

export const SEED_GAMES = [
  {
    id: 'seed-glover',
    title: 'Glover',
    platform: 'N64',
    genre: 'Platformer',
    releaseYear: 1998,
    developer: 'Interactive Studios',
    cover: 'images/glover.webp'
  },
  {
    id: 'seed-oot',
    title: 'The Legend of Zelda: Ocarina of Time',
    platform: 'N64',
    genre: 'Action-Adventure',
    releaseYear: 1998,
    developer: 'Nintendo',
    cover: 'images/oot.webp'
  },
  {
    id: 'seed-gex64',
    title: 'Gex-64: Enter the Gecko',
    platform: 'N64',
    genre: 'Platformer',
    releaseYear: 1995,
    developer: 'Crystal Dynamics',
    cover: 'images/gex64.webp'
  },
  {
    id: 'seed-silent-hill',
    title: 'Silent Hill',
    platform: 'PSX',
    genre: 'Horror',
    releaseYear: 1999,
    developer: 'Konami',
    cover: 'images/silent-hill.webp'
  },
  {
    id: 'seed-sotn',
    title: 'Castlevania: Symphony of the Night',
    platform: 'PSX',
    genre: 'Action-Adventure',
    releaseYear: 1997,
    developer: 'Konami',
    cover: 'images/sotn.webp'
  },
  {
    id: 'seed-phs2',
    title: 'Phantasy Star II',
    platform: 'Genesis',
    genre: 'RPG',
    releaseYear: 1989,
    developer: 'Sega',
    cover: 'images/phs2.webp'
  },
  {
    id: 'seed-super-metroid',
    title: 'Super Metroid',
    platform: 'SNES',
    genre: 'Action-Adventure',
    releaseYear: 1994,
    developer: 'Nintendo',
    cover: 'images/super-metroid.webp'
  },
  {
    id: 'seed-smb3',
    title: 'Super Mario Bros. 3',
    platform: 'NES',
    genre: 'Action',
    releaseYear: 1984,
    developer: 'Nintendo',
    cover: 'images/smb3.webp'
  }
]

// Returns a clean list, or null when the stored value cannot be trusted.
export function parseGames(raw) {
  const legacyCover = /^images\/(.+)\.(?:jpe?g|png)$/
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return null
    const valid = parsed.filter(game => game && typeof game.id === 'string' && typeof game.title === 'string')
    // A non-empty array with no usable entries is corruption, not an empty collection.
    if (parsed.length > 0 && valid.length === 0) return null
    return valid.map(game => {
      const cover = typeof game.cover === 'string' ? game.cover.replace(legacyCover, 'images/$1.webp') : game.cover
      return cover === game.cover ? game : { ...game, cover }
    })
  } catch {
    return null
  }
}

export function readGames() {
  try {
    return parseGames(localStorage.getItem(STORAGE_KEY)) ?? SEED_GAMES
  } catch {
    return SEED_GAMES
  }
}

// Returns false when the browser refuses to store (quota, private mode).
export function writeGames(games) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(games))
    return true
  } catch {
    return false
  }
}

export function filterGames(games, { keywords = '', releaseYear = '', genre = '', developer = '' }) {
  const key = keywords.trim().toLowerCase()
  return games.filter(game =>
    (!key || String(game.title).toLowerCase().includes(key)) &&
    (!releaseYear || String(game.releaseYear) === String(releaseYear)) &&
    (!genre || game.genre === genre) &&
    (!developer || game.developer === developer)
  )
}

export function cleanFilters(filters, games) {
  const next = { ...filters }
  if (next.releaseYear && !games.some(game => String(game.releaseYear) === next.releaseYear)) next.releaseYear = ''
  if (next.genre && !games.some(game => game.genre === next.genre)) next.genre = ''
  if (next.developer && !games.some(game => game.developer === next.developer)) next.developer = ''
  const unchanged = next.releaseYear === filters.releaseYear &&
    next.genre === filters.genre &&
    next.developer === filters.developer
  return unchanged ? filters : next
}

export function options(games, field, { numeric = false } = {}) {
  let values = games
    .map(game => game[field])
    .filter(value => value !== '' && value !== null && value !== undefined)
  if (numeric) values = values.map(Number).filter(Number.isFinite)
  const unique = [...new Set(values)]
  return numeric ? unique.sort((a, b) => a - b) : unique.sort()
}
