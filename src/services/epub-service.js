export function normalizeCfi(cfi, cfiBase) {
  if (!cfi || typeof cfi !== "string") return "";
  if (cfi.indexOf("epubcfi(") === 0) return cfi;
  if (!cfiBase) return cfi;
  return "epubcfi(" + cfiBase + cfi + ")";
}

export function foldText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function foldTextWithMap(value) {
  var source = String(value || "");
  var folded = "";
  var map = [];

  for (var i = 0; i < source.length; i++) {
    var chunk = source
      .charAt(i)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
    if (!chunk) continue;
    folded += chunk;
    for (var j = 0; j < chunk.length; j++) {
      map.push(i);
    }
  }

  return { folded, map, source };
}

export function searchSectionAccentInsensitive(section, query) {
  if (
    !section ||
    !section.document ||
    typeof section.cfiFromRange !== "function"
  ) {
    return [];
  }

  var foldedQuery = foldText(query);
  if (!foldedQuery) return [];

  var results = [];
  var doc = section.document;
  var body = doc.body || doc.documentElement;
  if (!body) return [];

  var walker = doc.createTreeWalker(body, NodeFilter.SHOW_TEXT, null, false);
  var node;
  var maxResults = 60;

  while ((node = walker.nextNode()) && results.length < maxResults) {
    var rawText = node.textContent || "";
    if (!rawText.trim()) continue;

    var foldedNode = foldTextWithMap(rawText);
    if (!foldedNode.folded) continue;

    var fromIndex = 0;
    while (results.length < maxResults) {
      var matchIndex = foldedNode.folded.indexOf(foldedQuery, fromIndex);
      if (matchIndex === -1) break;

      var endFoldedIndex = matchIndex + foldedQuery.length - 1;
      var startOffset = foldedNode.map[matchIndex];
      var endOffset = foldedNode.map[endFoldedIndex] + 1;

      if (
        typeof startOffset !== "number" ||
        typeof endOffset !== "number" ||
        endOffset <= startOffset
      ) {
        fromIndex = matchIndex + 1;
        continue;
      }

      try {
        var range = doc.createRange();
        range.setStart(node, startOffset);
        range.setEnd(node, endOffset);

        var cfi = section.cfiFromRange(range);
        if (cfi) {
          var excerptStart = Math.max(0, startOffset - 60);
          var excerptEnd = Math.min(rawText.length, endOffset + 60);
          var excerpt = rawText.substring(excerptStart, excerptEnd).trim();
          if (excerptStart > 0) excerpt = "..." + excerpt;
          if (excerptEnd < rawText.length) excerpt += "...";

          results.push({ cfi, excerpt });
        }
      } catch (e) {
        // ignore range failures
      }

      fromIndex = matchIndex + foldedQuery.length;
    }
  }

  return results;
}

