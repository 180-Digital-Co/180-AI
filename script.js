var aiState = {
  theme: "theme-ocean",
  darkMode: false,
  liquidGlass: true,
  cursorStyle: "default",
  webSearchOn: true,
  toneInstruction: "",
  user: null,
  activeTabId: null,
  tabs: new Array(),
  pinned: new Array()
};

try {
  var saved = localStorage.getItem("180_ai_with_180_search_v865");
  if (saved) aiState = Object.assign(aiState, JSON.parse(saved));
} catch (e) {}

function saveAiState() {
  try { localStorage.setItem("180_ai_with_180_search_v865", JSON.stringify(aiState)); } catch (e) {}
}

function u(host, path) {
  return "https://" + host.join(".") + "/" + path.join("/");
}

async function getJsonFast(url, timeoutMs) {
  var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  var timer = ctrl ? setTimeout(function() { ctrl.abort(); }, timeoutMs || 4800) : null;
  try {
    var r = await fetch(url, ctrl ? { signal: ctrl.signal } : {});
    if (timer) clearTimeout(timer);
    return r.ok ? await r.json() : null;
  } catch (e) {
    if (timer) clearTimeout(timer);
    return null;
  }
}

function cleanWikiText(raw) {
  return (raw || "")
    .replace(/\[[^\]]+\]/g, "")
    .replace(/\(\s*[,;]?\s*\)/g, "")
    .replace(/\(\s*Japanese:[^)]*\)/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractCoreSubject(rawQuery) {
  var q = (rawQuery || "").trim().replace(/[?.!]+$/g, "");
  var stripped = q
    .replace(/^(?:please\s+)?(?:can you\s+|could you\s+)?(?:generate|create|make|draw|paint|render|show|find|get|give)\s+(?:me\s+)?(?:an?\s+)?(?:image|images|photo|photos|picture|pictures|pic|pics|portrait|art|artwork|illustration|drawing)\s+(?:of|for|showing)\s+/i, "")
    .replace(/^(?:please\s+)?(?:show|find|give)\s+(?:me\s+)?/i, "")
    .replace(/^(?:who\s+is|who\s+was|what\s+is|what\s+are|what\s+was|tell\s+me\s+about|explain|info\s+on|information\s+about)\s+/i, "")
    .trim();
  return stripped || q;
}

/* =========================================================
   1. 180 AI v8.65 + 180 SEARCH BRANDING, APPEARANCE & TABS (+ / ×)
   ========================================================= */
function sync180AiBranding() {
  document.title = "180 AI v8.65 with 180 Search — 180 Digital, Co.";
  var brandStrong = document.querySelector(".side-brand strong");
  if (brandStrong) brandStrong.textContent = "180 AI";
  var verPill = document.querySelector(".ver-pill");
  if (verPill) verPill.textContent = "v8.65";
  var statusText = document.querySelector(".status-pill span:last-child");
  if (statusText) statusText.textContent = "180 AI v8.65 with 180 Search • Maxed Cognitive & Visual Synthesis";
  var msgInp = document.getElementById("messageInput");
  if (msgInp) msgInp.placeholder = "Message 180 AI — show images, compare anything, ask opinions, write code, or use 180 Search...";
  var dsBtn = document.getElementById("deepSearchToggle");
  if (dsBtn) {
    dsBtn.classList.toggle("active", aiState.webSearchOn !== false);
    dsBtn.textContent = aiState.webSearchOn !== false ? "🔍 180 Search: On" : "🔍 180 Search: Off";
  }
  var modalBtn = document.getElementById("quickSearchModalBtn");
  if (modalBtn) modalBtn.textContent = "180 Search (⌘K)";
  var modalTitle = document.querySelector("#searchModal h2");
  if (modalTitle) modalTitle.textContent = "180 Search — Instant Web & Knowledge";
  var relTitle = document.querySelector("#releasesModal h2");
  if (relTitle) relTitle.textContent = "180 AI Release Logs";
  var foot = document.querySelector(".composer-foot");
  if (foot) {
    foot.innerHTML = '180 AI v8.65 with <strong>180 Search</strong> • Crafted by <strong>SeanW180</strong> at <strong>180 Digital, Co.</strong> • Est. Dec 18, 2026';
  }
}

function applyAppearance() {
  new Array("theme-ocean", "theme-midnight", "theme-sunset", "theme-mint", "theme-neon", "theme-celebratory").forEach(function(t) {
    document.body.classList.remove(t);
  });
  document.body.classList.add(aiState.theme || "theme-ocean");
  document.body.classList.toggle("dark-mode", Boolean(aiState.darkMode));
  document.body.classList.toggle("liquid-glass", aiState.liquidGlass !== false);

  document.querySelectorAll("#themeGrid button").forEach(function(b) {
    b.classList.toggle("active", b.getAttribute("data-theme") === aiState.theme);
  });

  var darkBtn = document.getElementById("darkModeBtn");
  if (darkBtn) { darkBtn.textContent = aiState.darkMode ? "On" : "Off"; darkBtn.classList.toggle("active", aiState.darkMode); }

  var glassBtn = document.getElementById("glassToggleBtn");
  if (glassBtn) { glassBtn.textContent = aiState.liquidGlass !== false ? "On" : "Off"; glassBtn.classList.toggle("active", aiState.liquidGlass !== false); }

  var toneInp = document.getElementById("toneInput");
  if (toneInp && document.activeElement !== toneInp) toneInp.value = aiState.toneInstruction || "";

  sync180AiBranding();
  applyCursor();
}

function applyCursor() {
  var cur = document.getElementById("customCursor");
  document.querySelectorAll("#cursorGrid button").forEach(function(b) {
    b.classList.toggle("active", b.getAttribute("data-cursor") === aiState.cursorStyle);
  });
  if (!cur) return;
  var style = aiState.cursorStyle || "default";
  document.body.style.cursor = style === "default" ? "auto" : "none";
  if (style === "default") { cur.style.display = "none"; return; }
  cur.style.display = "block";
  cur.style.borderRadius = "50%";
  cur.style.border = "none";
  cur.style.background = "transparent";
  if (style === "dot") { cur.style.width = "12px"; cur.style.height = "12px"; cur.style.background = "var(--accent)"; }
  else if (style === "ring") { cur.style.width = "26px"; cur.style.height = "26px"; cur.style.border = "2.5px solid var(--accent)"; }
  else if (style === "blob") { cur.style.width = "34px"; cur.style.height = "34px"; cur.style.background = "var(--accent)"; cur.style.opacity = "0.35"; }
}

document.addEventListener("mousemove", function(e) {
  var cur = document.getElementById("customCursor");
  if (cur && cur.style.display === "block") { cur.style.left = e.clientX + "px"; cur.style.top = e.clientY + "px"; }
});

function getWelcomeGreeting() {
  var hr = new Date().getHours();
  var part = hr < 12 ? "Good morning" : (hr < 18 ? "Good afternoon" : "Good evening");
  var who = aiState.user && aiState.user.name ? ", " + aiState.user.name : "";
  return part + who + "! I'm **180 AI v8.65**, paired with live **180 Search** by **180 Digital, Co.** Ask me to show images (*\"Show me Erling Haaland\"*), draw custom art, give opinions (*\"Who is better: Flareon or Ninetales?\"*), write code, or search the web.";
}

function createNewTab(initialPrompt) {
  var fresh = {
    id: "tab_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    title: "New Chat",
    lastTopic: "",
    messages: new Array({
      role: "assistant",
      lead: getWelcomeGreeting(),
      verdict: "",
      images: new Array(),
      artPrompt: "",
      bullets: new Array(),
      codeBlock: "",
      tableData: null,
      outro: "",
      sources: new Array()
    })
  };
  aiState.tabs.push(fresh);
  aiState.activeTabId = fresh.id;
  saveAiState();
  renderAllTabsAndSidebar();
  renderChatThread();
  if (initialPrompt) sendUserMessage(initialPrompt);
  return fresh;
}

