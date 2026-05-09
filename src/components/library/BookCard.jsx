import '../../styles/library.css';

export function BookCard({ book, onClick }) {
  return (
    <div className="book-card" onClick={function () { onClick(book); }}>
      <div className="book-card-icon icon-book"></div>
      <h3>{book.title}</h3>
      {book.author && <p>{book.author}</p>}
    </div>
  );
}