export function normalizeHref(href) {
  if (!href) return "";

  var normalized = String(href)
    .replace(/^\.*\//, "")
    .split("#")[0]
    .trim();

  try {
    normalized = decodeURIComponent(normalized);
  } catch (e) {
    // keep original
  }

  return normalized.toLowerCase();
}

export function buildTocTitleMap(toc) {
  var map = {};

  function walk(items) {
    if (!items || !items.length) return;
    items.forEach(function (item) {
      if (!item) return;
      var hrefKey = normalizeHref(item.href || item.url || item.path);
      var title = item.label || item.title || item.text || "";
      if (hrefKey && title && !map[hrefKey]) {
        map[hrefKey] = String(title).trim();
      }
      walk(item.subitems || item.items || item.children || []);
    });
  }

  walk(toc || []);
  return map;
}

export function getSectionLabel(section, index, tocTitleMap) {
  var hrefCandidates = [
    section && section.href,
    section && section.url,
    section && section.canonical,
  ];

  var label = "";
  hrefCandidates.forEach(function (candidate) {
    if (label) return;
    var key = normalizeHref(candidate);
    if (key && tocTitleMap[key]) {
      label = tocTitleMap[key];
    }
  });

  return {
    label: label || "Capítulo " + (index + 1),
    needsFallback: !label,
  };
}

export function getCurrentSectionCfiBase(book, rendition) {
  var location = null;
  try {
    location =
      rendition && typeof rendition.currentLocation === "function"
        ? rendition.currentLocation()
        : rendition && rendition.location;
  } catch (e) {
    return "";
  }

  if (!location || !location.start || typeof location.start.index !== "number")
    return "";

  var currentSection =
    book && book.spine && book.spine.get(location.start.index);
  return currentSection && currentSection.cfiBase ? currentSection.cfiBase : "";
}

export function buildCfiFromRange(rendition, iframeWin, range) {
  if (!rendition || !iframeWin || !range) return "";

  var contents = [];
  if (typeof rendition.getContents === "function") {
    contents = rendition.getContents() || [];
  } else if (rendition.contents) {
    contents = rendition.contents;
  }

  var contentList = Array.isArray(contents) ? contents : [contents];
  var contentObj = null;

  contentList.forEach(function (content) {
    if (!contentObj && content && content.document === iframeWin.document) {
      contentObj = content;
    }
  });

  if (!contentObj && contentList.length > 0) {
    contentObj = contentList[0];
  }

  var cfi = "";
  if (contentObj && typeof contentObj.cfiFromRange === "function") {
    cfi = contentObj.cfiFromRange(range) || "";
  } else if (
    contentObj &&
    contentObj.epubcfi &&
    typeof contentObj.epubcfi.cfiFromRange === "function"
  ) {
    cfi = contentObj.epubcfi.cfiFromRange(range) || "";
  }

  return cfi;
}

export function styleHighlightElement(el, bgColor) {
  if (!el) return;
  el.style.fill = bgColor;
  el.style.fillOpacity = "0.34";
  el.style.stroke = bgColor;
  el.style.strokeOpacity = "0.75";
  el.style.strokeWidth = "0.8";
  var children = el.querySelectorAll("rect, path");
  children.forEach(function (child) {
    child.style.fill = bgColor;
    child.style.fillOpacity = "0.34";
    child.style.stroke = bgColor;
    child.style.strokeOpacity = "0.75";
    child.style.strokeWidth = "0.8";
  });
}

export function applyHighlightVisual(rendition, cfi, color) {
  if (!rendition || !rendition.annotations) return;

  var colorMap = {
    yellow: "#ffe36d",
    green: "#9ad8a0",
    blue: "#9fcfff",
    pink: "#f3a9c2",
  };
  var bgColor = colorMap[color] || colorMap.yellow;

  var annotations = rendition.annotations;

  try {
    annotations.highlight(cfi, { color: color });
    setTimeout(function () {
      applyCustomColor(annotations, cfi, bgColor, 0);
    }, 80);
  } catch (e) {
    console.error("Error creating highlight:", e);
  }
}

export function applyCustomColor(annotations, cfi, bgColor, attempt) {
  attempt = attempt || 0;
  var hash = encodeURI(cfi);
  var applied = false;

  if (annotations._annotations && annotations._annotations[hash]) {
    var ann = annotations._annotations[hash];
    if (ann.mark && ann.mark.element) {
      styleHighlightElement(ann.mark.element, bgColor);
      applied = true;
    }
  }

  if (!applied && annotations._annotations) {
    Object.keys(annotations._annotations).forEach(function (key) {
      var ann = annotations._annotations[key];
      if (
        !applied &&
        ann &&
        ann.cfiRange === cfi &&
        ann.mark &&
        ann.mark.element
      ) {
        styleHighlightElement(ann.mark.element, bgColor);
        applied = true;
      }
    });
  }

  if (!applied && attempt < 15) {
    setTimeout(function () {
      applyCustomColor(annotations, cfi, bgColor, attempt + 1);
    }, 120);
  }
}

export function refreshVisibleHighlightColors(
  rendition,
  currentBookHighlights,
) {
  if (
    !rendition ||
    !rendition.annotations ||
    !rendition.annotations._annotations
  )
    return;

  Object.keys(rendition.annotations._annotations).forEach(function (key) {
    var ann = rendition.annotations._annotations[key];
    if (!ann || !ann.cfiRange) return;

    var colorData = currentBookHighlights.find(function (hl) {
      return hl.cfi === ann.cfiRange;
    });
    if (colorData) {
      var colorMap = {
        yellow: "#ffe36d",
        green: "#9ad8a0",
        blue: "#9fcfff",
        pink: "#f3a9c2",
      };
      var bgColor = colorMap[colorData.color] || colorMap.yellow;
      applyCustomColor(rendition.annotations, ann.cfiRange, bgColor, 0);
    }
  });
}

export function restoreAllHighlights(rendition, highlights) {
  if (!rendition || !rendition.annotations || !highlights || !highlights.length)
    return;

  var colorMap = {
    yellow: "#ffe36d",
    green: "#9ad8a0",
    blue: "#9fcfff",
    pink: "#f3a9c2",
  };

  highlights.forEach(function (hl) {
    if (!hl.cfi) return;

    try {
      rendition.annotations.highlight(hl.cfi, { color: hl.color || "yellow" });
      var bgColor = colorMap[hl.color] || colorMap.yellow;
      setTimeout(function () {
        applyCustomColor(rendition.annotations, hl.cfi, bgColor, 0);
      }, 80);
    } catch (e) {
      console.error("Error restoring highlight:", e);
    }
  });
}

export function removeHighlightVisual(rendition, cfi) {
  if (!rendition || !rendition.annotations || !cfi) return;
  try {
    rendition.annotations.remove(cfi, "highlight");
  } catch (e) {
    console.error("Error removing highlight visual:", e);
  }
}
