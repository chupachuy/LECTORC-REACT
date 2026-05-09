import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getBookById } from "../../services/library-service";
import { useBook } from "../../hooks/useBook";
import { useProgress } from "../../hooks/useProgress";
import { useHighlights } from "../../hooks/useHighlights";
import { useBookmarks } from "../../hooks/useBookmarks";
import { useSearch } from "../../hooks/useSearch";
import { useSettings } from "../../context/SettingsContext";
import {
  buildCfiFromRange,
  getCurrentSectionCfiBase,
  normalizeCfi,
  styleHighlightElement,
  applyCustomColor,
  refreshVisibleHighlightColors,
  restoreAllHighlights,
} from "../../services/epub-service";

import { ReaderView } from "../reader/ReaderView";
import { TopBar } from "../reader/TopBar";
import { ProgressBar, PrevButton, NextButton } from "../reader/ProgressBar";
import { Spinner } from "../ui/Spinner";
import {
  Sidebar,
  SidebarTabs,
  TocPanel,
  SearchPanel,
  BookmarksPanel,
  HighlightsPanel,
} from "../sidebar/Sidebar";
import { SettingsModal } from "../settings/SettingsModal";
import { ColorPicker } from "../highlights/ColorPicker";

var SIDEBAR_TABS = [
  { key: "Search", label: "Search", icon: "icon-search" },
  { key: "Toc", label: "TOC", icon: "icon-list-1" },
  { key: "Bookmarks", label: "Bookmarks", icon: "icon-bookmark" },
  { key: "Highlights", label: "Highlights", icon: "icon-edit" },
];

