export async function fetchBooks() {
  const res = await fetch('/data/books.json');
  if (!res.ok) throw new Error('Failed to load books catalog');
  return res.json();
}

export async function getBookById(id) {
  const books = await fetchBooks();
  return books.find(b => b.id === id) || null;
}