function deleteTabById(tabId) {
  var idx = aiState.tabs.findIndex(function(t) { return t.id === tabId; });
  if (idx === -1) return;
  aiState.tabs.splice(idx, 1);

  if (!aiState.tabs.length) {
    createNewTab();
    return;
  }
  if (aiState.activeTabId === tabId) {
    var nextIdx = Math.min(idx, aiState.tabs.length - 1);
    aiState.activeTabId = aiState.tabs.at(nextIdx).id;
  }
  saveAiState();
  renderAllTabsAndSidebar();
  renderChatThread();
}

function getActiveTab() {
  if (!Array.isArray(aiState.tabs)) aiState.tabs = new Array();
  var found = aiState.tabs.find(function(t) { return t.id === aiState.activeTabId; });
  if (!found) {
    found = createNewTab();
  }
  return found;
}

function renderAllTabsAndSidebar() {
  var tabBar = document.getElementById("workspaceTabsBar");
  if (tabBar) {
    tabBar.innerHTML = "";
    aiState.tabs.forEach(function(tab) {
      var tabEl = document.createElement("div");
      tabEl.className = "ws-tab" + (tab.id === aiState.activeTabId ? " active" : "");
      tabEl.setAttribute("role", "tab");
      tabEl.title = tab.title;

      var lbl = document.createElement("span");
      lbl.className = "ws-tab-label";
      lbl.textContent = "✦ " + tab.title;
      lbl.onclick = function() {
        aiState.activeTabId = tab.id;
        saveAiState();
        renderAllTabsAndSidebar();
        renderChatThread();
      };

      var closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "ws-tab-close";
      closeBtn.title = "Close tab";
      closeBtn.innerHTML = "&times;";
      closeBtn.onclick = function(e) {
        e.stopPropagation();
        deleteTabById(tab.id);
      };

      tabEl.appendChild(lbl);
      tabEl.appendChild(closeBtn);
      tabBar.appendChild(tabEl);
    });

    var addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "ws-tab-add";
    addBtn.title = "New Tab";
    addBtn.textContent = "+";
    addBtn.onclick = function() { createNewTab(); };
    tabBar.appendChild(addBtn);
  }

  var listEl = document.getElementById("recentChatsList");
  if (listEl) {
    listEl.innerHTML = "";
    aiState.tabs.forEach(function(tab) {
      var row = document.createElement("div");
      row.className = "history-row" + (tab.id === aiState.activeTabId ? " active" : "");

      var titleSpan = document.createElement("span");
      titleSpan.className = "history-title";
      titleSpan.textContent = tab.title;
      titleSpan.onclick = function() {
        aiState.activeTabId = tab.id;
        saveAiState();
        renderAllTabsAndSidebar();
        renderChatThread();
      };

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "history-del";
      delBtn.title = "Close tab";
      delBtn.innerHTML = "&times;";
      delBtn.onclick = function(e) {
        e.stopPropagation();
        deleteTabById(tab.id);
      };

      row.appendChild(titleSpan);
      row.appendChild(delBtn);
      listEl.appendChild(row);
    });
  }

  var pinEl = document.getElementById("pinnedList");
  if (pinEl) {
    pinEl.innerHTML = "";
    if (!Array.isArray(aiState.pinned) || !aiState.pinned.length) {
      pinEl.innerHTML = '<div class="empty-hint">No saved items yet</div>';
    } else {
      aiState.pinned.forEach(function(pItem, pIdx) {
        var row = document.createElement("div");
        row.className = "history-row";

        var tSpan = document.createElement("span");
        tSpan.className = "history-title";
        tSpan.textContent = "📌 " + pItem.title;
        tSpan.onclick = function() { sendUserMessage(pItem.query); };

        var unpinBtn = document.createElement("button");
        unpinBtn.type = "button";
        unpinBtn.className = "history-del";
        unpinBtn.title = "Remove pin";
        unpinBtn.innerHTML = "&times;";
        unpinBtn.onclick = function(e) {
          e.stopPropagation();
          aiState.pinned.splice(pIdx, 1);
          saveAiState();
          renderAllTabsAndSidebar();
        };

        row.appendChild(tSpan);
        row.appendChild(unpinBtn);
        pinEl.appendChild(row);
      });
    }
  }
}

/* =========================================================
   2. EXACT-MATCH ENTITY PROFILE, IMAGES & 180 SEARCH ENGINE
   ========================================================= */
