/* The Empty World — shared site chrome v2
   Header, sidebar, footer, contents list with scroll-spy, theme toggle,
   selectable choices and archive search. No build, works from file://. */
(function () {
  "use strict";

  var body = document.body,
    root = document.documentElement;
  var BASE = body.dataset.base || ".";
  var PAGE = body.dataset.page || "article";
  var ARTICLE_TITLE = body.dataset.articleTitle || "";
  var store = {
    get: function (k) {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    set: function (k, v) {
      try {
        localStorage.setItem(k, v);
      } catch (e) {}
    },
  };
  var I = BASE + "/index.html";

  var NAV = [
    {
      title: "Navigation",
      items: [
        { label: "Main page", href: I },
        { label: "All articles", href: I + "#articles" },
        { label: "Current day", href: I + "#current" },
        {
          label: "Timeline of the Vanishing",
          href: I + "#timeline",
          red: true,
        },
        { label: "Recent changes", href: I + "#changes", red: true },
      ],
    },
    {
      title: "Archive",
      items: [
        { label: "Entities and systems", href: I + "#entities", red: true },
        { label: "Infrastructure", href: I + "#infrastructure", red: true },
        { label: "Regions", href: I + "#regions", red: true },
        { label: "Terminology", href: I + "#terminology", red: true },
      ],
    },
    {
      title: "Editorial",
      items: [
        { label: "About this archive", href: I + "#about" },
        { label: "Editorial standards", href: I + "#standards", red: true },
        { label: "Sources and uncertainty", href: I + "#sources", red: true },
      ],
    },
  ];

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

  /* ---- theme ---- */
  var saved = store.get("ew-theme");
  if (saved) root.dataset.theme = saved;
  function isDark() {
    return root.dataset.theme
      ? root.dataset.theme === "dark"
      : matchMedia("(prefers-color-scheme: dark)").matches;
  }

  /* ---- header ---- */
  var MARK =
    '<svg class="brand__mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
    '<circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" stroke-width="2.5"/>' +
    '<ellipse cx="24" cy="24" rx="9" ry="20" fill="none" stroke="currentColor" opacity=".4" stroke-width="1.6"/>' +
    '<line x1="4" y1="24" x2="44" y2="24" stroke="currentColor" opacity=".4" stroke-width="1.6"/>' +
    '<path class="lamp" d="M24 4a20 20 0 0 1 14.1 5.9" fill="none" stroke-width="3.5" stroke-linecap="round"/></svg>';

  function buildHeader() {
    body.insertBefore(
      el('<a class="skip-link" href="#content">Skip to content</a>'),
      body.firstChild,
    );
    var header = el(
      '<header class="site-header"><div class="site-header__inner">' +
        '<button class="icon-button" id="sidebar-toggle" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="sidebar">' +
        '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>' +
        '<a class="brand" href="' +
        I +
        '">' +
        MARK +
        '<span class="brand__text"><span class="brand__name">The Empty World</span>' +
        '<span class="brand__tagline">Alternate-history encyclopedia</span></span></a>' +
        '<form class="search" action="' +
        I +
        '" method="get" role="search">' +
        '<input id="searchInput" type="search" name="q" placeholder="Search the archive (press /)" aria-label="Search the archive" autocomplete="off">' +
        '<button type="submit">Search</button></form>' +
        '<nav class="header-links" aria-label="Site"><a href="' +
        I +
        '#articles">Articles</a><a href="' +
        I +
        '#about">About</a>' +
        '<a href="' +
        BASE +
        '/article-template.html">Template</a></nav>' +
        '<button class="icon-button" id="theme-toggle" type="button" aria-label="Switch colour theme">' +
        '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2a8 8 0 1 0 0 16V2z" fill="currentColor"/><circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>' +
        "</div></header>",
    );
    body.insertBefore(header, body.children[1]);

    var inner = header.firstChild;
    function measure() {
      root.style.setProperty("--header-h", header.offsetHeight + "px");
    }
    measure();
    if (window.ResizeObserver) new ResizeObserver(measure).observe(inner);

    document
      .getElementById("theme-toggle")
      .addEventListener("click", function () {
        var next = isDark() ? "light" : "dark";
        root.dataset.theme = next;
        store.set("ew-theme", next);
      });

    var toggle = document.getElementById("sidebar-toggle");
    var sidebar = document.getElementById("sidebar");
    var narrow = matchMedia("(max-width: 60rem)");
    function setOpen(open) {
      body.classList.toggle("sidebar-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute(
        "aria-label",
        open ? "Close navigation" : "Open navigation",
      );
      if (sidebar) sidebar.inert = narrow.matches && !open;
    }
    setOpen(false);
    narrow.addEventListener("change", function () {
      setOpen(false);
    });
    toggle.addEventListener("click", function () {
      setOpen(!body.classList.contains("sidebar-open"));
    });
    body.addEventListener("click", function (e) {
      if (
        body.classList.contains("sidebar-open") &&
        !e.target.closest(".sidebar") &&
        !e.target.closest("#sidebar-toggle")
      )
        setOpen(false);
      if (e.target.closest(".sidebar a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && body.classList.contains("sidebar-open")) {
        setOpen(false);
        toggle.focus();
      }
      if (
        e.key === "/" &&
        !/INPUT|TEXTAREA/.test(document.activeElement.tagName)
      ) {
        var input = document.getElementById("searchInput");
        if (input) {
          e.preventDefault();
          input.focus();
        }
      }
    });
  }

  /* ---- sidebar ---- */
  function buildSidebar() {
    var host = document.getElementById("sidebar");
    if (!host) return;
    host.innerHTML =
      NAV.map(function (g) {
        return (
          '<div class="sidebar__group"><p class="sidebar__title">' +
          esc(g.title) +
          "</p><ul>" +
          g.items
            .map(function (it) {
              var cur =
                PAGE === "index" && it.href.indexOf("#") === -1
                  ? ' aria-current="page"'
                  : "";
              return (
                "<li><a" +
                (it.red
                  ? ' class="redlink" title="Article not yet compiled"'
                  : "") +
                cur +
                ' href="' +
                it.href +
                '">' +
                esc(it.label) +
                "</a></li>"
              );
            })
            .join("") +
          "</ul></div>"
        );
      }).join("") +
      '<div class="sidebar__group sidebar__note"><p class="sidebar__title">This archive</p>' +
      "<p>Compiled from machine-readable records. No human testimony exists after 22:59:00 UTC, 31 December 2026.</p></div>";
  }

  /* ---- contents list with scroll-spy ---- */
  function buildToc() {
    var slot = document.getElementById("toc-slot");
    var article = document.querySelector(".wiki-article, .page-body");
    if (!slot || !article) return;
    var nodes = article.querySelectorAll("h2[id], h3[id]");
    if (nodes.length < 3) return;
    var tree = [],
      cur = null;
    Array.prototype.forEach.call(nodes, function (n) {
      var t = n.textContent.replace(/\s*\[\s*edit\s*\]\s*$/i, "").trim();
      if (n.tagName === "H2" || !cur) {
        cur = { id: n.id, text: t, kids: [] };
        tree.push(cur);
      } else cur.kids.push({ id: n.id, text: t });
    });
    function li(x, kids) {
      return (
        '<li><a href="#' +
        x.id +
        '">' +
        esc(x.text) +
        "</a>" +
        (kids && kids.length
          ? "<ul>" +
            kids
              .map(function (k) {
                return li(k);
              })
              .join("") +
            "</ul>"
          : "") +
        "</li>"
      );
    }
    slot.innerHTML =
      '<nav class="toc" aria-labelledby="toc-title"><p class="toc__title" id="toc-title">Contents</p><ul>' +
      tree
        .map(function (e) {
          return li(e, e.kids);
        })
        .join("") +
      "</ul></nav>";

    if (!window.IntersectionObserver) return;
    var links = {};
    Array.prototype.forEach.call(slot.querySelectorAll("a"), function (a) {
      links[a.hash.slice(1)] = a;
    });
    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          Object.keys(links).forEach(function (k) {
            links[k].removeAttribute("aria-current");
          });
          links[en.target.id].setAttribute("aria-current", "true");
        });
      },
      { rootMargin: "-15% 0px -75% 0px" },
    );
    Array.prototype.forEach.call(nodes, function (n) {
      obs.observe(n);
    });
  }

  /* ---- footer ---- */
  function buildFooter() {
    body.appendChild(
      el(
        '<footer class="site-footer"><div class="site-footer__inner"><div>' +
          "<p><strong>The Empty World</strong> is a collaborative alternate-history reference work documenting the consequences of the simultaneous disappearance of the human species at 22:59:00 UTC on 31 December 2026.</p>" +
          "<p>All articles are compiled from surviving machine-readable records, telemetry, and archived system logs. No human witness exists for any event after the Vanishing. Text is analytical and provisional; no claim should be treated as final.</p>" +
          '</div><div class="footer-meta"><p>' +
          (ARTICLE_TITLE ? "Article: " + esc(ARTICLE_TITLE) : "Archive index") +
          "</p>" +
          "<p>Day-by-day simulation · one day per revision</p><p>Nothing here is a prediction. It is an inference.</p></div></div></footer>",
      ),
    );
  }

  /* ---- enhancements ---- */
  function enhance() {
    Array.prototype.forEach.call(
      document.querySelectorAll(".wikitable"),
      function (t) {
        var w = document.createElement("div");
        w.className = "table-scroll";
        t.parentNode.insertBefore(w, t);
        w.appendChild(t);
      },
    );
    Array.prototype.forEach.call(
      document.querySelectorAll("a.redlink"),
      function (a) {
        a.setAttribute("aria-disabled", "true");
        a.addEventListener("click", function (e) {
          e.preventDefault();
        });
      },
    );
  }

  function initChoices() {
    var list = document.querySelector(".choices");
    if (!list) return;
    var items = Array.prototype.slice.call(list.querySelectorAll(".choice"));
    var key = "ew-choice:" + location.pathname;
    list.setAttribute("role", "radiogroup");
    list.setAttribute("aria-label", "Choose how Day 2 is covered");
    var area = el(
      '<textarea class="choice__input" aria-label="Describe your own action, decision or event" placeholder="Describe your own action, decision or event" hidden></textarea>',
    );
    var last = items[items.length - 1];
    last.appendChild(area);
    area.addEventListener("click", function (e) {
      e.stopPropagation();
    });
    area.addEventListener("input", function () {
      store.set(key + ":text", area.value);
    });
    area.value = store.get(key + ":text") || "";

    function select(i, focus) {
      items.forEach(function (c, j) {
        c.setAttribute("aria-checked", j === i ? "true" : "false");
        c.tabIndex = j === i ? 0 : -1;
      });
      area.hidden = i !== items.length - 1;
      store.set(key, String(i));
      if (focus) items[i].focus();
    }
    items.forEach(function (c, i) {
      c.setAttribute("role", "radio");
      c.setAttribute("aria-checked", "false");
      c.tabIndex = i === 0 ? 0 : -1;
      c.addEventListener("click", function () {
        select(i);
      });
      c.addEventListener("keydown", function (e) {
        if (e.target !== c) return;
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          select(i);
        }
        if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          e.preventDefault();
          select((i + 1) % items.length, true);
        }
        if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault();
          select((i + items.length - 1) % items.length, true);
        }
      });
    });
    var prev = parseInt(store.get(key), 10);
    if (!isNaN(prev) && items[prev]) select(prev);
  }

  /* ---- search ---- */
  function initSearch() {
    var input = document.getElementById("searchInput");
    var list = document.getElementById("article-list");
    if (!list) return;
    var q = new URLSearchParams(location.search).get("q") || "";
    if (input && q) input.value = q;
    var items = Array.prototype.slice.call(
      list.querySelectorAll("li[data-search]"),
    );
    function apply(term) {
      var t = term.trim().toLowerCase(),
        shown = 0;
      items.forEach(function (it) {
        var m =
          !t || it.getAttribute("data-search").toLowerCase().indexOf(t) > -1;
        it.hidden = !m;
        if (m) shown++;
      });
      var empty = document.getElementById("empty-state");
      if (empty) empty.hidden = shown > 0;
      var count = document.getElementById("result-count");
      if (count) {
        var noun = items.length === 1 ? " record" : " records";
        count.textContent = t
          ? shown +
            " of " +
            items.length +
            noun +
            " match “" +
            term.trim() +
            "”"
          : items.length + noun + " in the archive";
      }
    }
    if (input)
      input.addEventListener("input", function () {
        apply(input.value);
      });
    apply(q);
  }

  buildHeader();
  buildSidebar();
  buildToc();
  buildFooter();
  enhance();
  initChoices();
  initSearch();
})();
