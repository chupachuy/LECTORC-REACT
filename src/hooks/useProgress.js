import { useState, useCallback, useEffect, useRef } from "react";
import { setItem } from "../services/storage-service";

export function useProgress(rendition, locations, bookId) {
  const [progress, setProgress] = useState(0);
  const [locationIndex, setLocationIndex] = useState(0);
  const [currentCfi, setCurrentCfi] = useState("");
  const [chapterTitle, setChapterTitle] = useState("");
  const [atStart, setAtStart] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  const progressRef = useRef({ progress: 0, index: 0 });
  const saveTimerRef = useRef(null);
  const positionKey = "position:" + (bookId || "default");
  const lastCfiRef = useRef("");

  useEffect(
    function () {
      if (!currentCfi) return;
      lastCfiRef.current = currentCfi;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(function () {
        setItem(positionKey, currentCfi);
        saveTimerRef.current = null;
      }, 1500);
      return function () {
        if (saveTimerRef.current) {
          clearTimeout(saveTimerRef.current);
          setItem(positionKey, lastCfiRef.current);
          saveTimerRef.current = null;
        }
      };
    },
    [currentCfi, positionKey],
  );

  useEffect(() => {
    if (!rendition) return;

    function handleRelocated(location) {
      if (!location || !location.start) return;

      var cfi = location.start.cfi;
      setCurrentCfi(cfi || "");

      if (location.start.href) {
        setChapterTitle(location.start.href || "");
      }

      setAtStart(!!location.atStart);
      setAtEnd(!!location.atEnd);

      if (!locations || typeof locations.length !== "function") return;

      var total = locations.length();
      if (!total) return;

      var pct = locations.percentageFromCfi(cfi) || 0;
      var pctVal = Math.round(pct * 100);
      var idx = locations.locationFromCfi(cfi);
      if (typeof idx === "number" && !isNaN(idx)) {
        idx = Math.min(Math.max(idx, 0), Math.max(total - 1, 0));
      } else {
        idx = Math.round((pctVal / 100) * Math.max(total - 1, 0));
      }

      setProgress(pctVal);
      setLocationIndex(idx);
      progressRef.current = { progress: pctVal, index: idx };
    }

    var current = null;
    try {
      current =
        typeof rendition.currentLocation === "function"
          ? rendition.currentLocation()
          : rendition.location;
    } catch (e) {
      return;
    }
    if (current) handleRelocated(current);

    rendition.on("relocated", handleRelocated);

    return () => {
      rendition.off("relocated", handleRelocated);
    };
  }, [rendition, locations]);

  const navigateToProgress = useCallback(
    (value) => {
      if (!locations || !rendition) return;
      var total = locations.length();
      if (!total) return;

      var idx = parseInt(value, 10);
      if (isNaN(idx)) return;
      var maxIdx = Math.max(total - 1, 0);
      idx = Math.min(Math.max(idx, 0), maxIdx);

      var targetCfi = locations.cfiFromLocation(idx);
      if (!targetCfi && maxIdx > 0) {
        targetCfi = locations.cfiFromPercentage(idx / maxIdx);
      }
      if (targetCfi) {
        rendition.display(targetCfi);
      }
    },
    [locations, rendition],
  );

  return {
    progress,
    locationIndex,
    totalLocations:
      locations && typeof locations.length === "function"
        ? locations.length()
        : 0,
    currentCfi,
    chapterTitle,
    atStart,
    atEnd,
    navigateToProgress,
  };
}
