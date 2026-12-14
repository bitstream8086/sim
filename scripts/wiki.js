/* ==========================================================================
   The Empty World — shared site chrome
   Injects the header, sidebar and footer into every page, builds a table of
   contents, and powers the archive search. Works from file:// with no build.
   ========================================================================== */

(function () {
  "use strict";

  var body = document.body;
  var BASE = body.dataset.base || ".";
  var PAGE = body.dataset.page || "article";
  var ARTICLE_TITLE = body.dataset.articleTitle || "";
  var ARTICLE_KIND = body.dataset.articleKind || "Article";

  /* ------------------------------------------------------------------ data */

  var NAV = [
    {
      title: "Navigation",
      items: [
        { label: "Main page", href: BASE + "/index.html" },
        { label: "All articles", href: BASE + "/index.html#articles" },
        { label: "Current day", href: BASE + "/index.html#current" },
        { label: "Timeline of the Vanishing", href: BASE + "/index.html#timeline", red: true },
        { label: "Recent changes", href: BASE + "/index.html#changes", red: true }
      ]
    },
    {
      title: "Archive",
      items: [
        { label: "Entities and systems", href: BASE + "/index.html#entities", red: true },
        { label: "Infrastructure", href: BASE + "/index.html#infrastructure", red: true },
        { label: "Regions", href: BASE + "/index.html#regions", red: true },
        { label: "Terminology", href: BASE + "/index.html#terminology", red: true }
      ]
    },
    {
      title: "Editorial",
      items: [
        { label: "About this archive", href: BASE + "/index.html#about" },
        { label: "Editorial standards", href: BASE + "/index.html#standards", red: true },
        { label: "Sources and uncertainty", href: BASE + "/index.html#sources", red: true }
      ]
    }
  ];

  /* --------------------------------------------------------------- helpers */

  function el(html) {
    var t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function roman(n) {
    var map = [
      [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]
    ];
    var out = "";
    map.forEach(function (pair) {
      while (n >= pair[0]) {
        out += pair[1];
        n -= pair[0];
      }
    });
    return out;
  }

  /* ---------------------------------------------------------------- header */

  var MARK =
    '<svg class="brand__mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
    '<circle cx="24" cy="24" r="20" fill="none" stroke="#202122" stroke-width="2.5"/>' +
    '<ellipse cx="24" cy="24" rx="9" ry="20" fill="none" stroke="#a2a9b1" stroke-width="1.6"/>' +
    '<line x1="4" y1="24" x2="44" y2="24" stroke="#a2a9b1" stroke-width="1.6"/>' +
    '<path d="M24 4a20 20 0 0 1 14.1 5.9" fill="none" stroke="#3366cc" stroke-width="3" stroke-linecap="round"/>' +
    "</svg>";

  function buildHeader() {
    var tabs;

    if (PAGE === "index") {
      tabs =
        '<a class="is-active" href="' + BASE + '/index.html">Main page</a>' +
        '<span class="is-disabled">Contents</span>' +
        '<span class="is-disabled">Archive index</span>' +
        '<span class="is-disabled">About</span>';
    } else {
      tabs =
        '<a class="is-active" href="#">' + esc(ARTICLE_KIND) + "</a>" +
        '<span class="is-disabled" title="Discussion is not archived">Discussion</span>' +
        '<span class="is-disabled">Read</span>' +
        '<span class="is-disabled" title="Source records are machine-generated">View records</span>' +
        '<span class="is-disabled" title="Revision history unavailable in this archive">History</span>';
    }

    var header = el(
      '<header class="site-header">' +
        '<div class="site-header__inner">' +
          '<button class="icon-button" id="sidebar-toggle" type="button" ' +
            'aria-label="Toggle navigation" aria-expanded="false" aria-controls="sidebar">' +
            '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">' +
              '<path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
            "</svg>" +
          "</button>" +
          '<a class="brand" href="' + BASE + '/index.html">' +
            MARK +
            '<span class="brand__text">' +
              '<span class="brand__name">The Empty World</span>' +
              '<span class="brand__tagline">Alternate-history encyclopedia</span>' +
            "</span>" +
          "</a>" +
          '<form class="search" action="' + BASE + '/index.html" method="get" role="search">' +
            '<input id="searchInput" type="search" name="q" placeholder="Search the archive" ' +
              'aria-label="Search the archive" autocomplete="off">' +
            '<button type="submit">Search</button>' +
          "</form>" +
          '<nav class="header-links" aria-label="Site">' +
            '<a href="' + BASE + '/index.html#articles">Articles</a>' +
            '<a href="' + BASE + '/index.html#about">About</a>' +
            '<a href="' + BASE + '/article-template.html">Template</a>' +
          "</nav>" +
        "</div>" +
        '<div class="page-tabs">' + tabs + "</div>" +
      "</header>"
    );

    body.insertBefore(header, body.firstChild);

    var toggle = document.getElementById("sidebar-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var open = body.classList.toggle("sidebar-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      body.addEventListener("click", function (e) {
        if (
          body.classList.contains("sidebar-open") &&
          !e.target.closest(".sidebar") &&
          !e.target.closest("#sidebar-toggle")
        ) {
          body.classList.remove("sidebar-open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT") {
        var input = document.getElementById("searchInput");
        if (input) {
          e.preventDefault();
          input.focus();
        }
      }
    });
  }

  /* --------------------------------------------------------------- sidebar */

  function buildSidebar() {
    var host = document.getElementById("sidebar");
    if (!host) return;

    var groups = NAV.map(function (group) {
      var items = group.items
        .map(function (item) {
          var isCurrent =
            PAGE === "index" && item.href.indexOf("index.html") > -1 &&
            item.href.indexOf("#") === -1;
          var cls = item.red ? ' class="redlink"' : "";
          var cur = isCurrent ? ' aria-current="page"' : "";
          var title = item.red ? ' title="Article not yet compiled"' : "";
          return "<li><a" + cls + cur + title + ' href="' + item.href + '">' + esc(item.label) + "</a></li>";
        })
        .join("");
      return (
        '<div class="sidebar__group">' +
        '<p class="sidebar__title">' + esc(group.title) + "</p>" +
        "<ul>" + items + "</ul>" +
        "</div>"
      );
    });

    host.innerHTML =
      groups.join("") +
      '<div class="sidebar__group sidebar__note">' +
        '<p class="sidebar__title">This archive</p>' +
        "<p>Compiled from machine-readable records. No human testimony exists after " +
        "22:59:00 UTC, 31 December 2026.</p>" +
      "</div>";
  }

  /* ------------------------------------------------------------------- toc */

  function buildToc() {
    var slot = document.getElementById("toc-slot");
    var article = document.querySelector(".wiki-article, .page-body");
    if (!slot || !article) return;

    var nodes = article.querySelectorAll("h2[id], h3[id]");
    if (nodes.length < 3) return;

    /* Build a two-level tree: every h2 opens an entry, h3s nest beneath it. */
    var tree = [];
    var current = null;

    Array.prototype.forEach.call(nodes, function (node) {
      var text = node.textContent.replace(/\s*\[\s*edit\s*\]\s*$/i, "").trim();
      if (node.tagName === "H2" || !current) {
        current = { id: node.id, text: text, children: [] };
        tree.push(current);
      } else {
        current.children.push({ id: node.id, text: text });
      }
    });

    var html = tree
      .map(function (entry, i) {
        var sub = "";
        if (entry.children.length) {
          sub =
            "<ul>" +
            entry.children
              .map(function (child) {
                return '<li><a href="#' + child.id + '">' + esc(child.text) + "</a></li>";
              })
              .join("") +
            "</ul>";
        }
        return (
          '<li><a href="#' + entry.id + '"><span class="toc__num">' +
          roman(i + 1) + ".</span>" + esc(entry.text) + "</a>" + sub + "</li>"
        );
      })
      .join("");

    slot.innerHTML =
      '<nav class="toc" aria-labelledby="toc-title">' +
      '<p class="toc__title" id="toc-title">Contents</p>' +
      "<ul>" + html + "</ul>" +
      "</nav>";
  }

  /* ---------------------------------------------------------------- footer */

  function buildFooter() {
    var footer = el(
      '<footer class="site-footer">' +
        '<div class="site-footer__inner">' +
          "<div>" +
            "<p><strong>The Empty World</strong> is a collaborative alternate-history reference work " +
            "documenting the consequences of the simultaneous disappearance of the human species at " +
            "22:59:00 UTC on 31 December 2026.</p>" +
            "<p>All articles are compiled from surviving machine-readable records, telemetry, " +
            "and archived system logs. No human witness exists for any event after the Vanishing. " +
            "Text is analytical and provisional; no claim should be treated as final.</p>" +
          "</div>" +
          '<div class="footer-meta">' +
            "<p>" + (ARTICLE_TITLE ? "Article: " + esc(ARTICLE_TITLE) : "Archive index") + "</p>" +
            "<p>Day-by-day simulation · one day per revision</p>" +
            "<p>Nothing here is a prediction. It is an inference.</p>" +
          "</div>" +
        "</div>" +
      "</footer>"
    );

    body.appendChild(footer);
  }

  /* ---------------------------------------------------------------- search */

  function initSearch() {
    var input = document.getElementById("searchInput");
    var list = document.getElementById("article-list");
    if (!list) return;

    var q = new URLSearchParams(window.location.search).get("q") || "";
    if (input && q) input.value = q;

    var items = Array.prototype.slice.call(list.querySelectorAll("li[data-search]"));

    function apply(term) {
      var t = term.trim().toLowerCase();
      var shown = 0;
      items.forEach(function (item) {
        var hay = item.getAttribute("data-search").toLowerCase();
        var match = !t || hay.indexOf(t) > -1;
        item.hidden = !match;
        if (match) shown += 1;
      });
      var empty = document.getElementById("empty-state");
      if (empty) empty.hidden = shown > 0;
      var count = document.getElementById("result-count");
      if (count) {
        var noun = items.length === 1 ? " record" : " records";
        count.textContent = t
          ? shown + " of " + items.length + noun + " match “" + term.trim() + "”"
          : items.length + noun + " in the archive";
      }
    }

    if (input) {
      input.addEventListener("input", function () {
        apply(input.value);
      });
    }

    apply(q);
  }

  /* ------------------------------------------------------------------ boot */

  buildHeader();
  buildSidebar();
  buildToc();
  buildFooter();
  initSearch();
})();