async function fetchEntityProfile(rawName) {
  var cleanName = extractCoreSubject(rawName);
  var slugLow = cleanName.toLowerCase().replace(/[^a-z0-9-]/g, "");

  if (slugLow && slugLow.length >= 3 && slugLow.length <= 20) {
    var pokeData = await getJsonFast(u(["pokeapi", "co"], ["api", "v2", "pokemon", slugLow]), 2500);
    if (pokeData && pokeData.name) {
      var speciesData = pokeData.species && pokeData.species.url ? await getJsonFast(pokeData.species.url, 2500) : null;
      var properName = pokeData.name.charAt(0).toUpperCase() + pokeData.name.slice(1);
      var types = (pokeData.types || new Array()).map(function(t) {
        return t.type.name.charAt(0).toUpperCase() + t.type.name.slice(1);
      }).join(" / ");
      var abilities = (pokeData.abilities || new Array()).map(function(a) {
        return a.ability.name.replace(/-/g, " ").replace(/\b\w/g, function(c) { return c.toUpperCase(); });
      }).join(", ");

      var statMap = {};
      var bst = 0;
      (pokeData.stats || new Array()).forEach(function(s) {
        statMap[s.stat.name] = s.base_stat;
        bst += s.base_stat;
      });
      var statsSummary = "BST " + bst + " (HP " + (statMap.hp || 0) + " / Atk " + (statMap.attack || 0) + " / Def " + (statMap.defense || 0) + " / Sp.Atk " + (statMap["special-attack"] || 0) + " / Sp.Def " + (statMap["special-defense"] || 0) + " / Spd " + (statMap.speed || 0) + ")";

      var flavor = "";
      if (speciesData && Array.isArray(speciesData.flavor_text_entries)) {
        var enEntry = speciesData.flavor_text_entries.find(function(f) { return f.language && f.language.name === "en"; });
        if (enEntry && enEntry.flavor_text) flavor = cleanWikiText(enEntry.flavor_text);
      }

      var evoFrom = speciesData && speciesData.evolves_from_species ? speciesData.evolves_from_species.name.replace(/\b\w/g, function(c) { return c.toUpperCase(); }) : "Base Form";
      var genLabel = speciesData && speciesData.generation ? speciesData.generation.name.toUpperCase().replace("GENERATION-", "Generation ") : "Pokémon";
      var artworkUrl = pokeData.sprites && pokeData.sprites.other && pokeData.sprites.other["official-artwork"] && pokeData.sprites.other["official-artwork"].front_default;

      return {
        isPokemon: true,
        properName: properName,
        bst: bst,
        statMap: statMap,
        abilities: abilities,
        thumbUrl: artworkUrl || null,
        title: properName + " (Pokémon)",
        overview: flavor || (properName + " is a " + types + "-type Pokémon introduced in " + genLabel + "."),
        category: types + "-type Pokémon (" + genLabel + ")",
        traits: "Abilities: " + abilities + " | Height: " + (pokeData.height / 10) + "m, Weight: " + (pokeData.weight / 10) + "kg",
        background: "Evolves from: " + evoFrom + " • " + statsSummary,
        url: u(["bulbapedia", "bulbagarden", "net"], ["wiki", properName + "_(Pok%C3%A9mon)"]),
        sourceLabel: "180 Search • PokéAPI & Bulbapedia: " + properName
      };
    }
  }

  /* Step A: Try Exact Page Title Lookup with Redirects First (Fixes Erling Haaland -> Roy Keane bug!) */
  var titleCaseGuess = cleanName.replace(/\b\w/g, function(c) { return c.toUpperCase(); });
  var exactUrl = u(["en", "wikipedia", "org"], ["w", "api.php"]) + "?action=query&titles=" + encodeURIComponent(titleCaseGuess) + "&redirects=1&prop=extracts|description|pageimages&pithumbsize=520&exchars=1800&explaintext=true&format=json&origin=*";
  var exactData = await getJsonFast(exactUrl, 3400);
  if (exactData && exactData.query && exactData.query.pages) {
    var firstKey = Object.keys(exactData.query.pages).at(0);
    var exactPage = exactData.query.pages[firstKey];
    if (firstKey !== "-1" && exactPage && exactPage.extract && !/may refer to:/i.test(exactPage.extract.slice(0, 140))) {
      var cleanedExact = cleanWikiText(exactPage.extract);
      var eSents = cleanedExact.split(". ").filter(function(s) { return s.length > 22; });
      return {
        isPokemon: false,
        properName: exactPage.title,
        thumbUrl: exactPage.thumbnail ? exactPage.thumbnail.source : null,
        title: exactPage.title,
        overview: eSents.at(0) ? (eSents.at(0).endsWith(".") ? eSents.at(0) : eSents.at(0) + ".") : cleanName,
        category: exactPage.description ? exactPage.description.charAt(0).toUpperCase() + exactPage.description.slice(1) : "Knowledge Topic",
        traits: eSents.at(1) ? (eSents.at(1).endsWith(".") ? eSents.at(1) : eSents.at(1) + ".") : "Documented topic with verified history.",
        background: eSents.at(2) ? (eSents.at(2).endsWith(".") ? eSents.at(2) : eSents.at(2) + ".") : "Verified via 180 Search.",
        url: u(["en", "wikipedia", "org"], ["wiki", encodeURIComponent(exactPage.title.replace(/ /g, "_"))]),
        sourceLabel: "180 Search • Wikipedia: " + exactPage.title
      };
    }
  }

  /* Step B: OpenSearch Title Prefix + Full-Text Search Fallback */
  var osUrl = u(["en", "wikipedia", "org"], ["w", "api.php"]) + "?action=opensearch&search=" + encodeURIComponent(cleanName) + "&limit=4&format=json&origin=*";
  var wikiSearchUrl = u(["en", "wikipedia", "org"], ["w", "api.php"]) + "?action=query&list=search&srsearch=" + encodeURIComponent(cleanName) + "&srlimit=5&format=json&origin=*";
  var ddgUrl = u(["api", "duckduckgo", "com"], [""]) + "?q=" + encodeURIComponent(cleanName) + "&format=json&no_html=1&skip_disambig=1";

  var res = await Promise.all(new Array(getJsonFast(osUrl, 3000), getJsonFast(wikiSearchUrl, 3600), getJsonFast(ddgUrl, 3000)));
  var osData = res.at(0);
  var sData = res.at(1);
  var ddg = res.at(2);

  var bestTitle = (osData && Array.isArray(osData.at(1)) && osData.at(1).at(0)) ? osData.at(1).at(0) : null;
  if (!bestTitle && sData && sData.query && Array.isArray(sData.query.search)) {
    var nonList = sData.query.search.find(function(item) {
      return !/^list of /i.test(item.title) && !/\(disambiguation\)/i.test(item.title);
    });
    bestTitle = nonList ? nonList.title : (sData.query.search.at(0) && sData.query.search.at(0).title);
  }

  if (bestTitle) {
    var pUrl = u(["en", "wikipedia", "org"], ["w", "api.php"]) + "?action=query&titles=" + encodeURIComponent(bestTitle) + "&redirects=1&prop=extracts|description|pageimages&pithumbsize=520&exchars=1800&explaintext=true&format=json&origin=*";
    var pData = await getJsonFast(pUrl, 3600);
    if (pData && pData.query && pData.query.pages) {
      var page = pData.query.pages[Object.keys(pData.query.pages).at(0)];
      if (page && page.extract) {
        var cleaned = cleanWikiText(page.extract);
        var sents = cleaned.split(". ").filter(function(s) { return s.length > 22; });
        return {
          isPokemon: false,
          properName: page.title,
          thumbUrl: page.thumbnail ? page.thumbnail.source : null,
          title: page.title,
          overview: sents.at(0) ? (sents.at(0).endsWith(".") ? sents.at(0) : sents.at(0) + ".") : cleanName,
          category: page.description ? page.description.charAt(0).toUpperCase() + page.description.slice(1) : "Knowledge Topic",
          traits: sents.at(1) ? (sents.at(1).endsWith(".") ? sents.at(1) : sents.at(1) + ".") : "Recognized subject with documented history.",
          background: sents.at(2) ? (sents.at(2).endsWith(".") ? sents.at(2) : sents.at(2) + ".") : "Verified via 180 Search.",
          url: u(["en", "wikipedia", "org"], ["wiki", encodeURIComponent(page.title.replace(/ /g, "_"))]),
          sourceLabel: "180 Search • Wikipedia: " + page.title
        };
      }
    }
  }

  if (ddg && ddg.AbstractText) {
    return {
      isPokemon: false,
      properName: ddg.Heading || cleanName,
      thumbUrl: null,
      title: ddg.Heading || cleanName,
      overview: cleanWikiText(ddg.AbstractText),
      category: "180 Search Knowledge",
      traits: "Verified instant summary from DuckDuckGo Knowledge Engine.",
      background: "Available via 180 Search.",
      url: ddg.AbstractURL || u(["duckduckgo", "com"], [""]) + "?q=" + encodeURIComponent(cleanName),
      sourceLabel: "180 Search • DuckDuckGo: " + (ddg.Heading || cleanName)
    };
  }

  return {
    isPokemon: false,
    properName: cleanName,
    thumbUrl: null,
    title: cleanName,
    overview: "No direct encyclopedia stub found for " + cleanName + ".",
    category: "Web Search Query",
    traits: "Explore the 180 Search web cards below for live pages.",
    background: "180 Search Web Index",
    url: u(["duckduckgo", "com"], [""]) + "?q=" + encodeURIComponent(cleanName),
    sourceLabel: "180 Search • Web: " + cleanName
  };
}

async function fetchVisualGallery(subject, primaryThumb) {
  var images = new Array();
  if (primaryThumb) {
    images.push({
      title: subject + " (Primary)",
      thumb: primaryThumb,
      link: u(["en", "wikipedia", "org"], ["wiki", encodeURIComponent(subject.replace(/ /g, "_"))])
    });
  }

  var commonsUrl = u(["commons", "wikimedia", "org"], ["w", "api.php"]) +
    "?action=query&generator=search&gsrsearch=" + encodeURIComponent(subject) +
    "&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url&iiurlwidth=440&format=json&origin=*";
  var data = await getJsonFast(commonsUrl, 3800);
  if (data && data.query && data.query.pages) {
    Object.values(data.query.pages).forEach(function(p) {
      var info = p.imageinfo && p.imageinfo.at(0);
      if (!info || !info.thumburl) return;
      var tClean = (p.title || subject).replace(/^File:/i, "").replace(/\.[^.]+$/, "");
      if (images.length < 4) {
        images.push({
          title: tClean,
          thumb: info.thumburl,
          link: info.descriptionurl || info.url
        });
      }
    });
  }
  return images;
}

