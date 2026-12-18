import { useState, useEffect } from 'react';
import MovieCard from '../components/MovieCard';

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

const readCache = () => {
  try {
    return JSON.parse(sessionStorage.getItem('searchPageCache')) || {};
  } catch {
    return {};
  }
};

function SearchPage() {
  const [initial] = useState(() => readCache());

  const [query, setQuery] = useState(initial.query || '');
  const [movies, setMovies] = useState(initial.movies || []);
  const [status, setStatus] = useState(
    initial.status === 'loading' ? 'idle' : initial.status || 'idle'
  );
  const [error, setError] = useState(initial.error || null);

  const [page, setPage] = useState(initial.page || 1);
  const [totalResults, setTotalResults] = useState(initial.totalResults || 0);

  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('movieSearchHistory')) || [];
    } catch {
      return [];
    }
  });

  // Сохраняем состояние поиска, чтобы оно не терялось при переходе на карточку и назад
  useEffect(() => {
    const cache = {
      query,
      movies,
      status: status === 'loading' ? 'idle' : status,
      error,
      page,
      totalResults,
    };
    try {
      sessionStorage.setItem('searchPageCache', JSON.stringify(cache));
    } catch {
      // на случай переполнения хранилища
    }
  }, [query, movies, status, error, page, totalResults]);

  const saveToHistory = (searchTerm) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) return;

    setHistory((prev) => {
      const filtered = prev.filter(
        (item) => item.toLowerCase() !== trimmed.toLowerCase()
      );
      const updated = [trimmed, ...filtered].slice(0, 5);
      localStorage.setItem('movieSearchHistory', JSON.stringify(updated));
      return updated;
    });
  };

  const fetchMovies = async (searchQuery, targetPage = 1) => {
    if (!searchQuery.trim()) {
      setStatus('error');
      setError('Введите название фильма');
      setMovies([]);
      return;
    }

    setStatus('loading');
    setError(null);

    try {
      const url = `https://www.omdbapi.com/?s=${encodeURIComponent(
        searchQuery
      )}&page=${targetPage}&apikey=${API_KEY}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error(`Ошибка сети (HTTP ${res.status})`);

      const data = await res.json();

      if (data.Error) {
        setMovies([]);
        setStatus('error');
        setError('Ничего не найдено');
        return;
      }

      setMovies(data.Search || []);
      setTotalResults(Number(data.totalResults || 0));
      setPage(targetPage);
      saveToHistory(searchQuery);
      setStatus('success');
    } catch (err) {
      setMovies([]);
      setStatus('error');
      setError(err.message);
    }
  };

  const handleSearch = () => {
    if (status === 'loading') return;
    fetchMovies(query, 1);
  };

  const totalPages = Math.max(1, Math.ceil(totalResults / 10));

  return (
    <section>
      <h1>Поиск фильмов</h1>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Введите название фильма..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSearch();
          }}
        />
        <button onClick={handleSearch} disabled={status === 'loading'}>
          {status === 'loading' ? 'Ищем...' : 'Найти'}
        </button>
      </div>

      {history.length > 0 && (
        <div className="history">
          <span className="history-label">История:</span>
          {history.map((item) => (
            <button
              key={item}
              type="button"
              className="history-chip"
              disabled={status === 'loading'}
              onClick={() => {
                setQuery(item);
                fetchMovies(item, 1);
              }}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      {status === 'idle' && (
        <p className="hint">Введите название фильма и нажмите «Найти».</p>
      )}

      {status === 'loading' && <p className="loading">Загрузка...</p>}

      {status === 'error' && (
        <div className="error">
          <p>Ошибка: {error}</p>
        </div>
      )}

      {status === 'success' && movies.length === 0 && (
        <p>Ничего не найдено по вашему запросу.</p>
      )}

      {status === 'success' && movies.length > 0 && (
        <>
          <div className="movie-list">
            {movies.map((movie) => (
              <MovieCard key={movie.imdbID} movie={movie} />
            ))}
          </div>

          <div className="pagination">
            <button
              disabled={page <= 1 || status === 'loading'}
              onClick={() => fetchMovies(query, page - 1)}
            >
              ← Назад
            </button>
            <span>
              Страница {page} из {totalPages}
            </span>
            <button
              disabled={page >= totalPages || status === 'loading'}
              onClick={() => fetchMovies(query, page + 1)}
            >
              Вперёд →
            </button>
          </div>
        </>
      )}
    </section>
  );
}

export default SearchPage;