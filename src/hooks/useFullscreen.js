import { useState, useCallback, useEffect } from 'react';

export function useFullscreen() {
  var [isFullscreen, setIsFullscreen] = useState(false);

  var toggle = useCallback(function () {
    if (typeof window.screenfull !== 'undefined') {
      if (window.screenfull.isFullscreen) {
        window.screenfull.exit();
      } else {
        window.screenfull.request();
      }
    }
  }, []);

  useEffect(function () {
    if (typeof window.screenfull === 'undefined') return;

    function handleChange() {
      setIsFullscreen(!!window.screenfull.isFullscreen);
    }

    document.addEventListener(window.screenfull.raw.fullscreenchange, handleChange);
    return function () {
      document.removeEventListener(window.screenfull.raw.fullscreenchange, handleChange);
    };
  }, []);

  return { isFullscreen, toggle };
}
