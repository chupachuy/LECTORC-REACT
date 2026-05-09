import { useCallback } from 'react';
import { useFullscreen } from '../../hooks/useFullscreen';

export function TopBar({
  bookTitle,
  chapterTitle,
  onToggleSidebar,
  sidebarOpen,
  isBookmarked,
  onBookmark,
  onOpenSettings,
  onSearchTrigger,
}) {
  var { isFullscreen, toggle: toggleFullscreen } = useFullscreen();

  var handleBookmark = useCallback(function () {
    if (onBookmark) onBookmark();
  }, [onBookmark]);

  return (
    <div className="titlebar" id="titlebar">
      <div className="opener">
        <button
          className={'icon-menu' + (sidebarOpen ? ' icon-right' : '')}
          onClick={onToggleSidebar}
          title="Menú"
        />
      </div>
      <div className="metainfo">
        <span id="book-title">{bookTitle || 'Sin título'}</span>
        {chapterTitle && (
          <>
            <span>&nbsp;&nbsp;–&nbsp;&nbsp;</span>
            <span id="chapter-title">{chapterTitle}</span>
          </>
        )}
      </div>
      <div className="title-controls">
        <button className="icon-search" title="Buscar" onClick={onSearchTrigger} />
        <button
          className={'icon-bookmark-empty' + (isBookmarked ? ' active' : '')}
          title="Bookmark"
          onClick={handleBookmark}
        />
        <button className="icon-cog" title="Ajustes" onClick={onOpenSettings} />
        <button className="icon-resize-full" title="Fullscreen" onClick={toggleFullscreen} />
      </div>
    </div>
  );
}