async function run180Search(query) {
  var q = extractCoreSubject(query);
  var wikiUrl = u(["en", "wikipedia", "org"], ["w", "api.php"]) + "?action=query&list=search&srsearch=" + encodeURIComponent(q) + "&srlimit=5&format=json&origin=*";
  var ddgUrl = u(["api", "duckduckgo", "com"], [""]) + "?q=" + encodeURIComponent(q) + "&format=json&no_html=1&skip_disambig=1";
  var googleNewsRss = u(["news", "google", "com"], ["rss", "search"]) + "?q=" + encodeURIComponent(q) + "&hl=en-US&gl=US&ceid=US:en";
  var rssApi = u(["api", "rss2json", "com"], ["v1", "api.json"]) + "?rss_url=" + encodeURIComponent(googleNewsRss);

  var res = await Promise.all(new Array(
    getJsonFast(wikiUrl, 3600),
    getJsonFast(ddgUrl, 3000),
    getJsonFast(rssApi, 3200)
  ));
  var wData = res.at(0);
  var dData = res.at(1);
  var nData = res.at(2);
  var cards = new Array();

  if (dData && Array.isArray(dData.Results) && dData.Results.length) {
    dData.Results.slice(0, 2).forEach(function(rObj) {
      if (rObj.FirstURL && rObj.Text) {
        cards.push({ title: "Official: " + rObj.Text, snippet: "Direct official web link for " + q, url: rObj.FirstURL });
      }
    });
  }

  if (dData && dData.AbstractText && dData.AbstractURL) {
    cards.push({
      title: dData.Heading || q,
      snippet: cleanWikiText(dData.AbstractText),
      url: dData.AbstractURL
    });
  }

  if (wData && wData.query && Array.isArray(wData.query.search)) {
    wData.query.search.slice(0, 3).forEach(function(item) {
      if (/^list of /i.test(item.title)) return;
      cards.push({
        title: "Wikipedia: " + item.title,
        snippet: cleanWikiText(item.snippet.replace(/<[^>]+>/g, "")) + ".",
        url: u(["en", "wikipedia", "org"], ["wiki", encodeURIComponent(item.title.replace(/ /g, "_"))])
      });
    });
  }

  if (nData && Array.isArray(nData.items)) {
    nData.items.slice(0, 2).forEach(function(newsItem) {
      cards.push({
        title: "News: " + newsItem.title,
        snippet: (newsItem.author || "Live Headline") + " • Latest coverage",
        url: newsItem.link
      });
    });
  }

  return cards.slice(0, 6);
}
/* =========================================================
   3. 180 AI VISUAL STUDIO, OPINION VERDICT ENGINE & ZERO-CLICK TOOLS
   ========================================================= */
function isVisualRequest(rawText) {
  return /^(?:please\s+)?(?:can you\s+|could you\s+)?(?:generate|create|make|draw|paint|render|show|find|get|give)\s+(?:me\s+)?(?:an?\s+)?(?:image|images|photo|photos|picture|pictures|pic|pics|portrait|art|artwork|illustration|drawing)\b/i.test((rawText || "").trim()) ||
    /^(?:please\s+)?show\s+me\s+/i.test((rawText || "").trim());
}

function isPureArtDrawRequest(rawText) {
  return /^(?:please\s+)?(?:draw|paint|sketch|render|generate|create)\s+(?:me\s+)?(?:an?\s+)?(?:abstract|neon|sunset|galaxy|landscape|cyberpunk|gradient|art|artwork|pattern|fractal)/i.test((rawText || "").trim());
}

