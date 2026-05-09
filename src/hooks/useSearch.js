import { useState, useCallback, useRef } from 'react';
import {
  searchSectionAccentInsensitive,
  buildTocTitleMap,
  getSectionLabel,
} from '../services/epub-service';

export function useSearch(book, spine, rendition, toc) {
  var [results, setResults] = useState([]);
  var [isSearching, setIsSearching] = useState(false);
  var tokenRef = useRef(0);

  var search = useCallback(function (query) {
    var normalizedQuery = (query || '').trim();
    if (!normalizedQuery) {
      setResults([]);
      return;
    }

    if (!book || !spine) {
      setResults([]);
      return;
    }

    var token = ++tokenRef.current;
    setIsSearching(true);

    var spineItems = (spine.spineItems || spine.items || []);
    if (!spineItems.length) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    var tocTitleMap = buildTocTitleMap(toc);
    var bookLoad = typeof book.load === 'function' ? book.load.bind(book) : null;

    var tasks = spineItems.map(function (section, index) {
      if (!section || typeof section.find !== 'function') {
        return Promise.resolve([]);
      }

      var loadPromise = typeof section.load === 'function' && bookLoad
        ? section.load(bookLoad)
        : Promise.resolve();

      return loadPromise
        .then(function () {
          var found = section.find(normalizedQuery) || [];
          if (!found.length) {
            found = searchSectionAccentInsensitive(section, normalizedQuery);
          }
          return found.map(function (match) {
            var labelInfo = getSectionLabel(section, index, tocTitleMap);
            return {
              cfi: match.cfi,
              excerpt: match.excerpt,
              label: labelInfo.label,
              needsFallback: labelInfo.needsFallback,
            };
          });
        })
        .catch(function () {
          return [];
        })
        .then(function (matches) {
          if (typeof section.unload === 'function') {
            section.unload();
          }
          return matches;
        });
    });

    Promise.all(tasks).then(function (chunks) {
      if (token !== tokenRef.current) return;

      var allResults = [];
      chunks.forEach(function (list) {
        if (list && list.length) {
          allResults = allResults.concat(list);
        }
      });

      setResults(allResults);
      setIsSearching(false);
    }).catch(function (err) {
      if (token !== tokenRef.current) return;
      console.error('Search failed:', err);
      setResults([]);
      setIsSearching(false);
    });
  }, [book, spine, rendition, toc]);

  var clearResults = useCallback(function () {
    setResults([]);
  }, []);

  return { results, isSearching, search, clearResults };
}
