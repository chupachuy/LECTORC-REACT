import { useCallback } from 'react';

export function ProgressBar({ progress, locationIndex, totalLocations, onNavigate }) {
  var handleChange = useCallback(function (e) {
    if (onNavigate) onNavigate(parseInt(e.target.value, 10));
  }, [onNavigate]);

  return (
    <div id="progress-bar-container" style={{
      display: 'flex',
      alignItems: 'center',
      padding: '4px 12px',
      background: '#f0f0f0',
      borderTop: '1px solid #ddd',
      height: 'var(--progress-height)',
      gap: '8px',
    }}>
      <span id="progress-percent" style={{ fontSize: '12px', minWidth: '36px', color: '#666' }}>
        {progress}%
      </span>
      <input
        type="range"
        id="progress-slider"
        min="0"
        max={Math.max(totalLocations - 1, 0)}
        value={locationIndex}
        onChange={handleChange}
        style={{ flex: 1, height: '6px' }}
      />
    </div>
  );
}

export function PrevButton({ disabled, onClick }) {
  return (
    <div
      className={'arrow prev' + (disabled ? ' disabled' : '')}
      onClick={disabled ? null : onClick}
    >
      ‹
    </div>
  );
}

export function NextButton({ disabled, onClick }) {
  return (
    <div
      className={'arrow next' + (disabled ? ' disabled' : '')}
      onClick={disabled ? null : onClick}
    >
      ›
    </div>
  );
}
