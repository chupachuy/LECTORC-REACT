import { useState, useCallback } from 'react';
import { getItem, setItem } from '../services/storage-service';

export function useBookmarks(bookId) {
  const key = 'bookmarks:' + (bookId || 'default');
  const [bookmarks, setBookmarks] = useState(() => getItem(key, []));

  const addBookmark = useCallback((cfi) => {
    if (!cfi) return;
    setBookmarks((prev) => {
      if (prev.indexOf(cfi) > -1) return prev;
      var next = [cfi, ...prev];
      setItem(key, next);
      return next;
    });
  }, [key]);

  const removeBookmark = useCallback((cfi) => {
    setBookmarks((prev) => {
      var next = prev.filter(function (b) { return b !== cfi; });
      setItem(key, next);
      return next;
    });
  }, [key]);

  const isBookmarked = useCallback((cfi) => {
    return bookmarks.indexOf(cfi) > -1;
  }, [bookmarks]);

  return { bookmarks, addBookmark, removeBookmark, isBookmarked };
}
