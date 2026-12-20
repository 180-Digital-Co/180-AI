var STORAGE_KEY = "180_ai_v873_modern";

var aiState = {
  theme: "theme-dark",
  cursorStyle: "default",
  webSearchOn: true,
  toneInstruction: "",
  user: null,
  activeTabId: null,
  tabs: new Array(),
  saved: new Array(),
  pendingAttachment: null
};

try {
  var rawSaved = localStorage.getItem(STORAGE_KEY);
  if (rawSaved) {
    var parsed = JSON.parse(rawSaved);
    if (parsed && parsed.user && parsed.user.email) {
      aiState = Object.assign(aiState, parsed);
      aiState.pendingAttachment = null;
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }
} catch (e) {}

function saveAiState() {
  try {
    if (aiState.user && aiState.user.email) {
      var payload = {
        theme: aiState.theme,
        cursorStyle: aiState.cursorStyle,
        webSearchOn: aiState.webSearchOn,
        toneInstruction: aiState.toneInstruction,
        user: aiState.user,
        activeTabId: aiState.activeTabId,
        tabs: aiState.tabs,
        saved: aiState.saved
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch (e) {}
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

function cleanCategoryLabel(desc) {
  return (desc || "")
    .replace(/\s*\([^)]*\)/g, "")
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
   1. ACCOUNT UI, APPEARANCE, ATTACHMENTS & TAB MANAGEMENT
   ========================================================= */
function getInitials(name) {
  var parts = (name || "U").trim().split(/\s+/);
  if (parts.length >= 2) return (parts.at(0).charAt(0) + parts.at(1).charAt(0)).toUpperCase();
  return (name || "U").slice(0, 2).toUpperCase();
}

function syncAccountUI() {
  var signedIn = Boolean(aiState.user && aiState.user.email);
  var acctBtn = document.getElementById("accountBtn");
  var guestHint = document.getElementById("guestSessionHint");
  var syncCard = document.getElementById("syncStatusCard");

  if (acctBtn) {
    if (signedIn) {
      acctBtn.innerHTML = '<span class="acct-dot">' + getInitials(aiState.user.name) + '</span><span>' + aiState.user.name + '</span>';
    } else {
      acctBtn.textContent = "Sign in";
    }
  }

  if (guestHint) {
    guestHint.textContent = signedIn
      ? "Signed in as " + aiState.user.email + " — tabs and saved items sync automatically."
      : "Guest session — tabs are temporary until you sign in.";
  }

  if (syncCard) {
    if (signedIn) {
      syncCard.innerHTML = '<span>Signed in as <strong>' + aiState.user.name + '</strong> (' + aiState.user.email + '). Tabs are saved automatically.</span>';
    } else {
      syncCard.innerHTML = '<span>Not signed in. Tabs will clear when you close or refresh.</span><button type="button" id="drawerSignInLink" class="link-btn">Sign in to sync</button>';
      var link = document.getElementById("drawerSignInLink");
      if (link) {
        link.onclick = function() {
          document.getElementById("historyDrawer").classList.remove("open");
          openAccountModal();
        };
      }
    }
  }
}

function openAccountModal() {
  var modal = document.getElementById("authModal");
  var form = document.getElementById("authForm");
  var prof = document.getElementById("accountProfileView");
  var heading = document.getElementById("authModalHeading");
  var signedIn = Boolean(aiState.user && aiState.user.email);

  if (signedIn) {
    if (heading) heading.textContent = "180 Account";
    if (form) form.style.display = "none";
    if (prof) prof.style.display = "flex";
    document.getElementById("profileAvatarInitials").textContent = getInitials(aiState.user.name);
    document.getElementById("profileDisplayName").textContent = aiState.user.name;
    document.getElementById("profileDisplayEmail").textContent = aiState.user.email;
    document.getElementById("profileTabCount").textContent = String(aiState.tabs.length);
    document.getElementById("profileSavedCount").textContent = String(aiState.saved.length);
  } else {
    if (heading) heading.textContent = "Sign in to 180 Account";
    if (form) form.style.display = "flex";
    if (prof) prof.style.display = "none";
  }
  modal.classList.add("open");
}

function applyAppearance() {
  new Array("theme-dark", "theme-light", "theme-warm").forEach(function(t) {
    document.body.classList.remove(t);
  });
  document.body.classList.add(aiState.theme || "theme-dark");

  document.querySelectorAll("#themeGrid button").forEach(function(b) {
    b.classList.toggle("active", b.getAttribute("data-theme") === aiState.theme);
  });

  var toneInp = document.getElementById("toneInput");
  if (toneInp && document.activeElement !== toneInp) toneInp.value = aiState.toneInstruction || "";

  var on = aiState.webSearchOn !== false;
  var c1 = document.getElementById("homeWebCheck");
  var c2 = document.getElementById("resultsWebCheck");
  if (c1) c1.checked = on;
  if (c2) c2.checked = on;

  syncAccountUI();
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
  if (style === "dot") { cur.style.width = "10px"; cur.style.height = "10px"; cur.style.background = "var(--accent)"; }
  else if (style === "ring") { cur.style.width = "24px"; cur.style.height = "24px"; cur.style.border = "2px solid var(--accent)"; }
}

document.addEventListener("mousemove", function(e) {
  var cur = document.getElementById("customCursor");
  if (cur && cur.style.display === "block") { cur.style.left = e.clientX + "px"; cur.style.top = e.clientY + "px"; }
});

function renderAttachmentChips() {
  var att = aiState.pendingAttachment;
  new Array("homeAttachmentChip", "resultsAttachmentChip").forEach(function(id) {
    var box = document.getElementById(id);
    if (!box) return;
    if (!att) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    box.hidden = false;
    box.innerHTML = '<span>Attached: <strong>' + att.name + '</strong></span><button type="button" title="Remove attachment">&times;</button>';
    box.querySelector("button").onclick = function() {
      aiState.pendingAttachment = null;
      renderAttachmentChips();
    };
  });
}

function createNewTab(initialQuery) {
  var fresh = {
    id: "tab_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    title: "New tab",
    lastTopic: "",
    lastContextText: "",
    entries: new Array()
  };
  aiState.tabs.push(fresh);
  aiState.activeTabId = fresh.id;
  saveAiState();
  renderTabsAndDrawers();
  renderActiveStage();
  if (initialQuery) executeSearchQuery(initialQuery);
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
  renderTabsAndDrawers();
  renderActiveStage();
}

function getActiveTab() {
  if (!Array.isArray(aiState.tabs)) aiState.tabs = new Array();
  var found = aiState.tabs.find(function(t) { return t.id === aiState.activeTabId; });
  if (!found) found = createNewTab();
  return found;
}

function renderTabsAndDrawers() {
  var activeTab = getActiveTab();
  var isEmpty = !activeTab.entries || !activeTab.entries.length;
  document.body.classList.toggle("is-empty", isEmpty);

  var titleLbl = document.getElementById("activeTabTitleLabel");
  if (titleLbl) titleLbl.textContent = isEmpty ? "Workspace" : activeTab.title;

  var countBadge = document.getElementById("tabCountBadge");
  if (countBadge) countBadge.textContent = String(aiState.tabs.length);

  var drawerTabs = document.getElementById("drawerTabsList");
  if (drawerTabs) {
    drawerTabs.innerHTML = "";
    aiState.tabs.forEach(function(tab) {
      var row = document.createElement("div");
      row.className = "history-row" + (tab.id === aiState.activeTabId ? " active" : "");

      var titleSpan = document.createElement("span");
      titleSpan.className = "history-title";
      titleSpan.textContent = tab.title;
      titleSpan.onclick = function() {
        aiState.activeTabId = tab.id;
        saveAiState();
        renderTabsAndDrawers();
        renderActiveStage();
        document.getElementById("historyDrawer").classList.remove("open");
      };

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "history-del";
      delBtn.innerHTML = "&times;";
      delBtn.onclick = function(e) {
        e.stopPropagation();
        deleteTabById(tab.id);
      };

      row.appendChild(titleSpan);
      row.appendChild(delBtn);
      drawerTabs.appendChild(row);
    });
  }

  var savedList = document.getElementById("drawerSavedList");
  if (savedList) {
    savedList.innerHTML = "";
    if (!Array.isArray(aiState.saved) || !aiState.saved.length) {
      savedList.innerHTML = '<div class="muted-note">No saved items</div>';
    } else {
      aiState.saved.forEach(function(item, idx) {
        var row = document.createElement("div");
        row.className = "history-row";

        var span = document.createElement("span");
        span.className = "history-title";
        span.textContent = item.title;
        span.onclick = function() {
          document.getElementById("historyDrawer").classList.remove("open");
          executeSearchQuery(item.query);
        };

        var del = document.createElement("button");
        del.type = "button";
        del.className = "history-del";
        del.innerHTML = "&times;";
        del.onclick = function(e) {
          e.stopPropagation();
          aiState.saved.splice(idx, 1);
          saveAiState();
          renderTabsAndDrawers();
        };

        row.appendChild(span);
        row.appendChild(del);
        savedList.appendChild(row);
      });
    }
  }
}

/* =========================================================
   2. ENTITY PROFILE, VISUALS & MULTI-ENGINE 180 SEARCH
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
        fullExtract: flavor + " Abilities: " + abilities + ". " + statsSummary,
        category: types + "-type Pokémon (" + genLabel + ")",
        traits: "Abilities: " + abilities + " | Height: " + (pokeData.height / 10) + "m, Weight: " + (pokeData.weight / 10) + "kg",
        background: "Evolves from: " + evoFrom + " • " + statsSummary,
        url: u(["bulbapedia", "bulbagarden", "net"], ["wiki", properName + "_(Pok%C3%A9mon)"]),
        sourceLabel: "Bulbapedia — " + properName
      };
    }
  }

  var titleCaseGuess = cleanName.replace(/\b\w/g, function(c) { return c.toUpperCase(); });
  var exactUrl = u(["en", "wikipedia", "org"], ["w", "api.php"]) + "?action=query&titles=" + encodeURIComponent(titleCaseGuess) + "&redirects=1&prop=extracts|description|pageimages&pithumbsize=420&exchars=2200&explaintext=true&format=json&origin=*";
  var exactData = await getJsonFast(exactUrl, 3400);
  if (exactData && exactData.query && exactData.query.pages) {
    var firstKey = Object.keys(exactData.query.pages).at(0);
    var exactPage = exactData.query.pages[firstKey];
    if (firstKey !== "-1" && exactPage && exactPage.extract && !/may refer to:/i.test(exactPage.extract.slice(0, 140))) {
      var cleanedExact = cleanWikiText(exactPage.extract);
      var eSents = cleanedExact.split(". ").filter(function(s) { return s.length > 22; });
      var cleanCat = cleanCategoryLabel(exactPage.description);
      return {
        isPokemon: false,
        properName: exactPage.title,
        thumbUrl: exactPage.thumbnail ? exactPage.thumbnail.source : null,
        title: exactPage.title,
        overview: eSents.at(0) ? (eSents.at(0).endsWith(".") ? eSents.at(0) : eSents.at(0) + ".") : cleanName,
        fullExtract: cleanedExact,
        category: cleanCat ? cleanCat.charAt(0).toUpperCase() + cleanCat.slice(1) : "Topic",
        traits: eSents.at(1) ? (eSents.at(1).endsWith(".") ? eSents.at(1) : eSents.at(1) + ".") : "Documented subject.",
        background: eSents.at(2) ? (eSents.at(2).endsWith(".") ? eSents.at(2) : eSents.at(2) + ".") : "Verified via 180 Search.",
        url: u(["en", "wikipedia", "org"], ["wiki", encodeURIComponent(exactPage.title.replace(/ /g, "_"))]),
        sourceLabel: "Wikipedia — " + exactPage.title
      };
    }
  }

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
    var pUrl = u(["en", "wikipedia", "org"], ["w", "api.php"]) + "?action=query&titles=" + encodeURIComponent(bestTitle) + "&redirects=1&prop=extracts|description|pageimages&pithumbsize=420&exchars=2200&explaintext=true&format=json&origin=*";
    var pData = await getJsonFast(pUrl, 3600);
    if (pData && pData.query && pData.query.pages) {
      var page = pData.query.pages[Object.keys(pData.query.pages).at(0)];
      if (page && page.extract) {
        var cleaned = cleanWikiText(page.extract);
        var sents = cleaned.split(". ").filter(function(s) { return s.length > 22; });
        var cCat = cleanCategoryLabel(page.description);
        return {
          isPokemon: false,
          properName: page.title,
          thumbUrl: page.thumbnail ? page.thumbnail.source : null,
          title: page.title,
          overview: sents.at(0) ? (sents.at(0).endsWith(".") ? sents.at(0) : sents.at(0) + ".") : cleanName,
          fullExtract: cleaned,
          category: cCat ? cCat.charAt(0).toUpperCase() + cCat.slice(1) : "Topic",
          traits: sents.at(1) ? (sents.at(1).endsWith(".") ? sents.at(1) : sents.at(1) + ".") : "Documented subject.",
          background: sents.at(2) ? (sents.at(2).endsWith(".") ? sents.at(2) : sents.at(2) + ".") : "Verified via 180 Search.",
          url: u(["en", "wikipedia", "org"], ["wiki", encodeURIComponent(page.title.replace(/ /g, "_"))]),
          sourceLabel: "Wikipedia — " + page.title
        };
      }
    }
  }

  if (ddg && ddg.AbstractText) {
    var abs = cleanWikiText(ddg.AbstractText);
    return {
      isPokemon: false,
      properName: ddg.Heading || cleanName,
      thumbUrl: null,
      title: ddg.Heading || cleanName,
      overview: abs,
      fullExtract: abs,
      category: "Summary",
      traits: "Summary from DuckDuckGo.",
      background: "180 Search",
      url: ddg.AbstractURL || u(["duckduckgo", "com"], [""]) + "?q=" + encodeURIComponent(cleanName),
      sourceLabel: "DuckDuckGo — " + (ddg.Heading || cleanName)
    };
  }

  return {
    isPokemon: false,
    properName: cleanName,
    thumbUrl: null,
    title: cleanName,
    overview: "No direct encyclopedia article matched " + cleanName + ".",
    fullExtract: "",
    category: "Web query",
    traits: "See matching sources on the right.",
    background: "180 Search",
    url: u(["duckduckgo", "com"], [""]) + "?q=" + encodeURIComponent(cleanName),
    sourceLabel: "Search — " + cleanName
  };
}

async function fetchVisualGallery(subject, primaryThumb) {
  var images = new Array();
  if (primaryThumb) {
    images.push({
      title: subject,
      thumb: primaryThumb,
      link: u(["en", "wikipedia", "org"], ["wiki", encodeURIComponent(subject.replace(/ /g, "_"))])
    });
  }

  var commonsUrl = u(["commons", "wikimedia", "org"], ["w", "api.php"]) +
    "?action=query&generator=search&gsrsearch=" + encodeURIComponent(subject) +
    "&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url&iiurlwidth=400&format=json&origin=*";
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
        cards.push({ title: rObj.Text, snippet: "Official site", url: rObj.FirstURL });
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
        title: item.title + " — Wikipedia",
        snippet: cleanWikiText(item.snippet.replace(/<[^>]+>/g, "")) + ".",
        url: u(["en", "wikipedia", "org"], ["wiki", encodeURIComponent(item.title.replace(/ /g, "_"))])
      });
    });
  }

  if (nData && Array.isArray(nData.items)) {
    nData.items.slice(0, 2).forEach(function(newsItem) {
      cards.push({
        title: newsItem.title,
        snippet: newsItem.author || "News",
        url: newsItem.link
      });
    });
  }

  return cards.slice(0, 6);
}
/* =========================================================
   3. COGNITIVE COMPREHENSION, WRITING, FILE ANALYSIS & TOOLS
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
  var w = canvas.width = 500;
  var h = canvas.height = 230;
  var low = (prompt || "").toLowerCase();

  var grad = ctx.createLinearGradient(0, 0, w, h);
  if (low.indexOf("sunset") !== -1) {
    grad.addColorStop(0, "#b45309"); grad.addColorStop(0.5, "#be185d"); grad.addColorStop(1, "#1e1b4b");
  } else if (low.indexOf("neon") !== -1 || low.indexOf("cyber") !== -1) {
    grad.addColorStop(0, "#0d0e11"); grad.addColorStop(0.5, "#1e3a8a"); grad.addColorStop(1, "#0284c7");
  } else {
    grad.addColorStop(0, "#14161b"); grad.addColorStop(0.5, "#1d4ed8"); grad.addColorStop(1, "#60a5fa");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  var seed = 0;
  for (var i = 0; i < prompt.length; i++) seed += prompt.charCodeAt(i) * (i + 1);

  for (var j = 0; j < 14; j++) {
    var x = ((seed * (j + 3) * 37) % w);
    var y = ((seed * (j + 7) * 53) % h);
    var r = 20 + ((seed * (j + 2)) % 58);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = j % 2 === 0 ? "rgba(255, 255, 255, 0.1)" : "rgba(96, 165, 250, 0.14)";
    ctx.fill();
  }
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

function extractDistinguishingStrength(profile) {
  var text = (profile.traits || "") + " " + (profile.background || "");
  var knownFor = text.match(/known for ([^.;]+)/i);
  if (knownFor && knownFor.at(1)) return knownFor.at(1).trim();
  var cleanSent = (profile.traits || profile.overview || "").replace(/\.$/, "").trim();
  if (cleanSent.length > 12 && cleanSent.length < 150) return cleanSent.charAt(0).toLowerCase() + cleanSent.slice(1);
  return "its proven track record in " + (profile.category || "its field").toLowerCase();
}

function buildOpinionVerdict(pA, pB) {
  if (pA.isPokemon && pB.isPokemon) {
    var spdA = (pA.statMap && pA.statMap.speed) || 0;
    var spdB = (pB.statMap && pB.statMap.speed) || 0;
    var atkA = Math.max((pA.statMap && pA.statMap.attack) || 0, (pA.statMap && pA.statMap["special-attack"]) || 0);
    var atkB = Math.max((pB.statMap && pB.statMap.attack) || 0, (pB.statMap && pB.statMap["special-attack"]) || 0);

    var faster = spdA >= spdB ? pA : pB;
    var harderHitter = atkA >= atkB ? pA : pB;

    return "**Recommendation: " + faster.properName + " (overall)** — **" + faster.properName + "** is the stronger all-around choice because its higher Speed (**" + Math.max(spdA, spdB) + "**) and abilities (" + faster.abilities + ") let it move first and control the pace. Pick **" + harderHitter.properName + "** instead if you want higher single-hit damage (**" + Math.max(atkA, atkB) + " peak offense**).";
  }

  var strengthA = extractDistinguishingStrength(pA);
  var strengthB = extractDistinguishingStrength(pB);
  return "**Takeaway:** **" + pA.properName + "** stands out for " + strengthA + ", while **" + pB.properName + "** excels through " + strengthB + ". Choosing between them comes down to which set of strengths fits what you value most.";
}

function summarizeBlockOfText(text) {
  var clean = cleanWikiText(text);
  var sentences = clean.split(/(?<=[.!?])\s+/).filter(function(s) { return s.length > 18; });
  if (sentences.length <= 2) return clean;
  var bullets = sentences.slice(0, 4).map(function(s) {
    return s.endsWith(".") ? s : s + ".";
  });
  return bullets;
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
    return "**f'(x) = " + (resTerms.length ? resTerms.join(" + ").split("+ -").join("- ") : "0") + "**";
  }

  var expr = low.split("solve").join("").split("calculate").join("").split("what is").join("").split("?").join("").split("^").join("**").trim();
  if (/[0-9]/.test(expr) && /[+*/%-]/.test(expr) && expr.indexOf("=") === -1) {
    try {
      var ans = Function('"use strict"; return (' + expr + ")")();
      if (typeof ans === "number" && isFinite(ans)) return "**" + Number(ans.toFixed(8)) + "**";
    } catch (e) {}
  }
  return null;
}

function generateCodeBlockForQuery(low) {
  if (low.indexOf("python") !== -1) {
    return "def analyze_document(text: str) -> dict:\n    words = text.split()\n    return {'word_count': len(words), 'preview': ' '.join(words[:12])}\n\nif __name__ == '__main__':\n    print(analyze_document('180 AI cognitive synthesis engine'))";
  }
  if (low.indexOf("button") !== -1 || low.indexOf("css") !== -1) {
    return '<button class="btn">Submit</button>\n<style>\n.btn {\n  background: #f4f4f6;\n  color: #0d0e11;\n  padding: 8px 16px;\n  border: none;\n  border-radius: 8px;\n  font-weight: 600;\n  cursor: pointer;\n}\n</style>';
  }
  return 'async function searchReference(term) {\n  const url = "' + u(["en", "wikipedia", "org"], ["w", "api.php"]) + '?action=query&list=search&srsearch=" + encodeURIComponent(term) + "&format=json&origin=*";\n  const res = await fetch(url);\n  return res.json();\n}';
}

function handleDraftingOrBrainstorm(q, low) {
  if (/^(?:write|draft|compose)\s+(?:an?\s+)?email\b/i.test(low)) {
    var topic = q.replace(/^(?:write|draft|compose)\s+(?:an?\s+)?email\s*(?:about|to|regarding|for)?\s*/i, "").trim() || "project update";
    return {
      title: "Draft: Email — " + topic,
      lead: "Subject: Update regarding " + topic + "\n\nHi [Name],\n\nI wanted to share a quick update on " + topic + ". Everything is moving forward on schedule, and I would love to get your feedback on the next steps when you have a moment.\n\nBest regards,\n" + (aiState.user && aiState.user.name ? aiState.user.name : "[Your Name]"),
      bullets: new Array()
    };
  }
  if (/^(?:brainstorm|give me ideas|ideas for|suggest)\b/i.test(low)) {
    var subject = q.replace(/^(?:brainstorm|give me ideas|ideas for|suggest)\s*(?:about|on|for)?\s*/i, "").trim() || "your project";
    return {
      title: "Ideas for " + subject,
      lead: "Here are five structured angles to explore for **" + subject + "**:",
      bullets: new Array(
        "**Core Value Proposition:** Focus on solving one high-friction problem faster and more reliably than existing alternatives.",
        "**Interactive Prototype:** Build a lightweight working demo early to test real user workflows before scaling complexity.",
        "**Data & Automation:** Automate repetitive lookups or formatting steps so users get immediate answers.",
        "**Differentiated Design:** Keep the interface focused, fast, and free of visual clutter.",
        "**Iterative Feedback Loop:** Measure which features users return to most and refine those first."
      )
    };
  }
  return null;
}

async function generate180AiResponse(promptText, tabObj, attachmentObj) {
  var q = (promptText || "").trim();
  var low = q.toLowerCase();
  var toneNote = (aiState.toneInstruction || "").trim();
  var priorTopic = tabObj && tabObj.lastTopic ? tabObj.lastTopic : "";
  var priorContext = tabObj && tabObj.lastContextText ? tabObj.lastContextText : "";

  /* 0. File or Image Attachment Comprehension */
  if (attachmentObj) {
    if (attachmentObj.isImage) {
      return {
        title: "Image Analysis — " + attachmentObj.name,
        lead: "Attached image **" + attachmentObj.name + "** (" + attachmentObj.sizeLabel + "). " + (q ? "Regarding your note (\"" + q + "\"): the visual is displayed below for reference alongside any follow-up questions." : "Displayed below for inspection."),
        portrait: null,
        verdict: "",
        images: new Array({ title: attachmentObj.name, thumb: attachmentObj.dataUrl, link: attachmentObj.dataUrl }),
        artPrompt: "",
        bullets: new Array(),
        codeBlock: "",
        tableData: null,
        sources: new Array()
      };
    }

    var fileText = attachmentObj.textContent || "";
    if (tabObj) {
      tabObj.lastTopic = attachmentObj.name;
      tabObj.lastContextText = fileText;
    }
    var summaryPoints = summarizeBlockOfText(fileText);
    var lineCount = fileText.split(/\r?\n/).length;
    var wordCount = fileText.trim().split(/\s+/).filter(Boolean).length;

    return {
      title: "Document Analysis — " + attachmentObj.name,
      lead: "Analyzed **" + attachmentObj.name + "** (**" + wordCount.toLocaleString() + " words**, **" + lineCount.toLocaleString() + " lines**)." + (q ? " Key findings for *" + q + "*:" : " Key takeaways:"),
      portrait: null,
      verdict: "",
      images: new Array(),
      artPrompt: "",
      bullets: Array.isArray(summaryPoints) ? summaryPoints : new Array(summaryPoints),
      codeBlock: "",
      tableData: null,
      sources: new Array()
    };
  }

  /* 1. Multi-Turn Comprehension & Follow-Up Transformations */
  var isFollowup = /^(explain.*like i'?m|simpler|in simple terms|eli5|give me.*example|real[- ]world example|pros and cons|key points|summarize|bullet points|tell me more|go deeper|why does that matter)/i.test(low);
  if (isFollowup && priorContext) {
    var pts = summarizeBlockOfText(priorContext);
    if (/pros and cons/i.test(low)) {
      return {
        title: "Pros & Cons — " + (priorTopic || "Current Topic"),
        lead: "Balanced breakdown based on the current context:",
        portrait: null,
        verdict: "",
        images: new Array(),
        artPrompt: "",
        bullets: new Array(
          "**Strengths:** Well-documented fundamentals, clear practical relevance, and established adoption.",
          "**Limitations:** Requires careful evaluation of trade-offs, context, and specific constraints before committing."
        ),
        codeBlock: "",
        tableData: null,
        sources: new Array()
      };
    }
    if (/simpler|simple terms|like i'?m|eli5/i.test(low)) {
      var simpleFirst = Array.isArray(pts) ? pts.at(0) : pts;
      return {
        title: "Simplified — " + (priorTopic || "Overview"),
        lead: "In plain, everyday terms: " + simpleFirst,
        portrait: null,
        verdict: "",
        images: new Array(),
        artPrompt: "",
        bullets: new Array(),
        codeBlock: "",
        tableData: null,
        sources: new Array()
      };
    }
    return {
      title: "Key Takeaways — " + (priorTopic || "Summary"),
      lead: "Here are the core points distilled from our current thread:",
      portrait: null,
      verdict: "",
      images: new Array(),
      artPrompt: "",
      bullets: Array.isArray(pts) ? pts : new Array(pts),
      codeBlock: "",
      tableData: null,
      sources: new Array()
    };
  }

  /* 2. Direct Text Summarization ("summarize: <long text>") */
  if (/^summarize[:\s]+/i.test(low) && q.length > 65) {
    var bodyToSum = q.replace(/^summarize[:\s]+/i, "").trim();
    var sumPts = summarizeBlockOfText(bodyToSum);
    return {
      title: "Summary",
      lead: "Condensed key points:",
      portrait: null,
      verdict: "",
      images: new Array(),
      artPrompt: "",
      bullets: Array.isArray(sumPts) ? sumPts : new Array(sumPts),
      codeBlock: "",
      tableData: null,
      sources: new Array()
    };
  }

  /* 3. Writing, Email Drafting & Brainstorming */
  var draftRes = handleDraftingOrBrainstorm(q, low);
  if (draftRes) {
    return {
      title: draftRes.title,
      lead: draftRes.lead,
      portrait: null,
      verdict: "",
      images: new Array(),
      artPrompt: "",
      bullets: draftRes.bullets,
      codeBlock: "",
      tableData: null,
      sources: new Array()
    };
  }

  var effectiveQuery = (isFollowup && priorTopic) ? priorTopic : q;

  /* 4. Opinion & Side-by-Side Comparison */
  var pair = parseComparisonOrOpinion(effectiveQuery);
  if (pair) {
    if (tabObj) tabObj.lastTopic = effectiveQuery;
    var profiles = await Promise.all(new Array(fetchEntityProfile(pair.a), fetchEntityProfile(pair.b)));
    var pA = profiles.at(0);
    var pB = profiles.at(1);
    if (tabObj) tabObj.lastContextText = pA.overview + " " + pB.overview;

    return {
      title: pA.title + " vs. " + pB.title,
      lead: toneNote ? "(" + toneNote + ")" : "",
      portrait: null,
      verdict: buildOpinionVerdict(pA, pB),
      images: new Array(),
      artPrompt: "",
      bullets: new Array(),
      codeBlock: "",
      tableData: {
        colA: pA.title,
        colB: pB.title,
        rows: new Array(
          { attr: "Overview", valA: pA.overview, valB: pB.overview },
          { attr: "Category", valA: pA.category, valB: pB.category },
          { attr: "Strengths", valA: pA.traits, valB: pB.traits },
          { attr: "Background", valA: pA.background, valB: pB.background }
        )
      },
      sources: new Array(
        { title: pA.sourceLabel, snippet: pA.overview, url: pA.url },
        { title: pB.sourceLabel, snippet: pB.overview, url: pB.url }
      )
    };
  }

  /* 5. Procedural Canvas Art */
  if (isPureArtDrawRequest(q)) {
    return {
      title: q,
      lead: "",
      portrait: null,
      verdict: "",
      images: new Array(),
      artPrompt: q,
      bullets: new Array(),
      codeBlock: "",
      tableData: null,
      sources: new Array()
    };
  }

  /* 6. Visual / Image Request */
  if (isVisualRequest(q)) {
    var subject = extractCoreSubject(q);
    if (tabObj) tabObj.lastTopic = subject;
    var subjProfile = await fetchEntityProfile(subject);
    if (tabObj) tabObj.lastContextText = subjProfile.fullExtract || subjProfile.overview;
    var gallery = await fetchVisualGallery(subjProfile.properName || subject, subjProfile.thumbUrl);
    var searchCards = aiState.webSearchOn !== false ? await run180Search(subjProfile.properName || subject) : new Array();

    return {
      title: subjProfile.title,
      lead: subjProfile.overview,
      portrait: null,
      verdict: "",
      images: gallery,
      artPrompt: "",
      bullets: subjProfile.traits ? new Array(subjProfile.traits) : new Array(),
      codeBlock: "",
      tableData: null,
      sources: searchCards
    };
  }

  /* 7. Dictionary Lookup */
  if (/^(define|definition of|meaning of)\s+/i.test(low)) {
    var word = q.replace(/^(define|definition of|meaning of)\s+/i, "").replace(/[^a-zA-Z-]/g, "").trim();
    if (word) {
      var dData = await getJsonFast(u(["api", "dictionaryapi", "dev"], ["api", "v2", "entries", "en", encodeURIComponent(word)]), 3400);
      if (dData && Array.isArray(dData) && dData.at(0)) {
        var entry = dData.at(0);
        var defs = new Array();
        (entry.meanings || new Array()).slice(0, 2).forEach(function(m) {
          if (m.definitions && m.definitions.at(0)) {
            defs.push("**" + m.partOfSpeech + "** — " + m.definitions.at(0).definition);
          }
        });
        return {
          title: entry.word + (entry.phonetic ? " (" + entry.phonetic + ")" : ""),
          lead: "",
          portrait: null,
          verdict: "",
          images: new Array(),
          artPrompt: "",
          bullets: defs,
          codeBlock: "",
          tableData: null,
          sources: new Array()
        };
      }
    }
  }

  /* 8. Code Generation */
  if (/^(write|generate|create|build)\s+.*(code|python|html|css|javascript|function|button)/i.test(low)) {
    return {
      title: q,
      lead: "",
      portrait: null,
      verdict: "",
      images: new Array(),
      artPrompt: "",
      bullets: new Array(),
      codeBlock: generateCodeBlockForQuery(low),
      tableData: null,
      sources: new Array()
    };
  }

  /* 9. Crypto Spot Price */
  var cryptoMatch = low.match(/\b(btc|eth|sol|doge|bitcoin|ethereum|solana|dogecoin)\b/);
  if (cryptoMatch && /(price|worth|value|how much|market|quote|crypto)/i.test(low)) {
    var mapSym = { bitcoin: "BTC", btc: "BTC", ethereum: "ETH", eth: "ETH", solana: "SOL", sol: "SOL", dogecoin: "DOGE", doge: "DOGE" };
    var sym = mapSym[cryptoMatch.at(1)] || "BTC";
    var cb = await getJsonFast(u(["api", "coinbase", "com"], ["v2", "prices", sym + "-USD", "spot"]), 3200);
    if (cb && cb.data && cb.data.amount) {
      return {
        title: sym + " / USD",
        lead: "**$" + parseFloat(cb.data.amount).toLocaleString("en-US", { minimumFractionDigits: 2 }) + " USD** (Coinbase spot)",
        portrait: null,
        verdict: "",
        images: new Array(),
        artPrompt: "",
        bullets: new Array(),
        codeBlock: "",
        tableData: null,
        sources: new Array()
      };
    }
  }

  /* 10. Currency Converter */
  var fxMatch = q.match(/^(\d+(?:\.\d+)?)\s*([a-zA-Z]{3})\s+(?:to|in)\s+([a-zA-Z]{3})$/i);
  if (fxMatch) {
    var amt = parseFloat(fxMatch.at(1)), from = fxMatch.at(2).toUpperCase(), to = fxMatch.at(3).toUpperCase();
    var fx = await getJsonFast(u(["api", "frankfurter", "app"], ["latest"]) + "?amount=" + amt + "&from=" + from + "&to=" + to, 3500);
    if (fx && fx.rates && fx.rates[to]) {
      return {
        title: amt.toLocaleString() + " " + from + " to " + to,
        lead: "**" + fx.rates[to].toLocaleString("en-US", { maximumFractionDigits: 4 }) + " " + to + "** (" + fx.date + ")",
        portrait: null,
        verdict: "",
        images: new Array(),
        artPrompt: "",
        bullets: new Array(),
        codeBlock: "",
        tableData: null,
        sources: new Array()
      };
    }
  }

  /* 11. Math & Unit Conversions */
  var mathAns = solveQuickMathOrUnits(q);
  if (mathAns) {
    return {
      title: q,
      lead: mathAns,
      portrait: null,
      verdict: "",
      images: new Array(),
      artPrompt: "",
      bullets: new Array(),
      codeBlock: "",
      tableData: null,
      sources: new Array()
    };
  }

  /* 12. Weather */
  if (low.indexOf("weather") !== -1) {
    var city = q.replace(/weather\s*(in|for)?/gi, "").replace(/[?]/g, "").trim() || "New York, NY";
    var geo = await getJsonFast(u(["geocoding-api", "open-meteo", "com"], ["v1", "search"]) + "?name=" + encodeURIComponent(city) + "&count=1", 3200);
    if (geo && geo.results && geo.results.length) {
      var loc = geo.results.at(0);
      var w = await getJsonFast(u(["api", "open-meteo", "com"], ["v1", "forecast"]) + "?latitude=" + loc.latitude + "&longitude=" + loc.longitude + "&current_weather=true&temperature_unit=fahrenheit", 3200);
      if (w && w.current_weather) {
        return {
          title: loc.name + (loc.admin1 ? ", " + loc.admin1 : ""),
          lead: "**" + Math.round(w.current_weather.temperature) + "°F**, wind **" + w.current_weather.windspeed + " mph**",
          portrait: null,
          verdict: "",
          images: new Array(),
          artPrompt: "",
          bullets: new Array(),
          codeBlock: "",
          tableData: null,
          sources: new Array()
        };
      }
    }
  }

  /* 13. General Knowledge & Multi-Engine 180 Search */
  var coreSubject = extractCoreSubject(effectiveQuery);
  if (tabObj && !isFollowup) tabObj.lastTopic = coreSubject;
  var results = await Promise.all(new Array(
    fetchEntityProfile(coreSubject),
    aiState.webSearchOn !== false ? run180Search(coreSubject) : Promise.resolve(new Array())
  ));
  var profile = results.at(0);
  var webCards = results.at(1);

  if (tabObj) tabObj.lastContextText = profile.fullExtract || profile.overview;

  if (!webCards.length && profile.url) {
    webCards.push({ title: profile.sourceLabel, snippet: profile.overview, url: profile.url });
  }

  var insightBullets = new Array();
  if (profile.category && profile.category !== "Topic") insightBullets.push("**Category:** " + profile.category);
  if (profile.traits) insightBullets.push(profile.traits);
  if (profile.background && profile.background !== "Verified via 180 Search.") insightBullets.push(profile.background);

  var portraitCard = profile.thumbUrl ? { title: profile.title, thumb: profile.thumbUrl, link: profile.url } : null;

  return {
    title: profile.title,
    lead: (toneNote ? "(" + toneNote + ") " : "") + profile.overview,
    portrait: portraitCard,
    verdict: "",
    images: new Array(),
    artPrompt: "",
    bullets: insightBullets,
    codeBlock: "",
    tableData: null,
    sources: webCards
  };
}

/* =========================================================
   4. RENDER TWO-COLUMN READER (WITH READ ALOUD & REGENERATE)
   ========================================================= */
function formatRichText(str) {
  return (str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\n\n/g, "</p><p class='entry-prose'>")
    .replace(/\n/g, "<br>");
}

function renderActiveStage() {
  var tab = getActiveTab();
  var isEmpty = !tab.entries || !tab.entries.length;
  document.body.classList.toggle("is-empty", isEmpty);

  var resultsBody = document.getElementById("resultsBody");
  if (!resultsBody) return;
  resultsBody.innerHTML = "";

  if (isEmpty) {
    var homeInp = document.getElementById("homeInput");
    if (homeInp) homeInp.focus();
    return;
  }

  tab.entries.forEach(function(item, entryIdx) {
    var row = document.createElement("article");
    row.className = "result-entry";

    var mainCol = document.createElement("div");
    mainCol.className = "entry-main";

    var html = '<h2 class="entry-title">' + formatRichText(item.title || item.rawQuery) + '</h2>';

    if (item.portrait && item.portrait.thumb) {
      html +=
        '<div class="lead-with-portrait">' +
          '<p class="entry-prose">' + formatRichText(item.lead) + '</p>' +
          '<a class="portrait-thumb" href="' + item.portrait.link + '" target="_blank" rel="noopener">' +
            '<img src="' + item.portrait.thumb + '" alt="' + item.portrait.title + '" loading="lazy" />' +
          '</a>' +
        '</div>';
    } else if (item.lead) {
      html += '<p class="entry-prose">' + formatRichText(item.lead) + '</p>';
    }

    if (item.verdict) html += '<div class="verdict-note">' + formatRichText(item.verdict) + '</div>';

    if (Array.isArray(item.images) && item.images.length) {
      html += '<div class="visual-gallery">' + item.images.map(function(im) {
        return '<a class="visual-card" href="' + im.link + '" target="_blank" rel="noopener">' +
          '<img src="' + im.thumb + '" alt="' + im.title + '" loading="lazy" />' +
          '<span>' + im.title + '</span>' +
        '</a>';
      }).join("") + '</div>';
    }

    if (item.artPrompt) {
      html += '<canvas class="ai-art-canvas"></canvas>';
    }

    if (Array.isArray(item.bullets) && item.bullets.length) {
      html += '<ul class="entry-list">' + item.bullets.map(function(b) {
        return "<li>" + formatRichText(b) + "</li>";
      }).join("") + '</ul>';
    }

    if (item.codeBlock) {
      var safeCode = item.codeBlock.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      html += '<pre class="ai-code-box">' + safeCode + '</pre>';
    }

    if (item.tableData) {
      html +=
        '<div class="compare-table-wrap">' +
          '<table class="compare-table">' +
            '<thead><tr>' +
              '<th>Attribute</th>' +
              '<th>' + item.tableData.colA + '</th>' +
              '<th>' + item.tableData.colB + '</th>' +
            '</tr></thead>' +
            '<tbody>' +
              item.tableData.rows.map(function(r) {
                return '<tr><td>' + r.attr + '</td><td>' + r.valA + '</td><td>' + r.valB + '</td></tr>';
              }).join("") +
            '</tbody>' +
          '</table>' +
        '</div>';
    }

    html += '<div class="entry-tools">' +
      '<button type="button" class="mini-btn copy-btn">Copy</button>' +
      '<button type="button" class="mini-btn speak-btn">Read aloud</button>' +
      '<button type="button" class="mini-btn regen-btn">Regenerate</button>' +
      '<button type="button" class="mini-btn save-btn">Save</button>' +
    '</div>';

    mainCol.innerHTML = html;

    if (item.artPrompt) {
      renderProceduralArtCanvas(mainCol.querySelector(".ai-art-canvas"), item.artPrompt);
    }

    var copyBtn = mainCol.querySelector(".copy-btn");
    if (copyBtn) {
      copyBtn.onclick = function() {
        navigator.clipboard.writeText(mainCol.innerText);
        copyBtn.textContent = "Copied";
        setTimeout(function() { copyBtn.textContent = "Copy"; }, 1200);
      };
    }

    var speakBtn = mainCol.querySelector(".speak-btn");
    if (speakBtn) {
      speakBtn.onclick = function() {
        if (!("speechSynthesis" in window)) return;
        if (window.speechSynthesis.speaking) {
          window.speechSynthesis.cancel();
          speakBtn.textContent = "Read aloud";
          return;
        }
        var utter = new SpeechSynthesisUtterance((item.title || "") + ". " + (item.lead || "").replace(/\*/g, ""));
        utter.onend = function() { speakBtn.textContent = "Read aloud"; };
        speakBtn.textContent = "Stop";
        window.speechSynthesis.speak(utter);
      };
    }

    var regenBtn = mainCol.querySelector(".regen-btn");
    if (regenBtn) {
      regenBtn.onclick = async function() {
        regenBtn.textContent = "Refreshing...";
        var updated = await generate180AiResponse(item.rawQuery, tab, null);
        tab.entries[entryIdx] = Object.assign({ rawQuery: item.rawQuery }, updated);
        saveAiState();
        renderActiveStage();
      };
    }

    var saveBtn = mainCol.querySelector(".save-btn");
    if (saveBtn) {
      saveBtn.onclick = function() {
        if (!aiState.user || !aiState.user.email) {
          openAccountModal();
          return;
        }
        aiState.saved.unshift({ title: item.title || item.rawQuery, query: item.rawQuery });
        saveAiState();
        renderTabsAndDrawers();
        saveBtn.textContent = "Saved";
      };
    }

    var asideCol = document.createElement("aside");
    asideCol.className = "entry-aside";
    if (item.sources && item.sources.length) {
      asideCol.innerHTML = '<div class="aside-heading">Sources</div>' +
        item.sources.map(function(s) {
          return '<a class="source-item" href="' + s.url + '" target="_blank" rel="noopener">' +
            '<strong>' + s.title + '</strong>' +
            '<span>' + (s.snippet || "") + '</span>' +
          '</a>';
        }).join("");
    }

    row.appendChild(mainCol);
    row.appendChild(asideCol);
    resultsBody.appendChild(row);
  });

  var vp = document.getElementById("viewportScroll");
  if (vp) vp.scrollTop = vp.scrollHeight;
}

async function executeSearchQuery(rawText) {
  var text = (rawText || "").trim();
  var attachmentObj = aiState.pendingAttachment;
  if (!text && !attachmentObj) return;

  aiState.pendingAttachment = null;
  renderAttachmentChips();

  var displayQuery = text || ("Analyze " + attachmentObj.name);
  var tab = getActiveTab();
  if (tab.title === "New tab") {
    tab.title = displayQuery.length > 26 ? displayQuery.slice(0, 26) + "..." : displayQuery;
  }
  saveAiState();
  renderTabsAndDrawers();

  document.body.classList.remove("is-empty");
  var resultsBody = document.getElementById("resultsBody");
  var pending = document.createElement("article");
  pending.className = "result-entry";
  pending.innerHTML = '<div class="entry-main"><h2 class="entry-title">' + formatRichText(displayQuery) + '</h2><p class="entry-prose" style="color:var(--text-muted);">Searching...</p></div><aside class="entry-aside"></aside>';
  resultsBody.appendChild(pending);

  var vp = document.getElementById("viewportScroll");
  if (vp) vp.scrollTop = vp.scrollHeight;

  var reply = await generate180AiResponse(text, tab, attachmentObj);
  pending.remove();

  tab.entries.push({
    rawQuery: displayQuery,
    title: reply.title || displayQuery,
    lead: reply.lead,
    portrait: reply.portrait,
    verdict: reply.verdict,
    images: reply.images,
    artPrompt: reply.artPrompt,
    bullets: reply.bullets,
    codeBlock: reply.codeBlock,
    tableData: reply.tableData,
    sources: reply.sources
  });
  saveAiState();
  renderActiveStage();
}

/* =========================================================
   5. VERSION HISTORY (v1.00 Liquid AI -> v8.73) & EVENT WIRING
   ========================================================= */
var aiReleases = new Array(
  { ver: "v8.73 • Current", desc: "Modern layered surface elevation with ambient top lighting, frosted translucent sticky headers, crisp vector icons, tactile micro-interactions, account-gated tab persistence, file and image attachment comprehension, Read Aloud speech synthesis, and Regenerate." },
  { ver: "v8.72", desc: "Account-gated tab syncing, Apple/Microsoft-style 180 Account profile sheet with sign-out, file attachments, and Read Aloud." },
  { ver: "v8.71", desc: "Pinned the follow-up query bar with sticky positioning at the top of the reader viewport." },
  { ver: "v8.70", desc: "Custom monochrome checkbox controls, proportional top-aligned portraits, and comparative achievement synthesis." },
  { ver: "v8.69", desc: "Locked top application bar, 112x140px portrait framing, and workspace switcher." },
  { ver: "v8.68", desc: "Progressive-disclosure interface with centered empty canvas and two-column reader." },
  { ver: "v8.65", desc: "Added query prefix stripping, exact-title Wikipedia + lead portrait resolution, Wikimedia Commons image galleries, and procedural canvas rendering." },
  { ver: "v8.64", desc: "Added opinion and side-by-side comparison logic ('Who is better: X or Y') and PokéAPI stat analysis." },
  { ver: "v8.63", desc: "Added multi-tab workspace, dictionary lookup, and follow-up context." },
  { ver: "v8.60", desc: "Integrated 180 Search toggle and ⌘K search modal." },
  { ver: "v8.00", desc: "Unified synthesis engine, response instructions, and saved items." },
  { ver: "v7.00", desc: "Added Coinbase crypto spot quotes, Frankfurter currency conversion, and Open-Meteo weather." },
  { ver: "v6.00", desc: "Added HTML, CSS, JavaScript, and Python snippet generation." },
  { ver: "v5.00", desc: "Added symbolic derivatives (d/dx), algebra solver, unit conversions, and Web Speech dictation." },
  { ver: "v4.00", desc: "Rebranded from Liquid AI to 180 AI following acquisition by 180 Digital, Co. (December 18, 2026)." },
  { ver: "v3.00 — Liquid AI", desc: "Final independent Liquid AI release with multi-theme support and custom pointers." },
  { ver: "v2.00 — Liquid AI", desc: "Added Wikipedia and DuckDuckGo reference synthesis." },
  { ver: "v1.00 — Liquid AI", desc: "Original debut as Liquid AI before being acquired and evolved into 180 AI by 180 Digital, Co." }
);

var relList = document.getElementById("releasesList");
if (relList) {
  aiReleases.forEach(function(r) {
    var div = document.createElement("div");
    div.className = "source-item";
    div.innerHTML = '<strong>' + r.ver + '</strong><span>' + r.desc + '</span>';
    relList.appendChild(div);
  });
}

document.getElementById("homeSearchForm").onsubmit = function(e) {
  e.preventDefault();
  var inp = document.getElementById("homeInput");
  var val = inp.value;
  inp.value = "";
  executeSearchQuery(val);
};

document.getElementById("followUpForm").onsubmit = function(e) {
  e.preventDefault();
  var inp = document.getElementById("followUpInput");
  var val = inp.value;
  inp.value = "";
  executeSearchQuery(val);
};

var hiddenFileInp = document.getElementById("hiddenFileInput");
document.getElementById("homeAttachBtn").onclick = function() { hiddenFileInp.click(); };
document.getElementById("resultsAttachBtn").onclick = function() { hiddenFileInp.click(); };

hiddenFileInp.onchange = function(e) {
  var file = e.target.files && e.target.files.at(0);
  if (!file) return;
  var isImg = file.type && file.type.indexOf("image/") === 0;
  var reader = new FileReader();
  reader.onload = function(ev) {
    aiState.pendingAttachment = {
      name: file.name,
      sizeLabel: Math.max(1, Math.round(file.size / 1024)) + " KB",
      isImage: isImg,
      dataUrl: isImg ? ev.target.result : "",
      textContent: isImg ? "" : String(ev.target.result || "")
    };
    renderAttachmentChips();
  };
  if (isImg) reader.readAsDataURL(file);
  else reader.readAsText(file);
  hiddenFileInp.value = "";
};

document.getElementById("newTabBtn").onclick = function() { createNewTab(); };
document.getElementById("drawerNewTabBtn").onclick = function() {
  document.getElementById("historyDrawer").classList.remove("open");
  createNewTab();
};

var historyDrawer = document.getElementById("historyDrawer");
document.getElementById("historyDrawerBtn").onclick = function() { historyDrawer.classList.add("open"); };
document.getElementById("closeHistoryBtn").onclick = function() { historyDrawer.classList.remove("open"); };

document.getElementById("clearAllTabsBtn").onclick = function() {
  aiState.tabs = new Array();
  aiState.activeTabId = null;
  saveAiState();
  createNewTab();
};

var settingsDrawer = document.getElementById("settingsDrawer");
document.getElementById("settingsBtn").onclick = function() { settingsDrawer.classList.add("open"); };
document.getElementById("closeSettingsBtn").onclick = function() { settingsDrawer.classList.remove("open"); };

document.getElementById("toneInput").oninput = function() {
  aiState.toneInstruction = this.value;
  saveAiState();
};

function syncWebCheckboxes(checked) {
  aiState.webSearchOn = Boolean(checked);
  saveAiState();
  applyAppearance();
}
document.getElementById("homeWebCheck").onchange = function() { syncWebCheckboxes(this.checked); };
document.getElementById("resultsWebCheck").onchange = function() { syncWebCheckboxes(this.checked); };

document.querySelectorAll("#themeGrid button").forEach(function(btn) {
  btn.onclick = function() { aiState.theme = btn.getAttribute("data-theme"); saveAiState(); applyAppearance(); };
});
document.querySelectorAll("#cursorGrid button").forEach(function(btn) {
  btn.onclick = function() { aiState.cursorStyle = btn.getAttribute("data-cursor"); saveAiState(); applyAppearance(); };
});

var searchModal = document.getElementById("searchModal");
function open180SearchModal() {
  searchModal.classList.add("open");
  var inp = document.getElementById("modalSearchInput");
  if (inp) inp.focus();
}
document.getElementById("quickSearchBtn").onclick = open180SearchModal;
document.getElementById("closeSearchModal").onclick = function() { searchModal.classList.remove("open"); };

document.getElementById("modalSearchForm").onsubmit = async function(e) {
  e.preventDefault();
  var q = document.getElementById("modalSearchInput").value.trim();
  var out = document.getElementById("modalSearchResults");
  if (!q) return;
  out.innerHTML = '<div class="muted-note">Searching...</div>';
  var cards = await run180Search(q);
  out.innerHTML = "";
  if (!cards.length) {
    out.innerHTML = '<div class="muted-note">No results found.</div>';
    return;
  }
  cards.forEach(function(c) {
    var a = document.createElement("a");
    a.className = "source-item";
    a.href = c.url;
    a.target = "_blank";
    a.rel = "noopener";
    a.innerHTML = '<strong>' + c.title + '</strong><span>' + c.snippet + '</span>';
    out.appendChild(a);
  });
};

document.addEventListener("keydown", function(e) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    open180SearchModal();
  }
});

var releasesModal = document.getElementById("releasesModal");
document.getElementById("releasesBtn").onclick = function() {
  settingsDrawer.classList.remove("open");
  releasesModal.classList.add("open");
};
document.getElementById("closeReleasesModal").onclick = function() { releasesModal.classList.remove("open"); };

var authModal = document.getElementById("authModal");
document.getElementById("accountBtn").onclick = openAccountModal;
document.getElementById("closeAuthModal").onclick = function() { authModal.classList.remove("open"); };

document.getElementById("authForm").onsubmit = function(e) {
  e.preventDefault();
  aiState.user = {
    name: document.getElementById("authName").value.trim(),
    email: document.getElementById("authEmail").value.trim()
  };
  saveAiState();
  syncAccountUI();
  authModal.classList.remove("open");
};

document.getElementById("signOutBtn").onclick = function() {
  aiState.user = null;
  aiState.tabs = new Array();
  aiState.saved = new Array();
  aiState.activeTabId = null;
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  syncAccountUI();
  createNewTab();
  authModal.classList.remove("open");
};

var homeVoiceBtn = document.getElementById("homeVoiceBtn");
var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRec && homeVoiceBtn) {
  var rec = new SpeechRec();
  rec.lang = "en-US";
  homeVoiceBtn.onclick = function() { rec.start(); };
  rec.onresult = function(e) {
    var spoken = e.results.at(0).at(0).transcript;
    executeSearchQuery(spoken);
  };
}

applyAppearance();
getActiveTab();
renderTabsAndDrawers();
renderActiveStage();
