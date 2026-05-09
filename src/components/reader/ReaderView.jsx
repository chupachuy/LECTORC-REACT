import { useRef, useEffect, useCallback } from 'react';
import { useSettings } from '../../context/SettingsContext';

export function ReaderView({ rendition, onRelocated, onSelected }) {
  var viewerRef = useRef(null);
  var { theme, fontSize, fontFamily } = useSettings();

  useEffect(function () {
    if (!rendition) return;

    if (onRelocated) {
      rendition.on('relocated', onRelocated);
    }

    if (onSelected) {
      rendition.on('selected', onSelected);
    }

    return function () {
      if (onRelocated) rendition.off('relocated', onRelocated);
      if (onSelected) rendition.off('selected', onSelected);
    };
  }, [rendition, onRelocated, onSelected]);

  useEffect(function () {
    if (!rendition) return;

    rendition.themes.register('light', {
      'html,body': { background: '#ffffff', color: '#1f2937' },
      'body,p,div,span,li,blockquote,td,th,h1,h2,h3,h4,h5,h6': { color: '#1f2937' },
      'a': { color: '#1d4ed8' },
    });

    rendition.themes.register('sepia', {
      'html,body': { background: '#f4ecd8', color: '#4f3e2f' },
      'body,p,div,span,li,blockquote,td,th,h1,h2,h3,h4,h5,h6': { color: '#4f3e2f' },
      'a': { color: '#6b4f2a' },
    });

    rendition.themes.register('dark', {
      'html,body': { background: '#121212', color: '#e6e6e6' },
      'body,p,div,span,li,blockquote,td,th,h1,h2,h3,h4,h5,h6': { color: '#e6e6e6' },
      'a': { color: '#8ab4ff' },
    });

    rendition.themes.select(theme);
  }, [rendition, theme]);

  useEffect(function () {
    if (!rendition) return;
    rendition.themes.fontSize(fontSize + '%');
  }, [rendition, fontSize]);

  useEffect(function () {
    if (!rendition) return;
    rendition.themes.override('font-family', fontFamily);
  }, [rendition, fontFamily]);

  return (
    <div className="viewer" id="viewer" ref={viewerRef}></div>
  );
}
