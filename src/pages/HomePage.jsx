import { useEffect, useState } from 'react';
import MovieCard from '../components/MovieCard';

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const POPULAR_QUERY = 'Marvel';

function HomePage() {
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function loadPopular() {
      setStatus('loading');
      setError(null);

      try {
        const url = `https://www.omdbapi.com/?s=${encodeURIComponent(
          POPULAR_QUERY
        )}&apikey=${API_KEY}`;

        const res = await fetch(url);
        if (!res.ok) throw new Error(`Ошибка сети (HTTP ${res.status})`);

        const data = await res.json();

        if (data.Error) {
          if (!ignore) {
            setMovies([]);
            setStatus('error');
            setError('Не удалось загрузить подборку');
          }
          return;
        }

        if (!ignore) {
          setMovies(data.Search || []);
          setStatus('success');
        }
      } catch (err) {
        if (!ignore) {
          setMovies([]);
          setStatus('error');
          setError(err.message);
        }
      }
    }

    loadPopular();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <section>
      <h1>Популярные фильмы</h1>

      {status === 'loading' && <p className="loading">Загрузка...</p>}

      {status === 'error' && (
        <div className="error">
          <p>Ошибка: {error}</p>
        </div>
      )}

      {status === 'success' && (
        <div className="movie-list">
          {movies.map((movie) => (
            <MovieCard key={movie.imdbID} movie={movie} />
          ))}
        </div>
      )}
    </section>
  );
}

export default HomePage;