export function ReaderLayout() {
  var { bookId } = useParams();
  var navigate = useNavigate();
  var { theme } = useSettings();

  var [bookData, setBookData] = useState(null);

  var {
    book,
    rendition,
    metadata,
    toc,
    spine,
    locations,
    isLoading,
    error,
    loadBook,
  } = useBook(bookId);

  var {
    progress,
    locationIndex,
    totalLocations,
    currentCfi,
    chapterTitle,
    atStart,
    atEnd,
    navigateToProgress,
  } = useProgress(rendition, locations, bookId);

  var {
    highlights,
    addHighlight,
    removeHighlight,
    refreshColors,
    setRendition,
  } = useHighlights(bookId);
  var { bookmarks, addBookmark, removeBookmark, isBookmarked } =
    useBookmarks(bookId);
  var {
    results: searchResults,
    isSearching,
    search,
    clearResults,
  } = useSearch(book, spine, rendition, toc);

  var [sidebarOpen, setSidebarOpen] = useState(false);
  var [activeTab, setActiveTab] = useState("Toc");
  var [settingsOpen, setSettingsOpen] = useState(false);

  var [pickerVisible, setPickerVisible] = useState(false);
  var [pickerX, setPickerX] = useState(0);
  var [pickerY, setPickerY] = useState(0);
  var [pendingCfi, setPendingCfi] = useState("");
  var [pendingText, setPendingText] = useState("");
  var [pendingRange, setPendingRange] = useState(null);
  var [pendingIframe, setPendingIframe] = useState(null);

  var highlightsRef = useRef(highlights);
  highlightsRef.current = highlights;

  var relocatedTimeoutRef = useRef(null);

  var highlightsRestoredRef = useRef(false);

  useEffect(
    function () {
      setRendition(rendition);
    },
    [rendition, setRendition],
  );

  useEffect(
    function () {
      getBookById(bookId).then(function (data) {
        if (!data) {
          navigate("/");
          return;
        }
        setBookData(data);
        loadBook(data.filePath);
      });
    },
    [bookId, loadBook, navigate],
  );

  useEffect(
    function () {
      highlightsRestoredRef.current = false;
    },
    [bookId],
  );

  useEffect(
    function () {
      if (!rendition || !locations || !highlights.length || isLoading) return;
      if (highlightsRestoredRef.current) return;

      var restored = false;
      function tryRestore() {
        if (restored) return;
        try {
          restoreAllHighlights(rendition, highlights);
          restored = true;
          highlightsRestoredRef.current = true;
        } catch (e) {
          setTimeout(tryRestore, 500);
        }
      }

      var handleFirstRelocated = function () {
        tryRestore();
        rendition.off("relocated", handleFirstRelocated);
      };

      rendition.on("relocated", handleFirstRelocated);

      return function () {
        rendition.off("relocated", handleFirstRelocated);
      };
    },
    [rendition, locations, highlights, isLoading],
  );

  useEffect(
    function () {
      document.body.classList.remove(
        "theme-light",
        "theme-sepia",
        "theme-dark",
      );
      document.body.classList.add("theme-" + theme);
    },
    [theme],
  );

  // keyboard shortcuts
  useEffect(
    function () {
      function handleKeyDown(e) {
        if (!rendition) return;
        var MOD = e.ctrlKey || e.metaKey;
        var PLUS = 187;
        var MINUS = 189;
        var ZERO = 48;

        if (MOD && e.keyCode === PLUS) {
          e.preventDefault();
          rendition.themes.fontSize(rendition.themes.fontSize() + 2 + "%");
        }
        if (MOD && e.keyCode === MINUS) {
          e.preventDefault();
          rendition.themes.fontSize(rendition.themes.fontSize() - 2 + "%");
        }
        if (MOD && e.keyCode === ZERO) {
          e.preventDefault();
          rendition.themes.fontSize("100%");
        }
        if (e.keyCode === 37) {
          var direction =
            book &&
            book.package &&
            book.package.metadata &&
            book.package.metadata.direction === "rtl"
              ? "next"
              : "prev";
          e.preventDefault();
          if (direction === "prev") rendition.prev();
          else rendition.next();
        }
        if (e.keyCode === 39) {
          var dir =
            book &&
            book.package &&
            book.package.metadata &&
            book.package.metadata.direction === "rtl"
              ? "prev"
              : "next";
          e.preventDefault();
          if (dir === "prev") rendition.prev();
          else rendition.next();
        }
      }

      document.addEventListener("keydown", handleKeyDown);
      var iframeEl = document.querySelector("#viewer iframe");
      if (iframeEl && iframeEl.contentDocument) {
        iframeEl.contentDocument.addEventListener("keydown", handleKeyDown);
      }

      return function () {
        document.removeEventListener("keydown", handleKeyDown);
      };
    },
    [rendition, book],
  );

  // highlights: selection listener on iframe
  useEffect(
    function () {
      if (!rendition) return;

      function handleSelected(cfiRange) {
        // epub.js 'selected' event fires; we need to handle our own mouseup for custom picker
      }

      rendition.on("selected", handleSelected);

      var interval = setInterval(function () {
        var iframe = document.querySelector("#viewer iframe");
        if (!iframe || !iframe.contentWindow) return;
        var win = iframe.contentWindow;
        if (win.__lectorHighlightBound) return;
        win.__lectorHighlightBound = true;

        iframe.contentDocument.addEventListener("mouseup", function () {
          setTimeout(function () {
            var sel = win.getSelection ? win.getSelection() : null;
            if (!sel || sel.rangeCount === 0) {
              setPickerVisible(false);
              return;
            }
            var text = String(sel.toString() || "").trim();
            if (!text) {
              setPickerVisible(false);
              return;
            }
            var range = sel.getRangeAt(0);
            var rect = range.getBoundingClientRect();
            var frameRect = iframe.getBoundingClientRect();

            var top = Math.max(10, frameRect.top + rect.bottom + 10);
            var left = Math.max(10, frameRect.left + rect.left);

            var cfi = buildCfiFromRange(rendition, win, range);
            var cfiBase = getCurrentSectionCfiBase(book, rendition);
            cfi = normalizeCfi(cfi, cfiBase);

            setPendingCfi(cfi);
            setPendingText(text);
            setPendingRange(range);
            setPendingIframe(win);
            setPickerX(left);
            setPickerY(top);
            setPickerVisible(true);
          }, 10);
        });
      }, 200);

      return function () {
        rendition.off("selected", handleSelected);
        clearInterval(interval);
      };
    },
    [rendition, book],
  );

  // reapply highlights on relocated
  var handleRelocated = useCallback(
    function () {
      if (!rendition) return;
      if (relocatedTimeoutRef.current) {
        clearTimeout(relocatedTimeoutRef.current);
      }
      relocatedTimeoutRef.current = setTimeout(function () {
        refreshVisibleHighlightColors(rendition, highlightsRef.current);
        relocatedTimeoutRef.current = null;
      }, 300);
    },
    [rendition],
  );

  // resize listener for highlights
  useEffect(
    function () {
      var timeout;
      function handleResize() {
        clearTimeout(timeout);
        timeout = setTimeout(function () {
          if (rendition) {
            refreshVisibleHighlightColors(rendition, highlightsRef.current);
          }
        }, 600);
      }
      window.addEventListener("resize", handleResize);
      return function () {
        window.removeEventListener("resize", handleResize);
        clearTimeout(timeout);
      };
    },
    [rendition],
  );

  var handleSelectColor = useCallback(
    function (color) {
      setPickerVisible(false);
      addHighlight(pendingCfi, pendingText, color, rendition);

      // clear selection
      if (pendingIframe && pendingIframe.getSelection) {
        try {
          var sel = pendingIframe.getSelection();
          if (sel && sel.removeAllRanges) sel.removeAllRanges();
        } catch (e) {
          /* ignore */
        }
      }
    },
    [pendingCfi, pendingText, pendingIframe, addHighlight, rendition],
  );

  var handleToggleSidebar = useCallback(function () {
    setSidebarOpen(function (o) {
      return !o;
    });
  }, []);

  var handleTabChange = useCallback(function (tab) {
    setActiveTab(tab);
    if (tab === "Search") setSidebarOpen(true);
  }, []);

  var handleSearchTrigger = useCallback(function () {
    setActiveTab("Search");
    setSidebarOpen(true);
  }, []);

  var handleBookmarkClick = useCallback(
    function () {
      if (!currentCfi) return;
      if (isBookmarked(currentCfi)) {
        removeBookmark(currentCfi);
      } else {
        addBookmark(currentCfi);
      }
    },
    [currentCfi, isBookmarked, addBookmark, removeBookmark],
  );

  var handleTocNavigate = useCallback(
    function (href) {
      if (rendition && href) {
        rendition.display(href);
      }
    },
    [rendition],
  );

  var handleSearchResultClick = useCallback(
    function (cfi) {
      if (rendition && cfi) {
        rendition.display(cfi);
      }
    },
    [rendition],
  );

  if (error) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          color: "#fff",
        }}
      >
        <p style={{ color: "#f88" }}>{error}</p>
      </div>
    );
  }

  return (
    <div className="app">
      <div className={"sidebar" + (sidebarOpen ? " open" : "")}>
        <div className="sidebar-header">
          <button
            className="sidebar-close icon-cancel-circled"
            onClick={function () {
              setSidebarOpen(false);
            }}
            title="Cerrar"
          ></button>
        </div>
        <SidebarTabs
          tabs={SIDEBAR_TABS}
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
        {activeTab === "Toc" && (
          <TocPanel toc={toc} onNavigate={handleTocNavigate} />
        )}
        {activeTab === "Search" && (
          <SearchPanel
            results={searchResults}
            isSearching={isSearching}
            query=""
            onSearch={search}
            onNavigate={handleSearchResultClick}
          />
        )}
        {activeTab === "Bookmarks" && (
          <BookmarksPanel
            bookmarks={bookmarks}
            onNavigate={handleSearchResultClick}
            onRemove={removeBookmark}
          />
        )}
        {activeTab === "Highlights" && (
          <HighlightsPanel
            highlights={highlights}
            onNavigate={handleSearchResultClick}
            onRemove={removeHighlight}
          />
        )}
      </div>
      <div className={"app-content" + (sidebarOpen ? " has-sidebar" : "")}>
        <TopBar
          bookTitle={metadata ? metadata.title : bookData ? bookData.title : ""}
          chapterTitle={chapterTitle}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={handleToggleSidebar}
          isBookmarked={isBookmarked(currentCfi)}
          onBookmark={handleBookmarkClick}
          onOpenSettings={function () {
            setSettingsOpen(true);
          }}
          onSearchTrigger={handleSearchTrigger}
        />
        <div className="viewer-area">
          <div className="divider" id="divider"></div>
          <PrevButton
            disabled={atStart}
            onClick={function () {
              if (rendition) rendition.prev();
            }}
          />
          <ReaderView
            rendition={rendition}
            onRelocated={handleRelocated}
            onSelected={function () {}}
          />
          <NextButton
            disabled={atEnd}
            onClick={function () {
              if (rendition) rendition.next();
            }}
          />
        </div>
        {isLoading && <Spinner />}
        <ProgressBar
          progress={progress}
          locationIndex={locationIndex}
          totalLocations={totalLocations}
          onNavigate={navigateToProgress}
        />
      </div>

      <ColorPicker
        x={pickerX}
        y={pickerY}
        visible={pickerVisible}
        onSelectColor={handleSelectColor}
        onClose={function () {
          setPickerVisible(false);
        }}
      />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={function () {
          setSettingsOpen(false);
        }}
      />
    </div>
  );
}
