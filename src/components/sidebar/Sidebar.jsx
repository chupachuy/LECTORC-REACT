import { useState, useCallback } from 'react';
import '../../styles/sidebar.css';

export function Sidebar({ children }) {
  return <div className="sidebar" id="sidebar">{children}</div>;
}

export function SidebarTabs({ tabs, activeTab, onTabChange }) {
  return (
    <div className="sidebar-panels">
      {tabs.map(function (tab) {
        return (
          <button
            key={tab.key}
            className={'sidebar-tab' + (activeTab === tab.key ? ' active' : '')}
            onClick={function () { onTabChange(tab.key); }}
          >
            <span className={tab.icon}></span> {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export function TocPanel({ toc, onNavigate }) {
  function renderTocItems(items, level) {
    level = level || 0;
    if (!items || !items.length) return null;
    return (
      <ul>
        {items.map(function (item) {
          var hasSub = item.subitems && item.subitems.length > 0;
          return (
            <TocItem
              key={item.id || item.href}
              item={item}
              hasSub={hasSub}
              level={level}
              onNavigate={onNavigate}
            >
              {hasSub ? renderTocItems(item.subitems, level + 1) : null}
            </TocItem>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="sidebar-view" id="tocView">
      {renderTocItems(toc)}
    </div>
  );
}

function TocItem({ item, hasSub, children, onNavigate }) {
  var [open, setOpen] = useState(false);

  var handleToggle = useCallback(function (e) {
    e.preventDefault();
    e.stopPropagation();
    setOpen(function (o) { return !o; });
  }, []);

  var handleClick = useCallback(function (e) {
    e.preventDefault();
    onNavigate(item.href);
  }, [item.href, onNavigate]);

  return (
    <li className={'toc-item' + (open ? ' open' : '')}>
      {hasSub && <span className={'toc-toggle' + (open ? ' open' : '')} onClick={handleToggle}></span>}
      <a className="toc-link" href={item.href} onClick={handleClick}>
        {item.label}
      </a>
      {children}
    </li>
  );
}

export function SearchPanel({ results, isSearching, query, onSearch, onNavigate }) {
  var handleKeyDown = useCallback(function (e) {
    if (e.key === 'Enter') onSearch(e.target.value);
  }, [onSearch]);

  var handleButtonClick = useCallback(function () {
    var input = document.getElementById('searchBox');
    onSearch(input ? input.value : '');
  }, [onSearch]);

  return (
    <div className="sidebar-view" id="searchView">
      <div className="search-tools">
        <input
          id="searchBox"
          placeholder="Buscar en el libro"
          type="search"
          onKeyDown={handleKeyDown}
        />
        <button onClick={handleButtonClick}>Buscar</button>
      </div>
      <ul className="search-results">
        {isSearching && <li><p>Buscando...</p></li>}
        {!isSearching && results.length === 0 && query && (
          <li><p>No se encontraron resultados para "{query}".</p></li>
        )}
        {results.map(function (r, i) {
          return (
            <li
              key={r.cfi + i}
              style={{ cursor: 'pointer' }}
              onClick={function () { if (onNavigate) onNavigate(r.cfi); }}
            >
              <a href="#" data-cfi={r.cfi} onClick={function (e) { e.preventDefault(); }}>
                <span className="search-result-title">{r.label}</span>
                <p>{r.excerpt}</p>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function BookmarksPanel({ bookmarks, onNavigate, onRemove }) {
  return (
    <div className="sidebar-view" id="bookmarksView">
      {!bookmarks.length && <div className="empty-state">Sin marcadores</div>}
      <ul>
        {bookmarks.map(function (cfi, i) {
          return (
            <li key={cfi}>
              <span onClick={function () { onNavigate(cfi); }}>
                Marcador #{bookmarks.length - i}
              </span>
              <button className="delete-btn" onClick={function (e) { e.stopPropagation(); onRemove(cfi); }}>
                X
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function HighlightsPanel({ highlights, onNavigate, onRemove }) {
  return (
    <div className="sidebar-view" id="highlightsView">
      {!highlights.length && <div className="empty-state">Sin subrayados</div>}
      <ul>
        {highlights.map(function (hl, i) {
          return (
            <li
              key={hl.cfi + i}
              className={'highlight-item highlight-color-' + hl.color}
              onClick={function () { onNavigate(hl.cfi); }}
            >
              <div className="highlight-text">{hl.text}</div>
              <button
                className="delete-btn"
                onClick={function (e) { e.stopPropagation(); onRemove(i); }}
              >Eliminar</button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