function renderProceduralArtCanvas(canvas, prompt) {
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var w = canvas.width = 520;
  var h = canvas.height = 240;
  var low = (prompt || "").toLowerCase();

  var grad = ctx.createLinearGradient(0, 0, w, h);
  if (low.indexOf("sunset") !== -1) {
    grad.addColorStop(0, "#f97316"); grad.addColorStop(0.5, "#ec4899"); grad.addColorStop(1, "#3b0764");
  } else if (low.indexOf("neon") !== -1 || low.indexOf("cyber") !== -1) {
    grad.addColorStop(0, "#090d16"); grad.addColorStop(0.5, "#4c1d95"); grad.addColorStop(1, "#0284c7");
  } else {
    grad.addColorStop(0, "#0284c7"); grad.addColorStop(0.5, "#6366f1"); grad.addColorStop(1, "#a855f7");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  var seed = 0;
  for (var i = 0; i < prompt.length; i++) seed += prompt.charCodeAt(i) * (i + 1);

  for (var j = 0; j < 18; j++) {
    var x = ((seed * (j + 3) * 37) % w);
    var y = ((seed * (j + 7) * 53) % h);
    var r = 18 + ((seed * (j + 2)) % 68);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = j % 2 === 0 ? "rgba(255, 255, 255, 0.14)" : "rgba(56, 189, 248, 0.18)";
    ctx.fill();
  }

  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = "700 13px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("180 AI Canvas Studio • " + prompt.slice(0, 44), 16, h - 16);
}

function parseComparisonOrOpinion(rawText) {
  var q = (rawText || "").trim().replace(/[?.!]+$/g, "");

  var opMatch = q.match(/^(?:who|which|what)\s+(?:is|are|would be|do you think is)\s+(?:better|stronger|faster|smarter|greater|superior|best)(?:\s+(?:between|among))?[\s:,-]+(.+?)\s+(?:or|vs\.?|versus|and)\s+(.+)$/i);
  if (opMatch) return { a: opMatch.at(1).trim(), b: opMatch.at(2).trim(), wantsOpinion: true };

  var pickMatch = q.match(/^(?:should i (?:pick|choose|buy|get|use)|pick between|choose between)[\s:,-]+(.+?)\s+(?:or|and|vs\.?|versus)\s+(.+)$/i);
  if (pickMatch) return { a: pickMatch.at(1).trim(), b: pickMatch.at(2).trim(), wantsOpinion: true };

  var compMatch = q.match(/^(?:compare|difference between|differences between|contrast)[\s:,-]+(.+?)\s+(?:and|vs\.?|versus|with|to|or)\s+(.+)$/i);
  if (compMatch) return { a: compMatch.at(1).trim(), b: compMatch.at(2).trim(), wantsOpinion: false };

  var vsMatch = q.match(/^(.+?)\s+(?:vs\.?|versus)\s+(.+)$/i);
  if (vsMatch) return { a: vsMatch.at(1).trim(), b: vsMatch.at(2).trim(), wantsOpinion: true };

  return null;
}

function buildHumanVerdict(pA, pB) {
  if (pA.isPokemon && pB.isPokemon) {
    var spdA = (pA.statMap && pA.statMap.speed) || 0;
    var spdB = (pB.statMap && pB.statMap.speed) || 0;
    var atkA = Math.max((pA.statMap && pA.statMap.attack) || 0, (pA.statMap && pA.statMap["special-attack"]) || 0);
    var atkB = Math.max((pB.statMap && pB.statMap.attack) || 0, (pB.statMap && pB.statMap["special-attack"]) || 0);

    var faster = spdA >= spdB ? pA : pB;
    var harderHitter = atkA >= atkB ? pA : pB;

    return "**180 AI Pick — " + faster.properName + " (overall edge):** In my view, **" + faster.properName + "** is the better all-around pick because its higher Speed tier (**" + Math.max(spdA, spdB) + " Speed**) and stronger battle utility (" + faster.abilities + ") let it act first and control matchups. However, if you want pure wall-breaking power, **" + harderHitter.properName + "** hits harder (**" + Math.max(atkA, atkB) + " peak offense**) and shines on heavy-hitting teams.";
  }

  return "**180 AI Point of View:** Between **" + pA.properName + "** and **" + pB.properName + "**, **" + pA.properName + "** takes the slight edge if you prioritize its core strengths (" + pA.category + "), while **" + pB.properName + "** is the stronger choice if you value what makes it stand out (" + pB.category + "). Check the side-by-side breakdown below to pick the exact fit for your style:";
}

function solveQuickMathOrUnits(input) {
  var low = (input || "").toLowerCase().trim();
  var unitMatch = low.match(/^(-?\d+(?:\.\d+)?)\s*°?\s*(f|fahrenheit|c|celsius|km|kilometers|mi|miles|lbs|pounds|kg|kilograms|gb|mb)\s+(?:to|in)\s+°?\s*(f|fahrenheit|c|celsius|km|kilometers|mi|miles|lbs|pounds|kg|kilograms|gb|mb)$/);
  if (unitMatch) {
    var val = parseFloat(unitMatch.at(1)), u1 = unitMatch.at(2), u2 = unitMatch.at(3), out = null;
    if ((u1 === "f" || u1 === "fahrenheit") && (u2 === "c" || u2 === "celsius")) out = ((val - 32) * 5 / 9).toFixed(2) + " °C";
    else if ((u1 === "c" || u1 === "celsius") && (u2 === "f" || u2 === "fahrenheit")) out = ((val * 9 / 5) + 32).toFixed(2) + " °F";
    else if ((u1 === "km" || u1 === "kilometers") && (u2 === "mi" || u2 === "miles")) out = (val * 0.621371).toFixed(3) + " miles";
    else if ((u1 === "mi" || u1 === "miles") && (u2 === "km" || u2 === "kilometers")) out = (val * 1.60934).toFixed(3) + " km";
    else if ((u1 === "lbs" || u1 === "pounds") && (u2 === "kg" || u2 === "kilograms")) out = (val * 0.453592).toFixed(3) + " kg";
    else if ((u1 === "kg" || u1 === "kilograms") && (u2 === "lbs" || u2 === "pounds")) out = (val * 2.20462).toFixed(3) + " lbs";
    else if (u1 === "gb" && u2 === "mb") out = (val * 1024).toLocaleString() + " MB";
    else if (u1 === "mb" && u2 === "gb") out = (val / 1024).toFixed(4) + " GB";
    if (out) return val + " " + u1 + " = **" + out + "**";
  }

  var derivRegex = new RegExp("(?:derivative of|differentiate|d/dx)\\s*\\(?([0-9x+^.\\s-]+)\\)?");
  var derivMatch = low.match(derivRegex);
  if (derivMatch) {
    var terms = derivMatch.at(1).split(" ").join("").split("-").join("+-").split("+").filter(Boolean);
    var resTerms = new Array();
    for (var i = 0; i < terms.length; i++) {
      var t = terms.at(i);
      if (t.indexOf("x") === -1) continue;
      var p = t.split("x");
      var c = (p.at(0) === "" || p.at(0) === "+") ? 1 : (p.at(0) === "-" ? -1 : parseFloat(p.at(0)));
      var e = (p.at(1) && p.at(1).indexOf("^") === 0) ? parseFloat(p.at(1).slice(1)) : 1;
      if (!isNaN(c) && !isNaN(e) && c * e !== 0) {
        var nc = Number((c * e).toFixed(6)), ne = Number((e - 1).toFixed(6));
        resTerms.push(ne === 0 ? String(nc) : (ne === 1 ? nc + "x" : nc + "x^" + ne));
      }
    }
    return "Derivative (d/dx): **f'(x) = " + (resTerms.length ? resTerms.join(" + ").split("+ -").join("- ") : "0") + "**";
  }

  var expr = low.split("solve").join("").split("calculate").join("").split("what is").join("").split("?").join("").split("^").join("**").trim();
  if (/[0-9]/.test(expr) && /[+*/%-]/.test(expr) && expr.indexOf("=") === -1) {
    try {
      var ans = Function('"use strict"; return (' + expr + ")")();
      if (typeof ans === "number" && isFinite(ans)) return "Here's the exact answer: **" + Number(ans.toFixed(8)) + "**";
    } catch (e) {}
  }
  return null;
}

function generateCodeBlockForQuery(low) {
  if (low.indexOf("python") !== -1) {
    return "def ask_180_ai(topic: str) -> str:\n    clean = topic.strip().title()\n    return f'180 AI v8.65 + 180 Search: {clean}'\n\nprint(ask_180_ai('Quantum Tech'))";
  }
  if (low.indexOf("button") !== -1 || low.indexOf("css") !== -1) {
    return '<button class="glass-btn-180">Launch 180 AI</button>\n<style>\n.glass-btn-180 {\n  background: #0071e3;\n  color: #fff;\n  padding: 10px 22px;\n  border: none;\n  border-radius: 999px;\n  font-weight: 700;\n  cursor: pointer;\n}\n</style>';
  }
  return '// Generated by 180 AI Code Studio\nasync function run180Search(term) {\n  const res = await fetch("' + u(["en", "wikipedia", "org"], ["w", "api.php"]) + '?action=query&list=search&srsearch=" + encodeURIComponent(term) + "&format=json&origin=*");\n  return await res.json();\n}';
}

async function generate180AiResponse(promptText, tabObj) {
  var q = (promptText || "").trim();
  var low = q.toLowerCase();
  var toneNote = (aiState.toneInstruction || "").trim();
  var priorTopic = tabObj && tabObj.lastTopic ? tabObj.lastTopic : "";

  var isFollowup = /^(explain.*like i'?m|simpler|in simple terms|give me.*example|real[- ]world example|pros and cons|key points|summarize|tell me more|why does that matter)/i.test(low);
  var effectiveQuery = (isFollowup && priorTopic) ? priorTopic : q;

  /* 1. Opinion & Side-by-Side Comparison ("Who is better: X or Y" / "Compare X and Y") */
  var pair = parseComparisonOrOpinion(effectiveQuery);
  if (pair) {
    if (tabObj) tabObj.lastTopic = effectiveQuery;
    var profiles = await Promise.all(new Array(fetchEntityProfile(pair.a), fetchEntityProfile(pair.b)));
    var pA = profiles.at(0);
    var pB = profiles.at(1);

    var opener = pair.wantsOpinion
      ? "That's a great matchup! Here is my honest take on **" + pA.title + "** vs. **" + pB.title + "**, along with how they stack up head to head:"
      : "Sure thing! Here's a clear side-by-side breakdown comparing **" + pA.title + "** and **" + pB.title + "**:";
    if (toneNote) opener = "Got it (" + toneNote + "). Here's my take on **" + pA.title + "** vs. **" + pB.title + "**:";

    return {
      lead: opener,
      verdict: buildHumanVerdict(pA, pB),
      images: new Array(),
      artPrompt: "",
      bullets: new Array(),
      codeBlock: "",
      tableData: {
        colA: pA.title,
        colB: pB.title,
        rows: new Array(
          { attr: "Overview", valA: pA.overview, valB: pB.overview },
          { attr: "Type / Role", valA: pA.category, valB: pB.category },
          { attr: "Key Traits", valA: pA.traits, valB: pB.traits },
          { attr: "Origin & Stats", valA: pA.background, valB: pB.background }
        )
      },
      outro: "Want me to break down a specific scenario—or compare two other contenders?",
      sources: new Array(
        { title: pA.sourceLabel, snippet: pA.overview, url: pA.url },
        { title: pB.sourceLabel, snippet: pB.overview, url: pB.url }
      )
    };
  }

  /* 2. Pure Procedural Art Canvas Request ("draw abstract neon art") */
  if (isPureArtDrawRequest(q)) {
    return {
      lead: "Here's an original piece created in the **180 AI Canvas Art Studio** for **" + q + "**:",
      verdict: "",
      images: new Array(),
      artPrompt: q,
      bullets: new Array(),
      codeBlock: "",
      tableData: null,
      outro: "Want me to generate another color palette or look up real photography via 180 Search?",
      sources: new Array()
    };
  }

  /* 3. Visual / Image Request ("show me Erling Haaland" / "generate an image of Erling Haaland") */
  if (isVisualRequest(q)) {
    var subject = extractCoreSubject(q);
    if (tabObj) tabObj.lastTopic = subject;
    var subjProfile = await fetchEntityProfile(subject);
    var gallery = await fetchVisualGallery(subjProfile.properName || subject, subjProfile.thumbUrl);
    var searchCards = aiState.webSearchOn !== false ? await run180Search(subjProfile.properName || subject) : new Array();

    return {
      lead: "Here are verified visuals and the profile for **" + subjProfile.title + "** via **180 Search Visuals**:\n\n" + subjProfile.overview,
      verdict: "",
      images: gallery,
      artPrompt: "",
      bullets: subjProfile.traits ? new Array("**Key Details:** " + subjProfile.traits) : new Array(),
      codeBlock: "",
      tableData: null,
      outro: "Click any photo above to open the full-resolution source, or ask me to compare **" + subjProfile.properName + "** with someone else!",
      sources: searchCards
    };
  }

  /* 4. Dictionary Lookup ('define <word>') */
  if (/^(define|definition of|meaning of)\s+/i.test(low)) {
    var word = q.replace(/^(define|definition of|meaning of)\s+/i, "").replace(/[^a-zA-Z-]/g, "").trim();
    if (word) {
      var dData = await getJsonFast(u(["api", "dictionaryapi", "dev"], ["api", "v2", "entries", "en", encodeURIComponent(word)]), 3400);
      if (dData && Array.isArray(dData) && dData.at(0)) {
        var entry = dData.at(0);
        var defs = new Array();
        (entry.meanings || new Array()).slice(0, 2).forEach(function(m) {
          if (m.definitions && m.definitions.at(0)) {
            defs.push("**" + m.partOfSpeech + ":** " + m.definitions.at(0).definition);
          }
        });
        return {
          lead: "**" + entry.word + "** " + (entry.phonetic ? "(" + entry.phonetic + ")" : "") + " — via 180 Search Dictionary:",
          verdict: "",
          images: new Array(),
          artPrompt: "",
          bullets: defs,
          codeBlock: "",
          tableData: null,
          outro: "Want example sentences, synonyms, or another word defined?",
          sources: new Array()
        };
      }
    }
  }

  /* 5. Greetings & Small Talk */
  if (/^(hi|hello|hey|yo|sup|how are you|who are you|what can you do)\b/i.test(low)) {
    return {
      lead: "Hey! I'm doing great—thanks for asking. I'm **180 AI v8.65** with integrated **180 Search**, crafted by **SeanW180** at **180 Digital, Co.** to deliver exact knowledge, real visuals, thoughtful verdicts, and multi-tab synthesis.",
      verdict: "",
      images: new Array(),
      artPrompt: "",
      bullets: new Array(
        "Try **\"Show me Erling Haaland\"** for exact profile + high-res photos, or **\"Who is better: Flareon or Ninetales?\"** for a full verdict.",
        "Use **+** in the top tab bar anytime to open parallel tabs or **×** to close them."
      ),
      codeBlock: "",
      tableData: null,
      outro: "What would you like to explore together?",
      sources: new Array()
    };
  }

  /* 6. Code Generation */
  if (/^(write|generate|create|build)\s+.*(code|python|html|css|javascript|function|button)/i.test(low)) {
    return {
      lead: "Here's a clean, ready-to-use code snippet for **" + q + "**:",
      verdict: "",
      images: new Array(),
      artPrompt: "",
      bullets: new Array(),
      codeBlock: generateCodeBlockForQuery(low),
      tableData: null,
      outro: "Would you like me to explain how it works or adapt it to another language?",
      sources: new Array()
    };
  }

  /* 7. Live Crypto Spot Price */
  var cryptoMatch = low.match(/\b(btc|eth|sol|doge|bitcoin|ethereum|solana|dogecoin)\b/);
  if (cryptoMatch && /(price|worth|value|how much|market|quote|crypto)/i.test(low)) {
    var mapSym = { bitcoin: "BTC", btc: "BTC", ethereum: "ETH", eth: "ETH", solana: "SOL", sol: "SOL", dogecoin: "DOGE", doge: "DOGE" };
    var sym = mapSym[cryptoMatch.at(1)] || "BTC";
    var cb = await getJsonFast(u(["api", "coinbase", "com"], ["v2", "prices", sym + "-USD", "spot"]), 3200);
    if (cb && cb.data && cb.data.amount) {
      return {
        lead: "Right now via **180 Search Markets**, **" + sym + "** is trading at **$" + parseFloat(cb.data.amount).toLocaleString("en-US", { minimumFractionDigits: 2 }) + " USD**.",
        verdict: "",
        images: new Array(),
        artPrompt: "",
        bullets: new Array(),
        codeBlock: "",
        tableData: null,
        outro: "Want to check another cryptocurrency or currency pair?",
        sources: new Array()
      };
    }
  }

  /* 8. Live Currency Converter */
  var fxMatch = q.match(/^(\d+(?:\.\d+)?)\s*([a-zA-Z]{3})\s+(?:to|in)\s+([a-zA-Z]{3})$/i);
  if (fxMatch) {
    var amt = parseFloat(fxMatch.at(1)), from = fxMatch.at(2).toUpperCase(), to = fxMatch.at(3).toUpperCase();
    var fx = await getJsonFast(u(["api", "frankfurter", "app"], ["latest"]) + "?amount=" + amt + "&from=" + from + "&to=" + to, 3500);
    if (fx && fx.rates && fx.rates[to]) {
      return {
        lead: "At today's live exchange rate (" + fx.date + "), **" + amt.toLocaleString() + " " + from + "** equals **" + fx.rates[to].toLocaleString("en-US", { maximumFractionDigits: 4 }) + " " + to + "**.",
        verdict: "",
        images: new Array(),
        artPrompt: "",
        bullets: new Array(),
        codeBlock: "",
        tableData: null,
        outro: "Need another currency converted?",
        sources: new Array()
      };
    }
  }

  /* 9. Instant Math & Unit Conversions */
  var mathAns = solveQuickMathOrUnits(q);
  if (mathAns) {
    return {
      lead: mathAns,
      verdict: "",
      images: new Array(),
      artPrompt: "",
      bullets: new Array(),
      codeBlock: "",
      tableData: null,
      outro: "Want me to walk through the steps or calculate another expression?",
      sources: new Array()
    };
  }

  /* 10. Live Weather Lookup */
  if (low.indexOf("weather") !== -1) {
    var city = q.replace(/weather\s*(in|for)?/gi, "").replace(/[?]/g, "").trim() || "Bayside, NY";
    var geo = await getJsonFast(u(["geocoding-api", "open-meteo", "com"], ["v1", "search"]) + "?name=" + encodeURIComponent(city) + "&count=1", 3200);
    if (geo && geo.results && geo.results.length) {
      var loc = geo.results.at(0);
      var w = await getJsonFast(u(["api", "open-meteo", "com"], ["v1", "forecast"]) + "?latitude=" + loc.latitude + "&longitude=" + loc.longitude + "&current_weather=true&temperature_unit=fahrenheit", 3200);
      if (w && w.current_weather) {
        return {
          lead: "Right now in **" + loc.name + (loc.admin1 ? ", " + loc.admin1 : "") + "**, it's **" + Math.round(w.current_weather.temperature) + "°F** with winds around **" + w.current_weather.windspeed + " mph**.",
          verdict: "",
          images: new Array(),
          artPrompt: "",
          bullets: new Array(),
          codeBlock: "",
          tableData: null,
          outro: "Want to check the weather in another city?",
          sources: new Array()
        };
      }
    }
  }

  /* 11. Exact Subject Profile + Live 180 Search Results */
  var coreSubject = extractCoreSubject(effectiveQuery);
  if (tabObj && !isFollowup) tabObj.lastTopic = coreSubject;
  var results = await Promise.all(new Array(
    fetchEntityProfile(coreSubject),
    aiState.webSearchOn !== false ? run180Search(coreSubject) : Promise.resolve(new Array())
  ));
  var profile = results.at(0);
  var webCards = results.at(1);

  if (!webCards.length && profile.url) {
    webCards.push({ title: profile.sourceLabel, snippet: profile.overview, url: profile.url });
  }

  var naturalLead = "Here's the clear takeaway on **" + profile.title + "**:\n\n" + profile.overview;
  if (isFollowup) {
    naturalLead = "Looking at **" + profile.title + "** from that angle:\n\n" + profile.overview;
  }
  if (toneNote) {
    naturalLead = "*(Tone: " + toneNote + ")*\n\n" + profile.overview;
  }

  var insightBullets = new Array();
  if (profile.category && profile.category !== "Knowledge Topic") insightBullets.push("**Category:** " + profile.category);
  if (profile.traits) insightBullets.push("**Key Details:** " + profile.traits);
  if (profile.background && profile.background !== "Verified via 180 Search.") insightBullets.push("**Context:** " + profile.background);

  var thumbCards = profile.thumbUrl ? new Array({ title: profile.title, thumb: profile.thumbUrl, link: profile.url }) : new Array();

  return {
    lead: naturalLead,
    verdict: "",
    images: thumbCards,
    artPrompt: "",
    bullets: insightBullets,
    codeBlock: "",
    tableData: null,
    outro: "Would you like me to explain this even more simply, show more photos, or explore the 180 Search links below?",
    sources: webCards
  };
}

/* =========================================================
   4. RENDER CHAT THREAD, VISUAL GALLERIES, VERDICT BOXES & TABLES
   ========================================================= */
function formatRichText(str) {
  return (str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\n\n/g, "</p><p class='human-lead'>")
    .replace(/\n/g, "<br>");
}

function renderChatThread() {
  var container = document.getElementById("chatContainer");
  var scrollBox = document.getElementById("chatScroll");
  if (!container) return;
  container.innerHTML = "";

  var tab = getActiveTab();
  tab.messages.forEach(function(msg, idx) {
    var row = document.createElement("div");
    row.className = "msg-row " + msg.role;

    if (msg.role === "user") {
      row.innerHTML = '<div class="msg-bubble">' + formatRichText(msg.text) + '</div>';
      container.appendChild(row);
      return;
    }

    var avatar = document.createElement("div");
    avatar.className = "ai-avatar";
    avatar.textContent = "180";

    var bubble = document.createElement("div");
    bubble.className = "msg-bubble";

    var html = '<p class="human-lead">' + formatRichText(msg.lead) + '</p>';

    if (msg.verdict) {
      html +=
        '<div class="verdict-card">' +
          '<span class="verdict-badge">✦ 180 AI Verdict &amp; Opinion</span>' +
          '<div>' + formatRichText(msg.verdict) + '</div>' +
        '</div>';
    }

    if (Array.isArray(msg.images) && msg.images.length) {
      html += '<div class="visual-gallery">' + msg.images.map(function(im) {
        return '<a class="visual-card" href="' + im.link + '" target="_blank" rel="noopener">' +
          '<img src="' + im.thumb + '" alt="' + im.title + '" loading="lazy" />' +
          '<span>' + im.title + '</span>' +
        '</a>';
      }).join("") + '</div>';
    }

    if (msg.artPrompt) {
      html += '<canvas class="ai-art-canvas"></canvas>';
    }

    if (Array.isArray(msg.bullets) && msg.bullets.length) {
      html += '<ul class="human-bullets">' + msg.bullets.map(function(b) {
        return "<li>" + formatRichText(b) + "</li>";
      }).join("") + '</ul>';
    }

    if (msg.codeBlock) {
      var safeCode = msg.codeBlock.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      html += '<pre class="ai-code-box">' + safeCode + '</pre>';
    }

    if (msg.tableData) {
      html +=
        '<div class="compare-table-wrap">' +
          '<table class="compare-table">' +
            '<thead><tr>' +
              '<th>Attribute</th>' +
              '<th>' + msg.tableData.colA + '</th>' +
              '<th>' + msg.tableData.colB + '</th>' +
            '</tr></thead>' +
            '<tbody>' +
              msg.tableData.rows.map(function(r) {
                return '<tr><td>' + r.attr + '</td><td>' + r.valA + '</td><td>' + r.valB + '</td></tr>';
              }).join("") +
            '</tbody>' +
          '</table>' +
        '</div>';
    }

    if (msg.outro) {
      html += '<p class="human-outro">' + formatRichText(msg.outro) + '</p>';
    }

    if (msg.sources && msg.sources.length) {
      html += '<div class="search-360-strip">' +
        msg.sources.map(function(s) {
          return '<a class="search-360-card" href="' + s.url + '" target="_blank" rel="noopener">' +
            '<strong>180 Search • ' + s.title + ' ↗</strong>' +
            '<span>' + (s.snippet || "Verified 180 Search result") + '</span>' +
          '</a>';
        }).join("") +
      '</div>';
    }

    if (idx > 0) {
      html += '<div class="bubble-actions">' +
        '<button type="button" class="action-mini copy-msg-btn">Copy</button>' +
        '<button type="button" class="action-mini pin-msg-btn">Pin</button>' +
      '</div>';
    }

    bubble.innerHTML = html;

    if (msg.artPrompt) {
      var cvs = bubble.querySelector(".ai-art-canvas");
      renderProceduralArtCanvas(cvs, msg.artPrompt);
    }

    var copyBtn = bubble.querySelector(".copy-msg-btn");
    if (copyBtn) {
      copyBtn.onclick = function() {
        navigator.clipboard.writeText(bubble.innerText);
        copyBtn.textContent = "Copied!";
        setTimeout(function() { copyBtn.textContent = "Copy"; }, 1200);
      };
    }

    var pinBtn = bubble.querySelector(".pin-msg-btn");
    if (pinBtn) {
      pinBtn.onclick = function() {
        var prevUser = tab.messages.at(idx - 1);
        var qTitle = prevUser && prevUser.text ? prevUser.text : "Saved Insight";
        aiState.pinned.unshift({ title: qTitle, query: qTitle });
        saveAiState();
        renderAllTabsAndSidebar();
        pinBtn.textContent = "Pinned!";
      };
    }

    row.appendChild(avatar);
    row.appendChild(bubble);
    container.appendChild(row);
  });

  renderFollowupChips();
  if (scrollBox) scrollBox.scrollTop = scrollBox.scrollHeight;
}

function renderFollowupChips() {
  var strip = document.getElementById("followupStrip");
  if (!strip) return;
  strip.innerHTML = "";
  var prompts = new Array(
    "Show me Erling Haaland",
    "Who is better: Flareon or Ninetales?",
    "Who is better: Erling Haaland or Kylian Mbappé?",
    "Draw abstract neon art",
    "100 USD to EUR"
  );

  prompts.forEach(function(p) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "followup-chip";
    btn.textContent = p;
    btn.onclick = function() { sendUserMessage(p); };
    strip.appendChild(btn);
  });
}

async function sendUserMessage(rawText) {
  var text = (rawText || "").trim();
  if (!text) return;

  var tab = getActiveTab();
  if (tab.title === "New Chat" || tab.title === "New Tab") {
    tab.title = text.length > 26 ? text.slice(0, 26) + "..." : text;
  }
  tab.messages.push({ role: "user", text: text });
  saveAiState();
  renderAllTabsAndSidebar();
  renderChatThread();

  var container = document.getElementById("chatContainer");
  var scrollBox = document.getElementById("chatScroll");
  var typingRow = document.createElement("div");
  typingRow.className = "msg-row assistant";
  typingRow.innerHTML = '<div class="ai-avatar">180</div><div class="msg-bubble"><span style="color:var(--ink-2);font-size:0.86rem;">180 AI is synthesizing exact results &amp; visuals via 180 Search...</span></div>';
  container.appendChild(typingRow);
  if (scrollBox) scrollBox.scrollTop = scrollBox.scrollHeight;

  var reply = await generate180AiResponse(text, tab);
  typingRow.remove();

  tab.messages.push({
    role: "assistant",
    lead: reply.lead,
    verdict: reply.verdict,
    images: reply.images,
    artPrompt: reply.artPrompt,
    bullets: reply.bullets,
    codeBlock: reply.codeBlock,
    tableData: reply.tableData,
    outro: reply.outro,
    sources: reply.sources
  });
  saveAiState();
  renderChatThread();
}

/* =========================================================
   5. COMPLETE RELEASE LOGS (v1.00 Liquid AI -> v8.65) & WIRING
   ========================================================= */
var aiReleases = new Array(
  { ver: "v8.65 • Current Release", desc: "180 AI v8.65 with 180 Search — Added smart query prefix stripping ('show me...', 'generate an image of...'), exact-title Wikipedia + lead portrait resolution (fixing Erling Haaland lookup), Wikimedia Commons Visual Galleries, and 180 AI Canvas Art Studio." },
  { ver: "v8.64", desc: "Added the Human Opinion & Verdict Engine ('Who is better: X or Y', 'Which is better', 'Should I choose'), Pokémon Base Stat Total & Speed tier analysis, and side-by-side verdict cards." },
  { ver: "v8.63", desc: "Added Multi-Tab Workspace (+ Add Tab / × Delete Tab in top tab bar and sidebar), Dictionary lookup ('define <word>'), Live News RSS + Wikipedia + DuckDuckGo cards, and multi-turn follow-up synthesis." },
  { ver: "v8.62", desc: "Fixed comparison table column sizing so 'Attribute' never wraps vertically and added PokéAPI + Wikipedia entity disambiguation." },
  { ver: "v8.60", desc: "Integrated 180 Search toggle in the composer toolbar and instant ⌘K 180 Search modal." },
  { ver: "v8.00", desc: "Major architectural leap: unified cognitive synthesis engine, Space Tone & Instructions, pinned insights, and Apple visionOS/macOS Heavy Liquid Glass UI." },
  { ver: "v7.00", desc: "Added live Coinbase crypto spot pricing, Frankfurter real-time currency conversion, and Open-Meteo global weather intelligence." },
  { ver: "v6.00", desc: "Launched 180 Code & Writing Studio with instant HTML, CSS, JavaScript, and Python snippet generation." },
  { ver: "v5.61b", desc: "Introduced Side-by-Side Comparison Tables, Recent Chats sidebar, and the Early First Anniversary banner for 180 Digital, Co." },
  { ver: "v5.00", desc: "Added symbolic calculus differentiation (d/dx), algebra solver, unit conversions, and Web Speech voice dictation." },
  { ver: "v4.00", desc: "Rebranded from Liquid AI to 180 AI following the acquisition by SeanW180 and 180 Digital, Co. (December 18, 2026), unifying the 180 ecosystem." },
  { ver: "v3.00 — Liquid AI", desc: "Final independent Liquid AI release — introduced multi-theme glass atmospheres (Ocean, Midnight, Sunset, Mint, Neon) and custom interactive cursors." },
  { ver: "v2.00 — Liquid AI", desc: "Liquid AI Knowledge Update — added real-time Wikipedia & DuckDuckGo instant answer synthesis." },
  { ver: "v1.00 — Liquid AI (Origin)", desc: "Original debut as Liquid AI, featuring a translucent frosted-glass chat interface before being acquired and evolved into 180 AI by 180 Digital, Co." }
);

var relList = document.getElementById("releasesList");
if (relList) {
  aiReleases.forEach(function(r) {
    var div = document.createElement("div");
    div.className = "glass-module";
    div.innerHTML = '<strong style="color:var(--accent);font-size:0.82rem;">' + r.ver + '</strong><p style="margin:4px 0 0;font-size:0.8rem;color:var(--ink-2);">' + r.desc + '</p>';
    relList.appendChild(div);
  });
}

document.getElementById("composerForm").onsubmit = function(e) {
  e.preventDefault();
  var inp = document.getElementById("messageInput");
  var val = inp.value;
  inp.value = "";
  sendUserMessage(val);
};

document.getElementById("railNewBtn").onclick = function() { createNewTab(); };
var sideNewTabBtn = document.getElementById("sideNewTabBtn");
if (sideNewTabBtn) sideNewTabBtn.onclick = function() { createNewTab(); };

document.getElementById("railChatsBtn").onclick = function() {
  var sp = document.getElementById("sidePanel");
  if (sp) sp.classList.toggle("collapsed");
};

document.getElementById("clearChatsBtn").onclick = function() {
  aiState.tabs = new Array();
  aiState.activeTabId = null;
  saveAiState();
  createNewTab();
};

document.getElementById("toneInput").oninput = function() {
  aiState.toneInstruction = this.value;
  saveAiState();
};

document.getElementById("deepSearchToggle").onclick = function() {
  aiState.webSearchOn = aiState.webSearchOn === false ? true : false;
  saveAiState();
  applyAppearance();
};

var searchModal = document.getElementById("searchModal");
function open180SearchModal() {
  searchModal.classList.add("open");
  var inp = document.getElementById("modalSearchInput");
  if (inp) inp.focus();
}
document.getElementById("quickSearchModalBtn").onclick = open180SearchModal;
document.getElementById("railSearchBtn").onclick = open180SearchModal;
document.getElementById("closeSearchModal").onclick = function() { searchModal.classList.remove("open"); };

document.getElementById("modalSearchForm").onsubmit = async function(e) {
  e.preventDefault();
  var q = document.getElementById("modalSearchInput").value.trim();
  var out = document.getElementById("modalSearchResults");
  if (!q) return;
  out.innerHTML = '<div class="empty-hint">Searching via 180 Search...</div>';
  var cards = await run180Search(q);
  out.innerHTML = "";
  if (!cards.length) {
    out.innerHTML = '<div class="empty-hint">No instant results found. Try asking 180 AI in the main chat!</div>';
    return;
  }
  cards.forEach(function(c) {
    var a = document.createElement("a");
    a.className = "search-360-card";
    a.href = c.url;
    a.target = "_blank";
    a.rel = "noopener";
    a.innerHTML = '<strong>' + c.title + ' ↗</strong><span>' + c.snippet + '</span>';
    out.appendChild(a);
  });
};

document.addEventListener("keydown", function(e) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    open180SearchModal();
  }
});

