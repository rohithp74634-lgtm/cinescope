import express from 'express'
import axios from 'axios'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

const API_KEY = process.env.TMDB_API_KEY
const BASE_URL = 'https://api.themoviedb.org/3'

async function tmdb(endpoint, params = {}) {
  if (!API_KEY) {
    throw new Error('TMDB API key is missing')
  }

  const response = await axios.get(`${BASE_URL}${endpoint}`, {
    params: {
      api_key: API_KEY,
      ...params
    }
  })

  return response.data
}

// Home
app.get('/', (req, res) => {
  res.json({
    message: 'CineScope API is running!'
  })
})

// Trending movies
app.get('/api/trending', async (req, res) => {
  try {
    res.json(
      await tmdb('/trending/movie/week', {
        page: req.query.page || 1
      })
    )
  } catch (error) {
    console.error(error.message)

    res.status(500).json({
      message: 'Unable to load trending movies'
    })
  }
})

// Popular movies
app.get('/api/popular', async (req, res) => {
  try {
    res.json(
      await tmdb('/movie/popular', {
        page: req.query.page || 1
      })
    )
  } catch (error) {
    console.error(error.message)

    res.status(500).json({
      message: 'Unable to load popular movies'
    })
  }
})

// Top rated movies
app.get('/api/top-rated', async (req, res) => {
  try {
    res.json(
      await tmdb('/movie/top_rated', {
        page: req.query.page || 1
      })
    )
  } catch (error) {
    console.error(error.message)

    res.status(500).json({
      message: 'Unable to load top-rated movies'
    })
  }
})

// Now playing movies
app.get('/api/now-playing', async (req, res) => {
  try {
    res.json(
      await tmdb('/movie/now_playing', {
        page: req.query.page || 1
      })
    )
  } catch (error) {
    console.error(error.message)

    res.status(500).json({
      message: 'Unable to load now-playing movies'
    })
  }
})

// Movie genres
app.get('/api/genres', async (req, res) => {
  try {
    res.json(await tmdb('/genre/movie/list'))
  } catch (error) {
    console.error(error.message)

    res.status(500).json({
      message: 'Unable to load genres'
    })
  }
})

// Search movies
app.get('/api/search', async (req, res) => {
  try {
    const query = req.query.query?.trim()

    if (!query) {
      return res.status(400).json({
        message: 'Please enter a movie name'
      })
    }

    res.json(
      await tmdb('/search/movie', {
        query,
        include_adult: false,
        page: req.query.page || 1
      })
    )
  } catch (error) {
    console.error(error.message)

    res.status(500).json({
      message: 'Unable to search movies'
    })
  }
})

// Movie details
app.get('/api/movie/:id', async (req, res) => {
  try {
    res.json(
      await tmdb(`/movie/${req.params.id}`, {
        append_to_response: 'credits,videos'
      })
    )
  } catch (error) {
    console.error(error.message)

    res.status(500).json({
      message: 'Unable to load movie details'
    })
  }
})

// Streaming platforms
app.get('/api/movie/:id/providers', async (req, res) => {
  try {
    const data = await tmdb(
      `/movie/${req.params.id}/watch/providers`
    )

    res.json(data)
  } catch (error) {
    console.error(error.message)

    res.status(500).json({
      message: 'Unable to load streaming platforms'
    })
  }
})

// Movie recommendations
app.get('/api/movie/:id/recommendations', async (req, res) => {
  try {
    res.json(
      await tmdb(
        `/movie/${req.params.id}/recommendations`
      )
    )
  } catch (error) {
    console.error(error.message)

    res.status(500).json({
      message: 'Unable to load recommendations'
    })
  }
})

// Start server
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log('================================')
  console.log('       CINESCOPE SERVER')
  console.log('================================')
  console.log(`Server running on port ${PORT}`)
})