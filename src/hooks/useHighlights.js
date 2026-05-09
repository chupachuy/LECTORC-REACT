import { useState, useCallback, useRef } from "react";
import { getItem, setItem } from "../services/storage-service";
import {
  applyHighlightVisual,
  refreshVisibleHighlightColors,
} from "../services/epub-service";

export function useHighlights(bookId) {
  var key = "highlights:" + (bookId || "default");
  var [highlights, setHighlights] = useState(function () {
    return getItem(key, []);
  });

  var renditionRef = useRef(null);

  var setRendition = useCallback(function (r) {
    renditionRef.current = r;
  }, []);

  var addHighlight = useCallback(
    function (cfi, text, color, rendition) {
      if (!cfi) return;

      var r = rendition || renditionRef.current;

      setHighlights(function (prev) {
        var next = prev.concat([
          {
            cfi: cfi,
            text: (text || "").substring(0, 200),
            color: color || "yellow",
            date: new Date().toISOString(),
          },
        ]);
        setItem(key, next);

        if (r) {
          applyHighlightVisual(r, cfi, color || "yellow");
        }

        return next;
      });
    },
    [key],
  );

  var removeHighlight = useCallback(
    function (index) {
      setHighlights(function (prev) {
        var toRemove = prev[index];
        var next = prev.filter(function (_, i) {
          return i !== index;
        });
        setItem(key, next);

        if (toRemove && toRemove.cfi && renditionRef.current) {
          try {
            renditionRef.current.annotations.remove(toRemove.cfi, "highlight");
          } catch (e) {
            console.error("Error removing highlight visual:", e);
          }
        }

        return next;
      });
    },
    [key],
  );

  var refreshColors = useCallback(
    function (rendition) {
      if (!rendition) return;
      refreshVisibleHighlightColors(rendition, highlights);
    },
    [highlights],
  );

  return {
    highlights,
    addHighlight,
    removeHighlight,
    refreshColors,
    setRendition,
  };
}