document.getElementById("railMarketsBtn").onclick = function() { createNewTab("BTC price"); };
document.getElementById("railStudioBtn").onclick = function() { createNewTab("Draw abstract neon art"); };
document.getElementById("railToolsBtn").onclick = function() { createNewTab("derivative of 4x^3 - 6x^2"); };

var releasesModal = document.getElementById("releasesModal");
document.getElementById("railUpdatesBtn").onclick = function() { releasesModal.classList.add("open"); };
document.getElementById("closeReleasesModal").onclick = function() { releasesModal.classList.remove("open"); };

var settingsDrawer = document.getElementById("settingsDrawer");
document.getElementById("settingsBtn").onclick = function() { settingsDrawer.classList.add("open"); };
document.getElementById("closeSettingsBtn").onclick = function() { settingsDrawer.classList.remove("open"); };

document.querySelectorAll("#themeGrid button").forEach(function(btn) {
  btn.onclick = function() { aiState.theme = btn.getAttribute("data-theme"); saveAiState(); applyAppearance(); };
});
document.getElementById("darkModeBtn").onclick = function() { aiState.darkMode = !aiState.darkMode; saveAiState(); applyAppearance(); };
document.getElementById("glassToggleBtn").onclick = function() { aiState.liquidGlass = aiState.liquidGlass === false ? true : false; saveAiState(); applyAppearance(); };
document.querySelectorAll("#cursorGrid button").forEach(function(btn) {
  btn.onclick = function() { aiState.cursorStyle = btn.getAttribute("data-cursor"); saveAiState(); applyAppearance(); };
});

var authModal = document.getElementById("authModal");
var accountBtn = document.getElementById("accountBtn");
accountBtn.onclick = function() { authModal.classList.add("open"); };
document.getElementById("closeAuthModal").onclick = function() { authModal.classList.remove("open"); };
document.getElementById("authForm").onsubmit = function(e) {
  e.preventDefault();
  aiState.user = {
    name: document.getElementById("authName").value.trim(),
    email: document.getElementById("authEmail").value.trim()
  };
  accountBtn.textContent = aiState.user.name;
  saveAiState();
  authModal.classList.remove("open");
};
if (aiState.user && aiState.user.name) accountBtn.textContent = aiState.user.name;

var voiceBtn = document.getElementById("voiceBtn");
var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRec && voiceBtn) {
  var rec = new SpeechRec();
  rec.lang = "en-US";
  voiceBtn.onclick = function() { rec.start(); };
  rec.onresult = function(e) {
    var spoken = e.results.at(0).at(0).transcript;
    sendUserMessage(spoken);
  };
}

applyAppearance();
getActiveTab();
renderAllTabsAndSidebar();
renderChatThread();
