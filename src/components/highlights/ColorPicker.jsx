import { useCallback } from 'react';
import '../../styles/colorpicker.css';

var COLORS = ['blue', 'pink', 'yellow', 'green'];
var COLOR_LABELS = { blue: 'Aqua', pink: 'Pink', yellow: 'Yellow', green: 'Green' };

export function ColorPicker({ x, y, visible, onSelectColor, onClose }) {
  if (!visible) return null;

  var handleSelect = useCallback(function (color) {
    if (onSelectColor) onSelectColor(color);
  }, [onSelectColor]);

  return (
    <div className="color-picker" style={{ top: y, left: x }}>
      <p className="color-picker-title">Selecciona color:</p>
      <div className="color-options">
        {COLORS.map(function (color) {
          return (
            <button
              key={color}
              className="color-option"
              onClick={function () { handleSelect(color); }}
            >
              <span className={'color-swatch swatch-' + color}></span>
              <span>{COLOR_LABELS[color]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
