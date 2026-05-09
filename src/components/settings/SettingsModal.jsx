import { useSettings } from '../../context/SettingsContext';
import { Modal } from '../ui/Modal';

export function SettingsModal({ isOpen, onClose }) {
  var { theme, setTheme, fontSize, setFontSize, fontFamily, setFontFamily } = useSettings();

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Ajustes de Lectura">
      <div className="reading-settings-body">
        <div className="setting-group">
          <label>Tamaño de fuente</label>
          <div className="font-size-controls">
            <button onClick={function () { if (fontSize > 50) setFontSize(fontSize - 10); }}>A-</button>
            <span>{fontSize}%</span>
            <button onClick={function () { if (fontSize < 200) setFontSize(fontSize + 10); }}>A+</button>
          </div>
        </div>
        <div className="setting-group">
          <label>Tipo de fuente</label>
          <select
            value={fontFamily}
            onChange={function (e) { setFontFamily(e.target.value); }}
          >
            <option value="Georgia, serif">Georgia</option>
            <option value="Arial, sans-serif">Arial</option>
            <option value="Times New Roman, serif">Times New Roman</option>
            <option value="Verdana, sans-serif">Verdana</option>
            <option value="Helvetica, sans-serif">Helvetica</option>
          </select>
        </div>
        <div className="setting-group">
          <label>Tema</label>
          <div className="theme-options">
            <button
              className={'theme-btn theme-light' + (theme === 'light' ? ' active' : '')}
              onClick={function () { setTheme('light'); }}
            >Claro</button>
            <button
              className={'theme-btn theme-sepia' + (theme === 'sepia' ? ' active' : '')}
              onClick={function () { setTheme('sepia'); }}
            >Sepia</button>
            <button
              className={'theme-btn theme-dark' + (theme === 'dark' ? ' active' : '')}
              onClick={function () { setTheme('dark'); }}
            >Oscuro</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
