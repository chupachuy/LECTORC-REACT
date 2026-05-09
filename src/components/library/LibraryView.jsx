import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchBooks } from '../../services/library-service';
import { BookCard } from './BookCard';
import '../../styles/library.css';

export function LibraryView() {
  var [books, setBooks] = useState([]);
  var [error, setError] = useState(null);
  var navigate = useNavigate();

  useEffect(function () {
    fetchBooks()
      .then(function (data) { setBooks(data); })
      .catch(function (err) {
        setError('No se pudo cargar la biblioteca.');
        console.error(err);
      });
  }, []);

  return (
    <div className="library">
      <h1>LectorCC</h1>
      {error && <p style={{ color: '#f88' }}>{error}</p>}
      {!books.length && !error && <p>Cargando biblioteca...</p>}
      <div className="library-grid">
        {books.map(function (book) {
          return (
            <BookCard
              key={book.id}
              book={book}
              onClick={function (b) { navigate('/reader/' + b.id); }}
            />
          );
        })}
      </div>
    </div>
  );
}
