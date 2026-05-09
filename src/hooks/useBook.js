import { useState, useRef, useCallback, useEffect } from "react";
import { getItem } from "../services/storage-service";

export function useBook(bookId) {
  const [book, setBook] = useState(null);
  const [rendition, setRendition] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [toc, setToc] = useState([]);
  const [spine, setSpine] = useState(null);
  const [locations, setLocations] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const bookRef = useRef(null);
  const renditionRef = useRef(null);

  const loadBook = useCallback(
    (filePath) => {
      setIsLoading(true);
      setError(null);

      if (renditionRef.current) {
        try {
          renditionRef.current.destroy();
        } catch (e) {
          /* ignore */
        }
      }

      if (typeof window.ePub === "undefined") {
        setError("ePub library not loaded");
        setIsLoading(false);
        return;
      }

      var viewerEl = document.getElementById("viewer");
      if (!viewerEl) {
        setError("Reader container not found. Please try again.");
        setIsLoading(false);
        return;
      }

      var newBook, newRendition;
      try {
        newBook = window.ePub(filePath);
      } catch (e) {
        setError("Failed to open book: " + (e && e.message ? e.message : e));
        setIsLoading(false);
        return;
      }
      bookRef.current = newBook;

      try {
        newRendition = newBook.renderTo(viewerEl, {
          ignoreClass: "annotator-hl",
          width: "100%",
          height: "100%",
        });
      } catch (e) {
        setError("Failed to render book: " + (e && e.message ? e.message : e));
        setIsLoading(false);
        return;
      }
      renditionRef.current = newRendition;

      setBook(newBook);
      setRendition(newRendition);

      newBook.loaded.metadata
        .then(function (meta) {
          setMetadata(meta);
        })
        .catch(function () {
          setMetadata(null);
        });

      newBook.loaded.navigation
        .then(function (nav) {
          setToc(nav && nav.toc ? nav.toc : []);
        })
        .catch(function () {
          setToc([]);
        });

      newBook.loaded.spine
        .then(function (sp) {
          setSpine(sp);
        })
        .catch(function () {
          setSpine(null);
        });

      newBook.ready
        .then(function () {
          return newBook.locations.generate(1000);
        })
        .then(function () {
          setLocations(newBook.locations);
          setIsLoading(false);

          var savedCfi = getItem("position:" + (bookId || "default"));
          try {
            newRendition.display(savedCfi || undefined);
          } catch (e) {
            /* ignore */
          }
        })
        .catch(function (err) {
          setError(
            "Error loading book: " + (err && err.message ? err.message : err),
          );
          setIsLoading(false);
        });

      return { book: newBook, rendition: newRendition };
    },
    [bookId],
  );

  const unloadBook = useCallback(() => {
    if (renditionRef.current) {
      try {
        renditionRef.current.destroy();
      } catch (e) {
        /* ignore */
      }
    }
    bookRef.current = null;
    renditionRef.current = null;
    setBook(null);
    setRendition(null);
    setMetadata(null);
    setToc([]);
    setSpine(null);
    setLocations(null);
    setError(null);
  }, []);

  useEffect(() => {
    return () => {
      if (renditionRef.current) {
        try {
          renditionRef.current.destroy();
        } catch (e) {
          /* ignore */
        }
      }
    };
  }, []);

  return {
    book,
    rendition,
    metadata,
    toc,
    spine,
    locations,
    isLoading,
    error,
    loadBook,
    unloadBook,
  };
}
