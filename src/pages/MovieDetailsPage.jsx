import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

function MovieDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [movie, setMovie] = useState(location.state?.movie || null);
  const [status, setStatus] = useState('loading'); // loading | error | success
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function fetchDetails() {
      setStatus('loading');
      setError(null);

      try {
        const url = `https://www.omdbapi.com/?i=${encodeURIComponent(
          id
        )}&plot=full&apikey=${API_KEY}`;

        const res = await fetch(url);
        if (!res.ok) throw new Error(`Ошибка сети (HTTP ${res.status})`);

        const data = await res.json();

        if (data.Error || data.Response === 'False') {
          if (!ignore) {
            setMovie(null);
            setStatus('error');
            setError('Фильм не найден (неверный ID)');
          }
          return;
        }

        if (!ignore) {
          setMovie(data);
          setStatus('success');
        }
      } catch (err) {
        if (!ignore) {
          setStatus('error');
          setError(err.message);
        }
      }
    }

    fetchDetails();
    return () => {
      ignore = true;
    };
  }, [id]);

  const posterUrl =
    movie?.Poster && movie.Poster !== 'N/A'
      ? movie.Poster
      : '/no-poster.svg';

  return (
    <section className="movie-details">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Назад
      </button>

      {status === 'loading' && <p className="loading">Загрузка...</p>}

      {status === 'error' && (
        <div className="error">
          <p>Ошибка: {error}</p>
        </div>
      )}

      {status === 'success' && movie && (
        <div className="details-content">
          <img src={posterUrl} alt={movie.Title} />
          <div className="details-info">
            <h1>{movie.Title}</h1>
            <p><strong>Год:</strong> {movie.Year}</p>
            <p><strong>Жанр:</strong> {movie.Genre}</p>
            <p><strong>Режиссёр:</strong> {movie.Director}</p>
            <p><strong>Актёры:</strong> {movie.Actors}</p>
            <p><strong>Рейтинг IMDb:</strong> {movie.imdbRating}</p>
            <p><strong>Описание:</strong> {movie.Plot}</p>
          </div>
        </div>
      )}
    </section>
  );
}

export default MovieDetailsPage;