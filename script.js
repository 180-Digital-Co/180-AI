var STORAGE_KEY = "180_ai_official_v104";
var SESSION_KEY_STORAGE = "180_ai_session_api_key";

var aiState = {
  theme: "theme-soft",
  cursorStyle: "default",
  webSearchOn: true,
  webGpuOn: false,
  betaMultiStep: true,
  betaChips: true,
  toneInstruction: "",
  byokKey: "",
  user: null,
  activeThreadId: null,
  threads: new Array(),
  pinned: new Array(),
  customShortcuts: new Array(),
  pendingAttachment: null,
  detectedCity: ""
};

try {
  var sessionKey = sessionStorage.getItem(SESSION_KEY_STORAGE);
  if (sessionKey) aiState.byokKey = sessionKey;
} catch (e) {}

try {
  var rawSaved = localStorage.getItem(STORAGE_KEY);
  if (rawSaved) {
    var parsed = JSON.parse(rawSaved);
    if (parsed) {
      if (typeof parsed.betaMultiStep === "boolean") aiState.betaMultiStep = parsed.betaMultiStep;
      if (typeof parsed.betaChips === "boolean") aiState.betaChips = parsed.betaChips;
      if (typeof parsed.webSearchOn === "boolean") aiState.webSearchOn = parsed.webSearchOn;
      if (parsed.cursorStyle) aiState.cursorStyle = parsed.cursorStyle;
      if (parsed.theme) aiState.theme = parsed.theme;
      if (parsed.toneInstruction) aiState.toneInstruction = parsed.toneInstruction;
      if (parsed.detectedCity) aiState.detectedCity = parsed.detectedCity;
      if (Array.isArray(parsed.customShortcuts)) aiState.customShortcuts = parsed.customShortcuts;
      if (parsed.user && parsed.user.name) {
        aiState.user = parsed.user;
        aiState.activeThreadId = parsed.activeThreadId || null;
        aiState.threads = Array.isArray(parsed.threads) ? parsed.threads : new Array();
        aiState.pinned = Array.isArray(parsed.pinned) ? parsed.pinned : new Array();
      }
    }
  }
} catch (e) {}

function saveAiState() {
  try {
    if (aiState.byokKey && aiState.byokKey.trim()) {
      sessionStorage.setItem(SESSION_KEY_STORAGE, aiState.byokKey.trim());
    } else {
      sessionStorage.removeItem(SESSION_KEY_STORAGE);
    }
  } catch (e) {}

  try {
    if (aiState.user && aiState.user.name) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        theme: aiState.theme,
        cursorStyle: aiState.cursorStyle,
        webSearchOn: aiState.webSearchOn,
        betaMultiStep: aiState.betaMultiStep,
        betaChips: aiState.betaChips,
        toneInstruction: aiState.toneInstruction,
        detectedCity: aiState.detectedCity || "",
        customShortcuts: aiState.customShortcuts || new Array(),
        user: aiState.user,
        activeThreadId: aiState.activeThreadId,
        threads: aiState.threads,
        pinned: aiState.pinned
      }));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch (e) {}
  updateEngineStatusPill();
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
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

/* =========================================================
   0. LIVE ENGINE STATUS PILL, CLOCK & LOCATION GREETING
   ========================================================= */
function updateEngineStatusPill() {
  var pill = document.getElementById("engineStatusPill");
  if (!pill) return;
  pill.classList.remove("is-api", "is-webgpu");
  if (aiState.byokKey && aiState.byokKey.trim()) {
    pill.textContent = "API Connected";
    pill.classList.add("is-api");
    pill.title = "Connected via sessionStorage API key";
  } else if (aiState.webGpuOn) {
    pill.textContent = "WebGPU Local AI";
    pill.classList.add("is-webgpu");
    pill.title = "In-browser WebGPU local neural runtime active";
  } else {
    pill.textContent = "Local Mode";
    pill.title = "Built-in symbolic math & 180 Search engine (zero API key required)";
  }
}

function getFallbackCityFromTimezone() {
  try {
    var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (!tz || tz.indexOf("/") === -1) return "Queens, NY";
    var parts = tz.split("/");
    var city = parts.at(parts.length - 1).replace(/_/g, " ");
    return city === "New York" ? "Queens, NY" : city;
  } catch (e) {
    return "Queens, NY";
  }
}

function updateLiveGreetingAndClock() {
  var now = new Date();
  var hour = now.getHours();
  var salutation = "Good evening";
  if (hour >= 5 && hour < 12) salutation = "Good morning";
  else if (hour >= 12 && hour < 17) salutation = "Good afternoon";

  var greetingEl = document.getElementById("greetingText");
  if (greetingEl) {
    var userSuffix = (aiState.user && aiState.user.name) ? (", " + aiState.user.name) : "";
    greetingEl.textContent = salutation + userSuffix;
  }

  var clockEl = document.getElementById("locationClockPill");
  if (clockEl) {
    var timeStr = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    var placeStr = aiState.detectedCity || getFallbackCityFromTimezone();
    clockEl.textContent = placeStr ? (placeStr + " · " + timeStr) : timeStr;
  }
}

async function resolveUserLocationLabel() {
  updateLiveGreetingAndClock();
  if (aiState.detectedCity) return;

  if (typeof navigator !== "undefined" && navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      async function(pos) {
        var lat = pos.coords.latitude.toFixed(4);
        var lon = pos.coords.longitude.toFixed(4);
        var rev = await getJsonFast(
          u(["api", "bigdatacloud", "net"], ["data", "reverse-geocode-client"]) + "?latitude=" + lat + "&longitude=" + lon + "&localityLanguage=en",
          3500
        );
        if (rev && (rev.locality || rev.city)) {
          var town = rev.locality || rev.city;
          var region = rev.principalSubdivisionCode ? rev.principalSubdivisionCode.replace(/^US-/, "") : (rev.principalSubdivision || "");
          aiState.detectedCity = region ? (town + ", " + region) : town;
          saveAiState();
          updateLiveGreetingAndClock();
        }
      },
      async function() {
        var ipGeo = await getJsonFast(u(["ipapi", "co"], ["json"]), 3200);
        if (ipGeo && ipGeo.city) {
          aiState.detectedCity = ipGeo.region_code ? (ipGeo.city + ", " + ipGeo.region_code) : ipGeo.city;
          saveAiState();
          updateLiveGreetingAndClock();
        }
      },
      { timeout: 4000, maximumAge: 600000 }
    );
  }
}

setInterval(updateLiveGreetingAndClock, 1000);

function cleanWikiText(raw) {
  return (raw || "")
    .replace(/\{\\displaystyle[\s\S]*?\}/g, "")
    .replace(/=\{[^}]+\}/g, "")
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

function resolveCoreferences(rawQuery, threadObj) {
  var q = (rawQuery || "").trim();
  var topic = threadObj && threadObj.lastTopic ? threadObj.lastTopic : "";
  if (!topic) return q;
  return q
    .replace(/\b(?:he|she|it|they)\b/gi, topic)
    .replace(/\b(?:him|her|them)\b/gi, topic)
    .replace(/\b(?:his|hers|its|their)\b/gi, topic + "'s");
}

function extractCoreSubject(rawQuery) {
  var q = (rawQuery || "").trim().replace(/[?.]+$/g, "");
  var stripped = q
    .replace(/^(?:please\s+)?(?:can you\s+|could you\s+)?(?:show|find|get|give)\s+(?:me\s+)?(?:an?\s+)?(?:image|images|photo|photos|picture|pictures|pic|pics|portrait)\s+(?:of|for|showing)\s+/i, "")
    .replace(/^(?:please\s+)?(?:show|find|give)\s+(?:me\s+)?/i, "")
    .replace(/^(?:who\s+is|who\s+was|what\s+is|what\s+are|what\s+was|tell\s+me\s+about|explain|info\s+on|information\s+about|history\s+of|causes\s+of|significance\s+of|legacy\s+of)\s+/i, "")
    .trim();
  return stripped || q;
}

/* =========================================================
   1. SIDEBAR, CUSTOM PROMPT SHORTCUTS, THREADS & PROFILE
   ========================================================= */
function closeMobileRail() {
  var rail = document.getElementById("workspaceRail");
  var back = document.getElementById("sidebarBackdrop");
  if (rail) rail.classList.remove("open");
  if (back) back.classList.remove("open");
}

function renderCustomShortcuts() {
  var slot = document.getElementById("customFavoritesSlot");
  if (!slot) return;
  slot.innerHTML = "";
  (aiState.customShortcuts || new Array()).forEach(function(sc, idx) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fav-item";
    btn.title = "Prompt: " + sc.prompt;
    btn.innerHTML =
      '<span class="fav-squircle">' + escapeHtml(sc.badge || "★") + '</span>' +
      '<span class="fav-name">' + escapeHtml(sc.name || "Custom") + '</span>' +
      '<span class="fav-remove-badge" title="Remove shortcut">&times;</span>';

    btn.onclick = function(e) {
      if (e.target && e.target.classList.contains("fav-remove-badge")) {
        e.stopPropagation();
        aiState.customShortcuts.splice(idx, 1);
        saveAiState();
        renderCustomShortcuts();
        return;
      }
      executePrompt(sc.prompt);
    };
    slot.appendChild(btn);
  });
}

function syncProfileUI() {
  var hasProfile = Boolean(aiState.user && aiState.user.name);
  var dot = document.getElementById("storageDot");
  var lbl = document.getElementById("profileLabel");
  if (dot) dot.classList.toggle("online", hasProfile);
  if (lbl) lbl.textContent = hasProfile ? aiState.user.name + " · Saved" : "Local Session";
  updateLiveGreetingAndClock();
}

function openProfileModal() {
  var modal = document.getElementById("profileModal");
  var form = document.getElementById("profileForm");
  var activeView = document.getElementById("profileActiveView");
  var hasProfile = Boolean(aiState.user && aiState.user.name);

  if (hasProfile) {
    if (form) form.style.display = "none";
    if (activeView) activeView.style.display = "flex";
    var nameEl = document.getElementById("activeProfileName");
    if (nameEl) nameEl.textContent = aiState.user.name;
  } else {
    if (form) form.style.display = "flex";
    if (activeView) activeView.style.display = "none";
  }
  if (modal) modal.classList.add("open");
}

function applyCursor() {
  var cur = document.getElementById("customCursor");
  document.querySelectorAll("#cursorSelector button").forEach(function(b) {
    b.classList.toggle("active", b.getAttribute("data-cursor") === aiState.cursorStyle);
  });
  if (!cur) return;
  var style = aiState.cursorStyle || "default";
  document.body.style.cursor = style === "default" ? "auto" : "none";
  if (style === "default") {
    cur.style.display = "none";
    return;
  }
  cur.style.display = "block";
  cur.style.borderRadius = "50%";
  cur.style.border = "none";
  cur.style.background = "transparent";
  if (style === "dot") {
    cur.style.width = "10px";
    cur.style.height = "10px";
    cur.style.background = "var(--sys-blue)";
  } else if (style === "ring") {
    cur.style.width = "24px";
    cur.style.height = "24px";
    cur.style.border = "2px solid var(--sys-blue)";
  }
}

document.addEventListener("mousemove", function(e) {
  var cur = document.getElementById("customCursor");
  if (cur && cur.style.display === "block") {
    cur.style.left = e.clientX + "px";
    cur.style.top = e.clientY + "px";
  }
});

function applyAppearance() {
  new Array("theme-soft", "theme-light", "theme-dark", "theme-warm").forEach(function(t) {
    document.body.classList.remove(t);
  });
  document.body.classList.add(aiState.theme || "theme-soft");

  document.querySelectorAll("#themeSelector button").forEach(function(b) {
    b.classList.toggle("active", b.getAttribute("data-theme") === aiState.theme);
  });

  var toneInp = document.getElementById("toneInput");
  if (toneInp && document.activeElement !== toneInp) toneInp.value = aiState.toneInstruction || "";

  var byokInp = document.getElementById("byokInput");
  if (byokInp && document.activeElement !== byokInp) byokInp.value = aiState.byokKey || "";

  var cWeb = document.getElementById("webSearchCheck");
  var cGpu = document.getElementById("webGpuCheck");
  var cMulti = document.getElementById("betaMultiStepCheck");
  var cChips = document.getElementById("betaChipsCheck");
  if (cWeb) cWeb.checked = aiState.webSearchOn !== false;
  if (cGpu) cGpu.checked = Boolean(aiState.webGpuOn);
  if (cMulti) cMulti.checked = aiState.betaMultiStep !== false;
  if (cChips) cChips.checked = aiState.betaChips !== false;

  updateEngineStatusPill();
  syncProfileUI();
  applyCursor();
}

function renderAttachmentBar() {
  var att = aiState.pendingAttachment;
  var bar = document.getElementById("attachmentBar");
  if (!bar) return;
  if (!att) {
    bar.hidden = true;
    bar.innerHTML = "";
    return;
  }
  bar.hidden = false;
  bar.innerHTML = '<span>Attached: <strong>' + escapeHtml(att.name) + '</strong></span><button type="button" title="Remove">&times;</button>';
  bar.querySelector("button").onclick = function() {
    aiState.pendingAttachment = null;
    renderAttachmentBar();
  };
}

function createNewThread(initialQuery) {
  var fresh = {
    id: "thr_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    title: "New thread",
    lastTopic: "",
    lastContextText: "",
    lastSections: new Array(),
    entries: new Array()
  };
  aiState.threads.unshift(fresh);
  aiState.activeThreadId = fresh.id;
  saveAiState();
  renderSidebar();
  renderFeed();
  if (initialQuery) executePrompt(initialQuery);
  return fresh;
}

function deleteThreadById(threadId) {
  var idx = aiState.threads.findIndex(function(t) { return t.id === threadId; });
  if (idx === -1) return;
  aiState.threads.splice(idx, 1);
  if (!aiState.threads.length) {
    createNewThread();
    return;
  }
  if (aiState.activeThreadId === threadId) {
    var nextIdx = Math.min(idx, aiState.threads.length - 1);
    aiState.activeThreadId = aiState.threads.at(nextIdx).id;
  }
  saveAiState();
  renderSidebar();
  renderFeed();
}

function getActiveThread() {
  if (!Array.isArray(aiState.threads)) aiState.threads = new Array();
  var found = aiState.threads.find(function(t) { return t.id === aiState.activeThreadId; });
  if (!found) found = createNewThread();
  return found;
}

function renderSidebar() {
  var activeThread = getActiveThread();
  var isEmpty = !activeThread.entries || !activeThread.entries.length;
  document.body.classList.toggle("is-empty", isEmpty);

  var crumb = document.getElementById("activeThreadTitle");
  if (crumb) crumb.textContent = activeThread.title;

  var expBtn = document.getElementById("exportThreadBtn");
  if (expBtn) expBtn.hidden = isEmpty;

  var listEl = document.getElementById("threadsList");
  if (listEl) {
    listEl.innerHTML = "";
    aiState.threads.forEach(function(thr) {
      var row = document.createElement("div");
      row.className = "rail-item" + (thr.id === aiState.activeThreadId ? " active" : "");

      var titleSpan = document.createElement("span");
      titleSpan.className = "rail-item-title";
      titleSpan.textContent = thr.title;
      titleSpan.onclick = function() {
        aiState.activeThreadId = thr.id;
        saveAiState();
        renderSidebar();
        renderFeed();
        closeMobileRail();
      };

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "rail-del-btn";
      delBtn.innerHTML = "&times;";
      delBtn.onclick = function(e) {
        e.stopPropagation();
        deleteThreadById(thr.id);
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
      pinEl.innerHTML = '<div class="empty-hint">No pinned items</div>';
    } else {
      aiState.pinned.forEach(function(item, idx) {
        var row = document.createElement("div");
        row.className = "rail-item";

        var span = document.createElement("span");
        span.className = "rail-item-title";
        span.textContent = item.title;
        span.onclick = function() {
          closeMobileRail();
          executePrompt(item.query);
        };

        var del = document.createElement("button");
        del.type = "button";
        del.className = "rail-del-btn";
        del.innerHTML = "&times;";
        del.onclick = function(e) {
          e.stopPropagation();
          aiState.pinned.splice(idx, 1);
          saveAiState();
          renderSidebar();
        };

        row.appendChild(span);
        row.appendChild(del);
        pinEl.appendChild(row);
      });
    }
  }
}

/* =========================================================
   2. ENCYCLOPEDIA PROFILE, CSV CHART EXTRACTION & 180 SEARCH
   ========================================================= */
function parseWikiSections(rawExtract) {
  var parts = (rawExtract || "").split(/\n==+\s*([^=]+?)\s*==+\n/);
  var sections = new Array();
  if (parts.at(0)) sections.push({ heading: "Overview", body: cleanWikiText(parts.at(0)) });
  for (var i = 1; i < parts.length; i += 2) {
    var h = (parts.at(i) || "").trim();
    var b = cleanWikiText(parts.at(i + 1) || "");
    if (h && b && !/^(references|external links|see also|further reading|notes)$/i.test(h)) {
      sections.push({ heading: h, body: b });
    }
  }
  return sections;
}

function parseCsvToGridAndChart(csvText) {
  var lines = (csvText || "").trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return null;
  var allRows = lines.map(function(line) {
    var cells = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || line.split(",");
    return cells.map(function(cell) {
      return cell.replace(/^["']|["']$/g, "").trim();
    });
  });

  var headers = allRows.at(0);
  var dataRows = allRows.slice(1);
  var chartData = null;

  if (headers.length >= 2 && dataRows.length >= 2) {
    var numericColIdx = -1;
    for (var c = 1; c < headers.length; c++) {
      var validNums = dataRows.filter(function(r) { return r.at(c) !== undefined && !isNaN(parseFloat(r.at(c))); });
      if (validNums.length >= Math.min(2, dataRows.length)) {
        numericColIdx = c;
        break;
      }
    }
    if (numericColIdx !== -1) {
      var sliced = dataRows.slice(0, 16);
      chartData = {
        labels: sliced.map(function(r) { return r.at(0) || "Row"; }),
        seriesLabel: headers.at(numericColIdx) || "Value",
        values: sliced.map(function(r) {
          var v = parseFloat(r.at(numericColIdx));
          return isNaN(v) ? 0 : v;
        })
      };
    }
  }

  return {
    headers: headers,
    bodyRows: dataRows.slice(0, 12),
    totalRows: dataRows.length,
    chartData: chartData
  };
}

async function fetchEntityProfile(rawName) {
  var cleanName = extractCoreSubject(rawName);
  var slugLow = cleanName.toLowerCase().replace(/[^a-z0-9-]/g, "");

  if (slugLow && slugLow.length >= 3 && slugLow.length <= 20) {
    var pokeData = await getJsonFast(u(["pokeapi", "co"], ["api", "v2", "pokemon", slugLow]), 2500);
    if (pokeData && pokeData.name) {
      var speciesData = pokeData.species && pokeData.species.url ? await getJsonFast(pokeData.species.url, 2500) : null;
      var properName = pokeData.name.charAt(0).toUpperCase() + pokeData.name.slice(1);
      var types = (pokeData.types || new Array()).map(function(t) { return t.type.name.charAt(0).toUpperCase() + t.type.name.slice(1); }).join(" / ");
      var abilities = (pokeData.abilities || new Array()).map(function(a) { return a.ability.name.replace(/-/g, " ").replace(/\b\w/g, function(c) { return c.toUpperCase(); }); }).join(", ");
      var statMap = {}, bst = 0;
      (pokeData.stats || new Array()).forEach(function(s) { statMap[s.stat.name] = s.base_stat; bst += s.base_stat; });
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
        isPokemon: true, properName: properName, bst: bst, statMap: statMap, abilities: abilities, thumbUrl: artworkUrl || null,
        title: properName + " (Pokémon)",
        overview: flavor || (properName + " is a " + types + "-type Pokémon introduced in " + genLabel + "."),
        fullExtract: flavor + " Abilities: " + abilities + ". " + statsSummary,
        sections: new Array({ heading: "Competitive Stats", body: statsSummary }),
        category: types + "-type Pokémon (" + genLabel + ")",
        traits: "Abilities: " + abilities + " | Height: " + (pokeData.height / 10) + "m, Weight: " + (pokeData.weight / 10) + "kg",
        background: "Evolves from: " + evoFrom + " • " + statsSummary,
        url: u(["bulbapedia", "bulbagarden", "net"], ["wiki", properName + "_(Pok%C3%A9mon)"]),
        sourceLabel: "Bulbapedia — " + properName
      };
    }
  }

  var titleCaseGuess = cleanName.replace(/\b\w/g, function(c) { return c.toUpperCase(); });
  var exactUrl = u(["en", "wikipedia", "org"], ["w", "api.php"]) + "?action=query&titles=" + encodeURIComponent(titleCaseGuess) + "&redirects=1&prop=extracts|description|pageimages&pithumbsize=420&exchars=4500&explaintext=true&format=json&origin=*";
  var exactData = await getJsonFast(exactUrl, 3600);
  if (exactData && exactData.query && exactData.query.pages) {
    var firstKey = Object.keys(exactData.query.pages).at(0);
    var exactPage = exactData.query.pages[firstKey];
    if (firstKey !== "-1" && exactPage && exactPage.extract && !/may refer to:/i.test(exactPage.extract.slice(0, 140))) {
      var sections = parseWikiSections(exactPage.extract);
      var leadBody = sections.at(0) ? sections.at(0).body : cleanWikiText(exactPage.extract);
      var eSents = leadBody.split(". ").filter(function(s) { return s.length > 22; });
      var cleanCat = cleanCategoryLabel(exactPage.description);
      return {
        isPokemon: false, properName: exactPage.title, thumbUrl: exactPage.thumbnail ? exactPage.thumbnail.source : null,
        title: exactPage.title,
        overview: eSents.at(0) ? (eSents.at(0).endsWith(".") ? eSents.at(0) : eSents.at(0) + ".") : cleanName,
        fullExtract: leadBody, sections: sections,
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
  var osData = res.at(0), sData = res.at(1), ddg = res.at(2);

  var bestTitle = (osData && Array.isArray(osData.at(1)) && osData.at(1).at(0)) ? osData.at(1).at(0) : null;
  if (!bestTitle && sData && sData.query && Array.isArray(sData.query.search)) {
    var nonList = sData.query.search.find(function(item) { return !/^list of /i.test(item.title) && !/\(disambiguation\)/i.test(item.title); });
    bestTitle = nonList ? nonList.title : (sData.query.search.at(0) && sData.query.search.at(0).title);
  }

  if (bestTitle) {
    var pUrl = u(["en", "wikipedia", "org"], ["w", "api.php"]) + "?action=query&titles=" + encodeURIComponent(bestTitle) + "&redirects=1&prop=extracts|description|pageimages&pithumbsize=420&exchars=4500&explaintext=true&format=json&origin=*";
    var pData = await getJsonFast(pUrl, 3600);
    if (pData && pData.query && pData.query.pages) {
      var page = pData.query.pages[Object.keys(pData.query.pages).at(0)];
      if (page && page.extract) {
        var pSections = parseWikiSections(page.extract);
        var pLead = pSections.at(0) ? pSections.at(0).body : cleanWikiText(page.extract);
        var sents = pLead.split(". ").filter(function(s) { return s.length > 22; });
        var cCat = cleanCategoryLabel(page.description);
        return {
          isPokemon: false, properName: page.title, thumbUrl: page.thumbnail ? page.thumbnail.source : null,
          title: page.title,
          overview: sents.at(0) ? (sents.at(0).endsWith(".") ? sents.at(0) : sents.at(0) + ".") : cleanName,
          fullExtract: pLead, sections: pSections,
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
      isPokemon: false, properName: ddg.Heading || cleanName, thumbUrl: null,
      title: ddg.Heading || cleanName, overview: abs, fullExtract: abs, sections: new Array(),
      category: "Summary", traits: "Summary from DuckDuckGo.", background: "180 Search",
      url: ddg.AbstractURL || u(["duckduckgo", "com"], [""]) + "?q=" + encodeURIComponent(cleanName),
      sourceLabel: "DuckDuckGo — " + (ddg.Heading || cleanName)
    };
  }

  return {
    isPokemon: false, properName: cleanName, thumbUrl: null, title: cleanName,
    overview: "No direct encyclopedia article matched " + cleanName + ".", fullExtract: "", sections: new Array(),
    category: "Web query", traits: "See matching sources.", background: "180 Search",
    url: u(["duckduckgo", "com"], [""]) + "?q=" + encodeURIComponent(cleanName),
    sourceLabel: "Search — " + cleanName
  };
}

async function run180Search(query) {
  var q = extractCoreSubject(query);
  var wikiUrl = u(["en", "wikipedia", "org"], ["w", "api.php"]) + "?action=query&list=search&srsearch=" + encodeURIComponent(q) + "&srlimit=4&format=json&origin=*";
  var ddgUrl = u(["api", "duckduckgo", "com"], [""]) + "?q=" + encodeURIComponent(q) + "&format=json&no_html=1&skip_disambig=1";

  var res = await Promise.all(new Array(getJsonFast(wikiUrl, 3400), getJsonFast(ddgUrl, 3000)));
  var wData = res.at(0), dData = res.at(1);
  var cards = new Array();

  if (dData && Array.isArray(dData.Results) && dData.Results.length) {
    dData.Results.slice(0, 2).forEach(function(rObj) {
      if (rObj.FirstURL && rObj.Text) cards.push({ title: rObj.Text, url: rObj.FirstURL });
    });
  }
  if (wData && wData.query && Array.isArray(wData.query.search)) {
    wData.query.search.slice(0, 3).forEach(function(item) {
      if (/^list of /i.test(item.title)) return;
      cards.push({ title: item.title + " — Wikipedia", url: u(["en", "wikipedia", "org"], ["wiki", encodeURIComponent(item.title.replace(/ /g, "_"))]) });
    });
  }
  return cards.slice(0, 4);
}
/* =========================================================
   3. MAXED INTELLIGENCE ENGINE (MATH, WEBGPU LOCAL AI & REASONING)
   ========================================================= */
function isGenerativeImageRequest(rawText) {
  return /^(?:please\s+)?(?:can you\s+|could you\s+)?(?:generate|create|make|draw|paint|render|illustrate)\s+(?:me\s+)?(?:an?\s+)?(?:image|picture|photo|artwork|illustration|drawing|wallpaper|portrait|scene)\s+(?:of|showing|with)?\s*/i.test((rawText || "").trim());
}

function buildPollinationsImageUrl(promptText) {
  var cleanPrompt = (promptText || "")
    .replace(/^(?:please\s+)?(?:can you\s+|could you\s+)?(?:generate|create|make|draw|paint|render|illustrate)\s+(?:me\s+)?(?:an?\s+)?(?:image|picture|photo|artwork|illustration|drawing|wallpaper|portrait|scene)\s+(?:of|showing|with)?\s*/i, "")
    .trim() || promptText;
  var seed = Math.floor(Math.random() * 999999);
  return u(["image", "pollinations", "ai"], ["prompt", encodeURIComponent(cleanPrompt)]) + "?width=768&height=512&nologo=true&seed=" + seed;
}

function parseComparisonOrOpinion(rawText) {
  var q = (rawText || "").trim().replace(/[?.]+$/g, "");
  var opMatch = q.match(/^(?:who|which|what)\s+(?:is|are|would be|do you think is)\s+(?:better|stronger|faster|smarter|greater|superior|best)(?:\s+(?:between|among))?[\s:,-]+(.+?)\s+(?:or|vs\.?|versus|and)\s+(.+)$/i);
  if (opMatch) return { a: opMatch.at(1).trim(), b: opMatch.at(2).trim() };
  var pickMatch = q.match(/^(?:should i (?:pick|choose|buy|get|use)|pick between|choose between)[\s:,-]+(.+?)\s+(?:or|and|vs\.?|versus)\s+(.+)$/i);
  if (pickMatch) return { a: pickMatch.at(1).trim(), b: pickMatch.at(2).trim() };
  var compMatch = q.match(/^(?:compare|difference between|differences between|contrast)[\s:,-]+(.+?)\s+(?:and|vs\.?|versus|with|to|or)\s+(.+)$/i);
  if (compMatch) return { a: compMatch.at(1).trim(), b: compMatch.at(2).trim() };
  var vsMatch = q.match(/^(.+?)\s+(?:vs\.?|versus)\s+(.+)$/i);
  if (vsMatch) return { a: vsMatch.at(1).trim(), b: vsMatch.at(2).trim() };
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
    var spdA = (pA.statMap && pA.statMap.speed) || 0, spdB = (pB.statMap && pB.statMap.speed) || 0;
    var atkA = Math.max((pA.statMap && pA.statMap.attack) || 0, (pA.statMap && pA.statMap["special-attack"]) || 0);
    var atkB = Math.max((pB.statMap && pB.statMap.attack) || 0, (pB.statMap && pB.statMap["special-attack"]) || 0);
    var faster = spdA >= spdB ? pA : pB, harderHitter = atkA >= atkB ? pA : pB;
    return "**Recommendation: " + faster.properName + " (overall)** — Higher Speed (**" + Math.max(spdA, spdB) + "**) lets it move first. Pick **" + harderHitter.properName + "** for higher single-hit damage (**" + Math.max(atkA, atkB) + " peak offense**).";
  }
  return "**Takeaway:** **" + pA.properName + "** stands out for " + extractDistinguishingStrength(pA) + ", while **" + pB.properName + "** excels through " + extractDistinguishingStrength(pB) + ".";
}

function summarizeBlockOfText(text) {
  var clean = cleanWikiText(text);
  var sentences = clean.split(/(?<=[.!?])\s+/).filter(function(s) { return s.length > 18; });
  if (sentences.length <= 2) return clean;
  return sentences.slice(0, 5).map(function(s) { return s.endsWith(".") ? s : s + "."; });
}

function factorialBigOrNum(n) {
  if (n < 0 || !Number.isInteger(n)) return null;
  if (n <= 170) {
    var p = 1;
    for (var i = 2; i <= n; i++) p *= i;
    return p;
  }
  if (typeof BigInt !== "undefined" && n <= 1000) {
    var bp = BigInt(1);
    for (var j = BigInt(2); j <= BigInt(n); j++) bp *= j;
    return bp.toString();
  }
  return "Infinity";
}

function gcdTwo(a, b) {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b !== 0) {
    var t = b;
    b = a % b;
    a = t;
  }
  return a;
}

function evalPolyAt(terms, x) {
  var total = 0;
  terms.forEach(function(t) { total += t.coeff * Math.pow(x, t.exp); });
  return total;
}

function parsePolynomialTerms(polyStr) {
  var cleaned = (polyStr || "").replace(/\s+/g, "").replace(/²/g, "^2").replace(/³/g, "^3").replace(/−/g, "-");
  var rawTerms = cleaned.match(/[+-]?[^+-]+/g) || new Array();
  var parsed = new Array();
  rawTerms.forEach(function(t) {
    if (!t) return;
    if (t.indexOf("x") === -1) {
      var c0 = parseFloat(t);
      if (!isNaN(c0)) parsed.push({ coeff: c0, exp: 0 });
      return;
    }
    var parts = t.split("x");
    var cStr = parts.at(0);
    var coeff = (cStr === "" || cStr === "+") ? 1 : (cStr === "-" ? -1 : parseFloat(cStr));
    var exp = parts.at(1) && parts.at(1).startsWith("^") ? parseFloat(parts.at(1).slice(1)) : 1;
    if (!isNaN(coeff) && !isNaN(exp)) parsed.push({ coeff: coeff, exp: exp });
  });
  return parsed;
}

function solveQuickMathOrUnits(input) {
  var raw = (input || "").trim().replace(/[?.]+$/g, "").trim();
  var low = raw.toLowerCase().replace(/²/g, "^2").replace(/³/g, "^3").replace(/−/g, "-");

  // 1. Standalone Factorial: "5!", "0!", "what is 5!", "factorial of 5"
  var factMatch = low.match(/^(?:what\s+is\s+|calculate\s+|compute\s+|solve\s+|evaluate\s+)?(?:(\d+)\s*!|factorial\s+(?:of\s+)?(\d+))$/);
  if (factMatch) {
    var n = parseInt(factMatch.at(1) || factMatch.at(2), 10);
    var fVal = factorialBigOrNum(n);
    if (fVal !== null) {
      var formatted = typeof fVal === "number" ? fVal.toLocaleString("en-US") : fVal;
      var steps = new Array();
      if (n === 0 || n === 1) {
        steps.push(n + "! = 1 (by definition)");
      } else if (n <= 12) {
        for (var k = n; k >= 1; k--) steps.push(String(k));
        steps = new Array(n + "! = " + steps.join(" × ") + " = " + formatted);
      } else {
        steps.push("Product of all positive integers from 1 to " + n);
      }
      return {
        title: n + "! (" + n + " Factorial)",
        lead: "**" + formatted + "**",
        bullets: steps,
        reasoningSteps: new Array("Parsed factorial operator (!)", "Computed exact product from 1 to " + n)
      };
    }
  }

  // 2. Permutations & Combinations: "10P3", "10 nPr 3", "10C3", "10 nCr 3"
  var combMatch = low.match(/^(?:what\s+is\s+|calculate\s+)?(\d+)\s*(?:npr|p|ncr|c)\s*(\d+)$/);
  if (combMatch && /[pc]/i.test(low.replace(/calculate/g, ""))) {
    var opToken = low.replace(/^(?:what\s+is\s+|calculate\s+)?\d+\s*/, "").replace(/\s*\d+$/, "");
    var isPerm = opToken.indexOf("p") !== -1;
    var nVal = parseInt(combMatch.at(1), 10), rVal = parseInt(combMatch.at(2), 10);
    if (rVal >= 0 && rVal <= nVal && nVal <= 170) {
      var numF = factorialBigOrNum(nVal);
      var denF = isPerm ? factorialBigOrNum(nVal - rVal) : (factorialBigOrNum(rVal) * factorialBigOrNum(nVal - rVal));
      var resComb = Math.round(numF / denF);
      var label = isPerm ? (nVal + "P" + rVal + " (Permutations)") : (nVal + "C" + rVal + " (Combinations)");
      return {
        title: label,
        lead: "**" + resComb.toLocaleString("en-US") + "**",
        bullets: new Array(isPerm
          ? "**Formula:** n! / (n − r)! = " + nVal + "! / " + (nVal - rVal) + "!"
          : "**Formula:** n! / (r!(n − r)!) = " + nVal + "! / (" + rVal + "! × " + (nVal - rVal) + "!)"),
        reasoningSteps: new Array("Identified combinatorics parameters n = " + nVal + ", r = " + rVal, "Evaluated factorial ratio")
      };
    }
  }

  // 3. Quadratic Equation Solver: "2x^2 - 5x - 3 = 0"
  var quadMatch = low.replace(/^solve\s+/g, "").replace(/\s+/g, "").match(/^([+-]?\d*(?:\.\d+)?)x\^2([+-]\d*(?:\.\d+)?)x([+-]\d+(?:\.\d+)?)=0$/);
  if (quadMatch) {
    var qa = (quadMatch.at(1) === "" || quadMatch.at(1) === "+") ? 1 : (quadMatch.at(1) === "-" ? -1 : parseFloat(quadMatch.at(1)));
    var qb = (quadMatch.at(2) === "" || quadMatch.at(2) === "+") ? 1 : (quadMatch.at(2) === "-" ? -1 : parseFloat(quadMatch.at(2)));
    var qc = parseFloat(quadMatch.at(3));
    if (!isNaN(qa) && qa !== 0 && !isNaN(qb) && !isNaN(qc)) {
      var disc = qb * qb - 4 * qa * qc;
      if (disc > 0) {
        var r1 = Number(((-qb + Math.sqrt(disc)) / (2 * qa)).toFixed(6));
        var r2 = Number(((-qb - Math.sqrt(disc)) / (2 * qa)).toFixed(6));
        return {
          title: "Quadratic Roots: " + raw,
          lead: "**x = " + r1 + "** or **x = " + r2 + "**",
          bullets: new Array("**Discriminant (Δ):** " + Number(disc.toFixed(6)) + " (two distinct real roots)", "**Axis of symmetry:** x = " + Number((-qb / (2 * qa)).toFixed(6))),
          reasoningSteps: new Array("Extracted coefficients a=" + qa + ", b=" + qb + ", c=" + qc, "Computed discriminant Δ = b² − 4ac = " + Number(disc.toFixed(4)), "Applied quadratic formula")
        };
      } else if (disc === 0) {
        var r0 = Number((-qb / (2 * qa)).toFixed(6));
        return { title: "Quadratic Root: " + raw, lead: "**x = " + r0 + "**", bullets: new Array("**Discriminant (Δ):** 0 (one repeated real root)") };
      }
      var realP = Number((-qb / (2 * qa)).toFixed(4)), imagP = Number((Math.sqrt(-disc) / (2 * qa)).toFixed(4));
      return { title: "Complex Roots: " + raw, lead: "**x = " + realP + " ± " + imagP + "i**", bullets: new Array("**Discriminant (Δ):** " + Number(disc.toFixed(6)) + " (complex conjugate roots)") };
    }
  }

  // 4. Linear Equation Solver: "3x + 7 = 22"
  var eqMatch = low.replace(/^solve\s+/g, "").replace(/\s+/g, "").match(/^([+-]?\d*(?:\.\d+)?)x([+-]\d+(?:\.\d+)?)?=([+-]\d+(?:\.\d+)?)$/);
  if (eqMatch) {
    var aStr = eqMatch.at(1);
    var a = (aStr === "" || aStr === "+") ? 1 : (aStr === "-" ? -1 : parseFloat(aStr));
    var b = eqMatch.at(2) ? parseFloat(eqMatch.at(2)) : 0, c = parseFloat(eqMatch.at(3));
    if (!isNaN(a) && a !== 0 && !isNaN(b) && !isNaN(c)) {
      var xVal = Number(((c - b) / a).toFixed(6));
      return { title: "Solve for x: " + raw, lead: "**x = " + xVal + "**", bullets: new Array("**Step 1:** " + a + "x = " + Number((c - b).toFixed(6)), "**Step 2:** x = " + xVal) };
    }
  }

  // 5. Symbolic Derivative: "derivative of 3x^3 - 4x + 5" or "d/dx(x^4 + 2x^2)"
  var derivMatch = low.match(/^(?:derivative\s+of|differentiate|d\/dx)\s*\(?([0-9x^+\-.\s]+)\)?$/);
  if (derivMatch) {
    var pTerms = parsePolynomialTerms(derivMatch.at(1));
    var dStrings = new Array();
    pTerms.forEach(function(term) {
      if (term.exp === 0 || term.coeff === 0) return;
      var newC = Number((term.coeff * term.exp).toFixed(6));
      var newE = Number((term.exp - 1).toFixed(6));
      var prefix = newC >= 0 && dStrings.length > 0 ? "+ " : (newC < 0 ? "− " : "");
      var absC = Math.abs(newC);
      if (newE === 0) dStrings.push(prefix + absC);
      else if (newE === 1) dStrings.push(prefix + (absC === 1 ? "" : absC) + "x");
      else dStrings.push(prefix + (absC === 1 ? "" : absC) + "x^" + newE);
    });
    return {
      title: "Derivative: d/dx (" + derivMatch.at(1).trim() + ")",
      lead: "**" + (dStrings.length ? dStrings.join(" ") : "0") + "**",
      bullets: new Array("**Rule applied:** Power rule d/dx [axⁿ] = a·n·xⁿ⁻¹"),
      reasoningSteps: new Array("Parsed " + pTerms.length + " polynomial terms", "Applied power rule term-by-term")
    };
  }

  // 6. Definite Integral: "integrate x^2 from 0 to 3"
  var intDefMatch = low.match(/^(?:integrate|integral\s+of)\s+([0-9x^+\-.\s]+?)\s+from\s+(-?\d+(?:\.\d+)?)\s+to\s+(-?\d+(?:\.\d+)?)$/);
  if (intDefMatch) {
    var iTerms = parsePolynomialTerms(intDefMatch.at(1));
    var lower = parseFloat(intDefMatch.at(2)), upper = parseFloat(intDefMatch.at(3));
    var antiTerms = iTerms.map(function(t) { return { coeff: t.coeff / (t.exp + 1), exp: t.exp + 1 }; });
    var defVal = Number((evalPolyAt(antiTerms, upper) - evalPolyAt(antiTerms, lower)).toFixed(6));
    return {
      title: "Definite Integral: ∫(" + intDefMatch.at(1).trim() + ") dx from " + lower + " to " + upper,
      lead: "**" + defVal.toLocaleString("en-US") + "**",
      bullets: new Array("**Bounds:** F(" + upper + ") − F(" + lower + ") = " + defVal),
      reasoningSteps: new Array("Computed antiderivative F(x)", "Evaluated F(" + upper + ") − F(" + lower + ")")
    };
  }

  // 7. Number Theory: Primality, Prime Factorization, GCD & LCM
  var isPrimeMatch = low.match(/^is\s+(\d+)\s+(?:a\s+)?prime(?:\s+number)?$/);
  if (isPrimeMatch) {
    var pNum = parseInt(isPrimeMatch.at(1), 10);
    if (pNum >= 2 && pNum <= 1000000000) {
      var divFound = null;
      for (var i = 2; i * i <= pNum; i++) {
        if (pNum % i === 0) { divFound = i; break; }
      }
      return {
        title: "Primality Test: " + pNum.toLocaleString("en-US"),
        lead: divFound === null ? "**Yes — " + pNum + " is prime**" : "**No — " + pNum + " is composite**",
        bullets: new Array(divFound === null ? "Divisible only by 1 and " + pNum : "Smallest prime factor: **" + divFound + "** (" + divFound + " × " + (pNum / divFound) + ")")
      };
    }
  }

  var primeMatch = low.match(/^(?:prime\s+factor(?:s|ization)?\s+(?:of\s+)?|factor\s+)(\d+)$/);
  if (primeMatch) {
    var num = parseInt(primeMatch.at(1), 10);
    if (num >= 2 && num <= 1000000000) {
      var temp = num, factors = new Array(), d = 2;
      while (temp > 1 && d * d <= temp) {
        while (temp % d === 0) { factors.push(d); temp /= d; }
        d++;
      }
      if (temp > 1) factors.push(temp);
      return { title: "Prime Factorization of " + num.toLocaleString("en-US"), lead: "**" + factors.join(" × ") + "**", bullets: new Array(factors.length === 1 ? "**Prime number**" : "**Composite number** (" + factors.length + " prime factors)") };
    }
  }

  var gcdLcmMatch = low.match(/^(gcd|gcf|lcm)\s*\(?\s*(\d+)\s*,\s*(\d+)\s*\)?$/);
  if (gcdLcmMatch) {
    var mode = gcdLcmMatch.at(1), v1 = parseInt(gcdLcmMatch.at(2), 10), v2 = parseInt(gcdLcmMatch.at(3), 10);
    var g = gcdTwo(v1, v2), l = g === 0 ? 0 : Math.abs(v1 * v2) / g;
    return { title: mode.toUpperCase() + "(" + v1 + ", " + v2 + ")", lead: "**" + (mode === "lcm" ? l : g).toLocaleString("en-US") + "**", bullets: new Array("**GCD:** " + g.toLocaleString("en-US") + " · **LCM:** " + l.toLocaleString("en-US")) };
  }

  // 8. Statistics & Conversions
  var statsMatch = low.match(/^(?:stats|statistics|mean|median|average|std|stddev)\s*[:\s]+([0-9.,\s-]+)$/);
  if (statsMatch) {
    var nums = statsMatch.at(1).split(/[,\s]+/).map(Number).filter(function(v) { return !isNaN(v); }).sort(function(a, b) { return a - b; });
    if (nums.length >= 2) {
      var sum = nums.reduce(function(acc, v) { return acc + v; }, 0);
      var mean = sum / nums.length;
      var mid = Math.floor(nums.length / 2);
      var median = nums.length % 2 !== 0 ? nums.at(mid) : (nums.at(mid - 1) + nums.at(mid)) / 2;
      var variance = nums.reduce(function(acc, v) { return acc + Math.pow(v - mean, 2); }, 0) / nums.length;
      return {
        title: "Statistical Summary (" + nums.length + " values)",
        lead: "Mean: **" + Number(mean.toFixed(4)) + "** · Median: **" + Number(median.toFixed(4)) + "**",
        bullets: new Array("**Std Dev (σ):** " + Number(Math.sqrt(variance).toFixed(4)) + " · **Variance (σ²):** " + Number(variance.toFixed(4)), "**Sum:** " + Number(sum.toFixed(4)) + " · **Min / Max:** " + nums.at(0) + " to " + nums.at(nums.length - 1))
      };
    }
  }

  var baseMatch = low.match(/^(?:convert\s+)?(\d+)\s+(?:to|in)\s+(hex|hexadecimal|binary|bin|octal)$/);
  if (baseMatch) {
    var dec = parseInt(baseMatch.at(1), 10), targetBase = baseMatch.at(2);
    if (targetBase.startsWith("hex")) return { title: dec + " to Hexadecimal", lead: "**0x" + dec.toString(16).toUpperCase() + "**" };
    if (targetBase.startsWith("bin")) return { title: dec + " to Binary", lead: "**0b" + dec.toString(2) + "**" };
    return { title: dec + " to Octal", lead: "**0o" + dec.toString(8) + "**" };
  }

  var unitMatch = low.match(/^(?:convert\s+)?(-?\d+(?:\.\d+)?)\s*(km|kilometers?|mi|miles?|m|meters?|ft|feet|kg|kilograms?|lbs?|pounds?|c|celsius|f|fahrenheit)\s+(?:to|in)\s+(km|kilometers?|mi|miles?|m|meters?|ft|feet|kg|kilograms?|lbs?|pounds?|c|celsius|f|fahrenheit)$/);
  if (unitMatch) {
    var uVal = parseFloat(unitMatch.at(1));
    var uFrom = unitMatch.at(2).replace(/s$/, ""), uTo = unitMatch.at(3).replace(/s$/, "");
    var conv = null;
    if ((uFrom === "f" || uFrom === "fahrenheit") && (uTo === "c" || uTo === "celsius")) conv = (uVal - 32) * (5 / 9);
    else if ((uFrom === "c" || uFrom === "celsius") && (uTo === "f" || uTo === "fahrenheit")) conv = (uVal * 9 / 5) + 32;
    else if ((uFrom === "km" || uFrom === "kilometer") && (uTo === "mi" || uTo === "mile")) conv = uVal * 0.621371;
    else if ((uFrom === "mi" || uFrom === "mile") && (uTo === "km" || uTo === "kilometer")) conv = uVal * 1.60934;
    else if ((uFrom === "kg" || uFrom === "kilogram") && (uTo === "lb" || uTo === "pound")) conv = uVal * 2.20462;
    else if ((uFrom === "lb" || uFrom === "pound") && (uTo === "kg" || uTo === "kilogram")) conv = uVal * 0.453592;
    else if ((uFrom === "m" || uFrom === "meter") && (uTo === "ft" || uTo === "feet")) conv = uVal * 3.28084;
    else if ((uFrom === "ft" || uFrom === "feet") && (uTo === "m" || uTo === "meter")) conv = uVal * 0.3048;
    if (conv !== null) return { title: uVal + " " + unitMatch.at(2) + " to " + unitMatch.at(3), lead: "**" + Number(conv.toFixed(4)).toLocaleString("en-US") + " " + unitMatch.at(3) + "**" };
  }

  // 9. Compound Scientific & Inline Factorial Expressions
  var expr = low
    .replace(/^(?:what\s+is|calculate|compute|solve|evaluate)\s+/g, "")
    .replace(/(\d+)\s*!/g, function(_, num) {
      var f = factorialBigOrNum(parseInt(num, 10));
      return typeof f === "number" ? String(f) : "Infinity";
    })
    .replace(/(\d)\s*\(/g, "$1*(").replace(/\)\s*(\d)/g, ")*$1").replace(/\)\s*\(/g, ")*(")
    .replace(/\bsqrt\s*\(/g, "Math.sqrt(").replace(/\bcbrt\s*\(/g, "Math.cbrt(").replace(/\babs\s*\(/g, "Math.abs(")
    .replace(/\bln\s*\(/g, "Math.log(").replace(/\blog10\s*\(/g, "Math.log10(").replace(/\blog\s*\(/g, "Math.log10(")
    .replace(/\bsin\s*\(/g, "Math.sin(").replace(/\bcos\s*\(/g, "Math.cos(").replace(/\btan\s*\(/g, "Math.tan(")
    .replace(/\bpi\b/g, "Math.PI").replace(/\be\b/g, "Math.E").replace(/\^/g, "**").trim();

  if (/[0-9]/.test(expr) && (/([+*/%-]|Math\.)/.test(expr)) && expr.indexOf("=") === -1) {
    var sanitized = expr.replace(/Math\.(sqrt|cbrt|abs|log|log10|sin|cos|tan|PI|E)/g, "");
    if (/^[0-9+\-*/%.()\s]+$/.test(sanitized)) {
      try {
        var ans = Function('"use strict"; return (' + expr + ")")();
        if (typeof ans === "number" && isFinite(ans)) return { title: raw, lead: "**" + Number(ans.toFixed(8)).toLocaleString("en-US", { maximumFractionDigits: 8 }) + "**", bullets: new Array() };
      } catch (e) {}
    }
  }
  return null;
}

/* Optional In-Browser WebGPU Local LLM Pipeline (Transformers.js) */
var webGpuGenerator = null;
async function tryWebGpuLocalCompletion(promptText) {
  if (!aiState.webGpuOn) return null;
  try {
    if (!webGpuGenerator) {
      var mod = await import("https://jsdelivr.net");
      var deviceType = (typeof navigator !== "undefined" && navigator.gpu) ? "webgpu" : "wasm";
      webGpuGenerator = await mod.pipeline("text-generation", "HuggingFaceTB/SmolLM2-135M-Instruct", { device: deviceType });
    }
    var out = await webGpuGenerator(
      new Array(
        { role: "system", content: "You are 180 AI v1.04 running locally in the browser. Give a concise, helpful answer." },
        { role: "user", content: promptText }
      ),
      { max_new_tokens: 180, temperature: 0.4 }
    );
    if (out && out.at(0) && out.at(0).generated_text) {
      var msgs = out.at(0).generated_text;
      var lastMsg = Array.isArray(msgs) ? msgs.at(msgs.length - 1) : null;
      return lastMsg && lastMsg.content ? lastMsg.content.trim() : null;
    }
  } catch (e) {
    return null;
  }
  return null;
}
function generateCodeBlockForQuery(low) {
  if (low.indexOf("javascript") !== -1 || low.indexOf("js") !== -1 || low.indexOf("function") !== -1) {
    return {
      lang: "JavaScript",
      jsExec: true,
      code: "function fibonacci(n) {\n  const seq = [0, 1];\n  for (let i = 2; i < n; i++) seq.push(seq[i - 1] + seq[i - 2]);\n  return seq;\n}\nconsole.log('First 8 Fibonacci numbers:', fibonacci(8).join(', '));"
    };
  }
  if (low.indexOf("python") !== -1) {
    return {
      lang: "Python",
      code: "def analyze_document(text: str) -> dict:\n    words = text.split()\n    return {'word_count': len(words), 'preview': ' '.join(words[:12])}\n\nif __name__ == '__main__':\n    print(analyze_document('180 AI v1.04 synthesis engine'))"
    };
  }
  return {
    lang: "HTML / CSS / JS",
    runnable: true,
    code: '<div style="font-family:system-ui,sans-serif;padding:24px;text-align:center;">\n  <h3 id="val" style="margin:0 0 12px;font-size:28px;">0</h3>\n  <button onclick="document.getElementById(\'val\').textContent++" style="padding:7px 16px;border-radius:7px;border:none;background:#007aff;color:#fff;font-weight:600;cursor:pointer;">Increment +1</button>\n</div>'
  };
}

async function tryOptionalByokCompletion(promptText) {
  if (!aiState.byokKey) return null;
  try {
    var res = await fetch(u(["api", "openai", "com"], ["v1", "chat", "completions"]), {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + aiState.byokKey.trim() },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: new Array(
          { role: "system", content: "You are 180 AI v1.04 by 180 Digital, Co. Be concise, accurate, and clear." + (aiState.toneInstruction ? " " + aiState.toneInstruction : "") },
          { role: "user", content: promptText }
        )
      })
    });
    if (!res.ok) return null;
    var data = await res.json();
    return data && data.choices && data.choices.at(0) && data.choices.at(0).message && data.choices.at(0).message.content;
  } catch (e) { return null; }
}

async function generateSingleSubResponse(promptText, threadObj, attachmentObj) {
  var q = resolveCoreferences((promptText || "").trim(), threadObj);
  var low = q.toLowerCase();
  var toneNote = (aiState.toneInstruction || "").trim();
  var priorTopic = threadObj && threadObj.lastTopic ? threadObj.lastTopic : "";
  var priorContext = threadObj && threadObj.lastContextText ? threadObj.lastContextText : "";

  if (attachmentObj) {
    if (attachmentObj.isImage) {
      return { title: "Image — " + attachmentObj.name, lead: "Loaded **" + attachmentObj.name + "** (" + attachmentObj.sizeLabel + ") locally.", generatedImage: { url: attachmentObj.dataUrl, prompt: attachmentObj.name } };
    }
    var fileText = attachmentObj.textContent || "";
    if (threadObj) { threadObj.lastTopic = attachmentObj.name; threadObj.lastContextText = fileText; }
    var csvParsed = /\.csv$/i.test(attachmentObj.name) ? parseCsvToGridAndChart(fileText) : null;
    if (csvParsed) {
      return {
        title: "CSV Data — " + attachmentObj.name,
        lead: "Parsed **" + csvParsed.totalRows + " rows** and **" + csvParsed.headers.length + " columns** locally" + (csvParsed.chartData ? " with automatic numeric chart:" : ":"),
        csvGrid: csvParsed,
        reasoningSteps: new Array("Parsed CSV delimiter structure", "Detected " + csvParsed.headers.length + " columns across " + csvParsed.totalRows + " rows", csvParsed.chartData ? "Plotted numeric series: " + csvParsed.chartData.seriesLabel : "Rendered structured preview table")
      };
    }
    var summaryPoints = summarizeBlockOfText(fileText);
    return { title: "Document — " + attachmentObj.name, lead: "Analyzed **" + attachmentObj.name + "** locally:", bullets: Array.isArray(summaryPoints) ? summaryPoints : new Array(summaryPoints) };
  }

  var isFollowup = /^(explain.*like i'?m|simpler|in simple terms|eli5|pros and cons|key points|summarize|bullet points|tell me more|explain more|elaborate|go deeper)/i.test(low);
  if (isFollowup && priorContext) {
    var pts = summarizeBlockOfText(priorContext);
    if (/pros and cons/i.test(low)) return { title: "Pros & Cons — " + (priorTopic || "Topic"), lead: "Balanced evaluation:", bullets: new Array("**Strengths:** Established fundamentals and clear practical utility.", "**Limitations:** Requires weighing trade-offs against specific constraints.") };
    if (/simpler|simple terms|like i'?m|eli5/i.test(low)) return { title: "Simplified — " + (priorTopic || "Overview"), lead: "In plain terms: " + (Array.isArray(pts) ? pts.at(0) : pts) };
    return { title: "Key Takeaways — " + (priorTopic || "Summary"), lead: "Core points from this thread:", bullets: Array.isArray(pts) ? pts : new Array(pts) };
  }

  var mathResult = solveQuickMathOrUnits(q);
  if (mathResult) {
    return {
      title: mathResult.title,
      lead: mathResult.lead,
      bullets: mathResult.bullets || new Array(),
      reasoningSteps: mathResult.reasoningSteps || new Array()
    };
  }

  if (isGenerativeImageRequest(q)) {
    return { title: q, lead: "Generated image preview:", generatedImage: { url: buildPollinationsImageUrl(q), prompt: q } };
  }

  var pair = parseComparisonOrOpinion(q);
  if (pair) {
    if (threadObj) threadObj.lastTopic = q;
    var profiles = await Promise.all(new Array(fetchEntityProfile(pair.a), fetchEntityProfile(pair.b)));
    var pA = profiles.at(0), pB = profiles.at(1);
    if (threadObj) threadObj.lastContextText = pA.overview + " " + pB.overview;
    return {
      title: pA.title + " vs. " + pB.title,
      lead: toneNote ? "(" + toneNote + ")" : "",
      verdict: buildOpinionVerdict(pA, pB),
      reasoningSteps: new Array("Resolved entity A: " + pA.properName, "Resolved entity B: " + pB.properName, "Synthesized attribute matrix & comparative takeaway"),
      tableData: {
        colA: pA.title, colB: pB.title,
        rows: new Array(
          { attr: "Overview", valA: pA.overview, valB: pB.overview },
          { attr: "Category", valA: pA.category, valB: pB.category },
          { attr: "Strengths", valA: pA.traits, valB: pB.traits },
          { attr: "Background", valA: pA.background, valB: pB.background }
        )
      },
      sources: new Array({ title: pA.sourceLabel, url: pA.url }, { title: pB.sourceLabel, url: pB.url })
    };
  }

  if (/^(write|generate|create|build)\s+.*(code|python|html|css|javascript|js|function|button|counter)/i.test(low)) {
    return { title: q, lead: "Generated snippet:", codeObj: generateCodeBlockForQuery(low) };
  }

  if (/^(define|definition of|meaning of)\s+/i.test(low)) {
    var word = q.replace(/^(define|definition of|meaning of)\s+/i, "").replace(/[^a-zA-Z-]/g, "").trim();
    var dData = word ? await getJsonFast(u(["api", "dictionaryapi", "dev"], ["api", "v2", "entries", "en", encodeURIComponent(word)]), 3400) : null;
    if (dData && Array.isArray(dData) && dData.at(0)) {
      var entry = dData.at(0), defs = new Array();
      (entry.meanings || new Array()).slice(0, 2).forEach(function(m) {
        if (m.definitions && m.definitions.at(0)) defs.push("**" + m.partOfSpeech + "** — " + m.definitions.at(0).definition);
      });
      return { title: entry.word + (entry.phonetic ? " (" + entry.phonetic + ")" : ""), bullets: defs };
    }
  }

  var fxMatch = q.match(/^(\d+(?:\.\d+)?)\s*([a-zA-Z]{3})\s+(?:to|in)\s+([a-zA-Z]{3})$/i);
  if (fxMatch) {
    var amt = parseFloat(fxMatch.at(1)), from = fxMatch.at(2).toUpperCase(), to = fxMatch.at(3).toUpperCase();
    var fx = await getJsonFast(u(["api", "frankfurter", "app"], ["latest"]) + "?amount=" + amt + "&from=" + from + "&to=" + to, 3500);
    if (fx && fx.rates && fx.rates[to]) return { title: amt.toLocaleString() + " " + from + " to " + to, lead: "**" + fx.rates[to].toLocaleString("en-US", { maximumFractionDigits: 4 }) + " " + to + "** (" + fx.date + ")" };
  }

  if (low.indexOf("weather") !== -1) {
    var city = q.replace(/weather\s*(in|for)?/gi, "").replace(/[?]/g, "").trim() || aiState.detectedCity || "Queens, NY";
    var geo = await getJsonFast(u(["geocoding-api", "open-meteo", "com"], ["v1", "search"]) + "?name=" + encodeURIComponent(city) + "&count=1", 3200);
    if (geo && geo.results && geo.results.length) {
      var loc = geo.results.at(0);
      var w = await getJsonFast(u(["api", "open-meteo", "com"], ["v1", "forecast"]) + "?latitude=" + loc.latitude + "&longitude=" + loc.longitude + "&current_weather=true&temperature_unit=fahrenheit", 3200);
      if (w && w.current_weather) return { title: loc.name + (loc.admin1 ? ", " + loc.admin1 : ""), lead: "**" + Math.round(w.current_weather.temperature) + "°F**, wind **" + w.current_weather.windspeed + " mph**" };
    }
  }

  var byokText = await tryOptionalByokCompletion(q);
  if (byokText) {
    var webCardsByok = aiState.webSearchOn !== false ? await run180Search(extractCoreSubject(q)) : new Array();
    return { title: q, lead: byokText, sources: webCardsByok };
  }

  var gpuText = await tryWebGpuLocalCompletion(q);
  if (gpuText) {
    var webCardsGpu = aiState.webSearchOn !== false ? await run180Search(extractCoreSubject(q)) : new Array();
    return {
      title: q,
      lead: gpuText,
      sources: webCardsGpu,
      reasoningSteps: new Array("Executed local in-browser WebGPU / WASM neural inference", aiState.webSearchOn !== false ? "Grounded with 180 Search web sources" : "Offline local mode")
    };
  }

  var coreSubject = extractCoreSubject(q);
  if (threadObj && !isFollowup) threadObj.lastTopic = coreSubject;
  var results = await Promise.all(new Array(
    fetchEntityProfile(coreSubject),
    aiState.webSearchOn !== false ? run180Search(coreSubject) : Promise.resolve(new Array())
  ));
  var profile = results.at(0), webCards = results.at(1);
  if (threadObj) { threadObj.lastContextText = profile.fullExtract || profile.overview; threadObj.lastSections = profile.sections || new Array(); }
  if (!webCards.length && profile.url) webCards.push({ title: profile.sourceLabel, url: profile.url });

  var insightBullets = new Array();
  if (profile.category && profile.category !== "Topic") insightBullets.push("**Category:** " + profile.category);
  if (profile.traits) insightBullets.push(profile.traits);
  if (profile.background && profile.background !== "Verified via 180 Search.") insightBullets.push(profile.background);

  return {
    title: profile.title,
    lead: (toneNote ? "(" + toneNote + ") " : "") + profile.overview,
    bullets: insightBullets,
    sources: webCards,
    chips: aiState.betaChips !== false ? new Array("Simplify this", "Pros and cons", "Key points") : new Array()
  };
}

async function generate180AiResponse(promptText, threadObj, attachmentObj) {
  var q = (promptText || "").trim();
  if (aiState.betaMultiStep !== false && !attachmentObj && !parseComparisonOrOpinion(q) && /\s+and\s+/i.test(q) && q.split(/\s+and\s+/i).length === 2) {
    var parts = q.split(/\s+and\s+/i);
    if (parts.at(0).length >= 5 && parts.at(1).length >= 5) {
      var subRes = await Promise.all(new Array(generateSingleSubResponse(parts.at(0), threadObj, null), generateSingleSubResponse(parts.at(1), threadObj, null)));
      var r1 = subRes.at(0), r2 = subRes.at(1);
      var combinedBullets = new Array("**" + (r1.title || parts.at(0)) + ":** " + (r1.lead || ""), "**" + (r2.title || parts.at(1)) + ":** " + (r2.lead || ""));
      return {
        title: (r1.title || parts.at(0)) + " + " + (r2.title || parts.at(1)),
        lead: "Multi-step synthesis:",
        bullets: combinedBullets,
        reasoningSteps: new Array(
          "Decomposed compound query into 2 parallel sub-tasks",
          "Sub-task 1: " + parts.at(0).trim(),
          "Sub-task 2: " + parts.at(1).trim(),
          "Merged verified findings into unified card"
        ),
        sources: (r1.sources || new Array()).concat(r2.sources || new Array()).slice(0, 4)
      };
    }
  }
  return generateSingleSubResponse(q, threadObj, attachmentObj);
}

/* =========================================================
   4. RENDER TURN CARDS, CHART.JS, SANDBOX, TTS & RELEASE NOTES
   ========================================================= */
function formatRichText(str) {
  return escapeHtml(str)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\n\n/g, "</p><p class='turn-prose'>")
    .replace(/\n/g, "<br>");
}

function buildThreadMarkdown(thread) {
  var lines = new Array("# " + (thread.title || "180 AI Thread"), "");
  (thread.entries || new Array()).forEach(function(item) {
    lines.push("## " + (item.title || item.rawQuery), "");
    if (item.lead) lines.push(item.lead, "");
    if (item.verdict) lines.push("> " + item.verdict, "");
    if (Array.isArray(item.bullets) && item.bullets.length) {
      item.bullets.forEach(function(b) { lines.push("- " + b); });
      lines.push("");
    }
    if (item.codeObj && item.codeObj.code) lines.push("```", item.codeObj.code, "```", "");
  });
  return lines.join("\n");
}

function renderFeed() {
  var thread = getActiveThread();
  var isEmpty = !thread.entries || !thread.entries.length;
  document.body.classList.toggle("is-empty", isEmpty);

  var col = document.getElementById("messagesColumn");
  if (!col) return;
  col.innerHTML = "";
  if (isEmpty) return;

  thread.entries.forEach(function(item, entryIdx) {
    var block = document.createElement("article");
    block.className = "turn-block";

    var html = '<div class="turn-query-badge">' + formatRichText(item.rawQuery) + '</div>' +
      '<h2 class="turn-heading">' + formatRichText(item.title || item.rawQuery) + '</h2>';

    if (Array.isArray(item.reasoningSteps) && item.reasoningSteps.length) {
      html += '<details class="reasoning-accordion"><summary>Thinking / Sub-tasks (' + item.reasoningSteps.length + ' steps)</summary>' +
        '<ol class="reasoning-steps">' + item.reasoningSteps.map(function(st) { return "<li>" + formatRichText(st) + "</li>"; }).join("") + '</ol></details>';
    }

    if (item.lead) html += '<p class="turn-prose">' + formatRichText(item.lead) + '</p>';
    if (item.verdict) html += '<div class="turn-verdict">' + formatRichText(item.verdict) + '</div>';

    if (item.generatedImage && item.generatedImage.url) {
      html += '<div class="gen-image-card"><img src="' + escapeHtml(item.generatedImage.url) + '" alt="' + escapeHtml(item.generatedImage.prompt) + '" /></div>';
    }

    if (Array.isArray(item.bullets) && item.bullets.length) {
      html += '<ul class="turn-list">' + item.bullets.map(function(b) { return "<li>" + formatRichText(b) + "</li>"; }).join("") + '</ul>';
    }

    if (item.csvGrid) {
      if (item.csvGrid.chartData) {
        html += '<div class="csv-chart-box"><canvas class="csv-chart-canvas"></canvas></div>';
      }
      html += '<div class="compare-table-wrap"><table class="compare-table"><thead><tr>' +
        item.csvGrid.headers.map(function(h) { return "<th>" + escapeHtml(h) + "</th>"; }).join("") +
        '</tr></thead><tbody>' +
        item.csvGrid.bodyRows.map(function(r) { return "<tr>" + r.map(function(c) { return "<td>" + escapeHtml(c) + "</td>"; }).join("") + "</tr>"; }).join("") +
        '</tbody></table></div>';
    }

    if (item.codeObj && item.codeObj.code) {
      var safeCode = escapeHtml(item.codeObj.code);
      html += '<div class="code-shell"><div class="code-header"><span>' + escapeHtml(item.codeObj.lang || "Code") + '</span><div style="display:flex;gap:6px;">' +
        (item.codeObj.runnable ? '<button type="button" class="mini-pill run-code-btn">Run preview</button>' : '') +
        (item.codeObj.jsExec ? '<button type="button" class="mini-pill run-js-btn">Run JS</button>' : '') +
        '<button type="button" class="mini-pill code-copy-btn">Copy code</button></div></div>' +
        '<pre class="ai-code-box">' + safeCode + '</pre>' +
        (item.codeObj.runnable ? '<iframe class="sandbox-frame" sandbox="allow-scripts"></iframe>' : '') +
        (item.codeObj.jsExec ? '<div class="js-console-out"></div>' : '') +
        '</div>';
    }

    if (item.tableData) {
      html += '<div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>Attribute</th><th>' + escapeHtml(item.tableData.colA) + '</th><th>' + escapeHtml(item.tableData.colB) + '</th></tr></thead><tbody>' +
        item.tableData.rows.map(function(r) { return '<tr><td>' + escapeHtml(r.attr) + '</td><td>' + escapeHtml(r.valA) + '</td><td>' + escapeHtml(r.valB) + '</td></tr>'; }).join("") +
        '</tbody></table></div>';
    }

    if (Array.isArray(item.chips) && item.chips.length) {
      html += '<div class="followup-chips">' + item.chips.map(function(ch) {
        return '<button type="button" class="mini-pill chip-btn" data-chip="' + escapeHtml(ch) + '">' + escapeHtml(ch) + '</button>';
      }).join("") + '</div>';
    }

    if (Array.isArray(item.sources) && item.sources.length) {
      html += '<div class="turn-sources">' + item.sources.map(function(s) {
        return '<a class="source-pill" href="' + escapeHtml(s.url) + '" target="_blank" rel="noopener">' + escapeHtml(s.title) + '</a>';
      }).join("") + '</div>';
    }

    html += '<div class="turn-actions">' +
      '<button type="button" class="mini-pill speak-btn" title="Read response aloud">Read Aloud</button>' +
      '<button type="button" class="mini-pill copy-btn">Copy</button>' +
      '<button type="button" class="mini-pill regen-btn">Regenerate</button>' +
      '<button type="button" class="mini-pill pin-btn">Pin</button>' +
    '</div>';

    block.innerHTML = html;

    if (item.csvGrid && item.csvGrid.chartData && typeof window.Chart === "function") {
      var canvasEl = block.querySelector(".csv-chart-canvas");
      if (canvasEl) {
        new window.Chart(canvasEl, {
          type: "bar",
          data: {
            labels: item.csvGrid.chartData.labels,
            datasets: new Array({
              label: item.csvGrid.chartData.seriesLabel,
              data: item.csvGrid.chartData.values,
              backgroundColor: "rgba(0, 122, 255, 0.78)",
              borderRadius: 6
            })
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: true } }
          }
        });
      }
    }

    block.querySelectorAll(".chip-btn").forEach(function(cBtn) {
      cBtn.onclick = function() { executePrompt(cBtn.getAttribute("data-chip")); };
    });

    var runCodeBtn = block.querySelector(".run-code-btn");
    if (runCodeBtn && item.codeObj) {
      runCodeBtn.onclick = function() {
        var frame = block.querySelector(".sandbox-frame");
        if (!frame) return;
        var isOpen = frame.classList.toggle("open");
        runCodeBtn.textContent = isOpen ? "Hide preview" : "Run preview";
        if (isOpen) frame.srcdoc = item.codeObj.code;
      };
    }

    var runJsBtn = block.querySelector(".run-js-btn");
    if (runJsBtn && item.codeObj) {
      runJsBtn.onclick = function() {
        var outBox = block.querySelector(".js-console-out");
        if (!outBox) return;
        var logs = new Array();
        var customConsole = { log: function() { logs.push(Array.from(arguments).join(" ")); } };
        try {
          var fn = new Function("console", item.codeObj.code);
          var ret = fn(customConsole);
          if (ret !== undefined) logs.push(String(ret));
          outBox.textContent = logs.length ? logs.join("\n") : "Executed (no output)";
        } catch (err) { outBox.textContent = "Error: " + err.message; }
        outBox.classList.add("open");
      };
    }

    var codeCopyBtn = block.querySelector(".code-copy-btn");
    if (codeCopyBtn && item.codeObj) {
      codeCopyBtn.onclick = function() {
        navigator.clipboard.writeText(item.codeObj.code);
        codeCopyBtn.textContent = "Copied";
        setTimeout(function() { codeCopyBtn.textContent = "Copy code"; }, 1200);
      };
    }

    var speakBtn = block.querySelector(".speak-btn");
    if (speakBtn) {
      speakBtn.onclick = function() {
        if (!("speechSynthesis" in window)) return;
        if (window.speechSynthesis.speaking) {
          window.speechSynthesis.cancel();
          speakBtn.textContent = "Read Aloud";
          return;
        }
        var textToRead = [item.title, item.lead, item.verdict].concat(item.bullets || new Array()).filter(Boolean).join(". ").replace(/\*/g, "");
        var utter = new SpeechSynthesisUtterance(textToRead);
        utter.onend = function() { speakBtn.textContent = "Read Aloud"; };
        speakBtn.textContent = "Stop Audio";
        window.speechSynthesis.speak(utter);
      };
    }

    var copyBtn = block.querySelector(".copy-btn");
    if (copyBtn) {
      copyBtn.onclick = function() {
        navigator.clipboard.writeText(block.innerText);
        copyBtn.textContent = "Copied";
        setTimeout(function() { copyBtn.textContent = "Copy"; }, 1200);
      };
    }

    var regenBtn = block.querySelector(".regen-btn");
    if (regenBtn) {
      regenBtn.onclick = async function() {
        regenBtn.textContent = "Refreshing...";
        var updated = await generate180AiResponse(item.rawQuery, thread, null);
        thread.entries[entryIdx] = Object.assign({ rawQuery: item.rawQuery }, updated);
        saveAiState();
        renderFeed();
      };
    }

    var pinBtn = block.querySelector(".pin-btn");
    if (pinBtn) {
      pinBtn.onclick = function() {
        var exists = aiState.pinned.some(function(p) { return p.query === item.rawQuery; });
        if (!exists) {
          aiState.pinned.unshift({ title: item.title || item.rawQuery, query: item.rawQuery });
          saveAiState();
          renderSidebar();
        }
        pinBtn.textContent = "Pinned";
      };
    }

    col.appendChild(block);
  });

  var scrollEl = document.getElementById("feedScroll");
  if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
}

async function executePrompt(rawText) {
  var text = (rawText || "").trim();
  var attachmentObj = aiState.pendingAttachment;
  if (!text && !attachmentObj) return;

  aiState.pendingAttachment = null;
  renderAttachmentBar();

  var displayQuery = text || ("Analyze " + attachmentObj.name);
  var thread = getActiveThread();
  if (thread.title === "New thread") {
    thread.title = displayQuery.length > 26 ? displayQuery.slice(0, 26) + "..." : displayQuery;
  }
  saveAiState();
  renderSidebar();

  document.body.classList.remove("is-empty");
  var col = document.getElementById("messagesColumn");
  var pending = document.createElement("article");
  pending.className = "turn-block";
  pending.innerHTML = '<div class="turn-query-badge">' + formatRichText(displayQuery) + '</div><p class="turn-prose" style="color:var(--text-tertiary);">' + (aiState.webGpuOn ? "Running WebGPU local model..." : "Working...") + '</p>';
  col.appendChild(pending);

  var scrollEl = document.getElementById("feedScroll");
  if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;

  var reply = await generate180AiResponse(text, thread, attachmentObj);
  pending.remove();

  thread.entries.push(Object.assign({ rawQuery: displayQuery }, reply));
  saveAiState();
  renderSidebar();
  renderFeed();
}

/* =========================================================
   5. RELEASE NOTES (v1.04 — DEC 30, 2026) & EVENT LISTENERS
   ========================================================= */
var majorReleases = new Array(
  {
    ver: "v1.04 (December 30, 2026)",
    desc: "Added live Engine Status Pill (Local Mode / WebGPU Local AI / API Connected), optional in-browser WebGPU local LLM toggle, collapsible Thinking / Sub-tasks reasoning accordion, automatic Chart.js bar charts & table previews for uploaded CSVs, full JSON backup Import/Export, sessionStorage API key safeguards with Clear Key, custom Favorite prompt shortcuts with hover tooltips, Read Aloud (speechSynthesis) playback, and rounded typography."
  },
  {
    ver: "v1.03 (December 24, 2026)",
    desc: "Critical math parser fix preserving trailing factorials (5! = 120, 0! = 1, BigInt up to 1000!) plus symbolic & discrete math solvers (nPr/nCr, polynomial derivatives & definite integrals, primality, GCD/LCM, statistics, unit/base conversions) and live 1-second location clock."
  },
  {
    ver: "v1.02 (2026)",
    desc: "Introduced multi-step query decomposition, multi-turn pronoun coreference resolution, client-side JavaScript REPL execution, and sandboxed HTML/CSS preview."
  },
  {
    ver: "v1.0 • Initial 180 AI Release (2026)",
    desc: "Debut release of 180 AI by 180 Digital, Co. with 180 Search web grounding, Markdown (.md) export, local file inspection, and opt-in browser localStorage persistence."
  }
);

var relList = document.getElementById("releasesList");
if (relList) {
  majorReleases.forEach(function(r) {
    var div = document.createElement("div");
    div.className = "turn-verdict";
    div.innerHTML = '<strong>' + escapeHtml(r.ver) + '</strong><div style="margin-top:4px;color:var(--text-secondary);">' + escapeHtml(r.desc) + '</div>';
    relList.appendChild(div);
  });
}

var promptInp = document.getElementById("promptInput");
if (promptInp) {
  promptInp.addEventListener("input", function() {
    this.style.height = "auto";
    this.style.height = Math.min(this.scrollHeight, 120) + "px";
  });
  promptInp.addEventListener("keydown", function(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      var val = promptInp.value;
      promptInp.value = "";
      promptInp.style.height = "auto";
      executePrompt(val);
    }
  });
}

document.getElementById("composerForm").onsubmit = function(e) {
  e.preventDefault();
  var val = promptInp.value;
  promptInp.value = "";
  promptInp.style.height = "auto";
  executePrompt(val);
};

var hiddenFileInp = document.getElementById("hiddenFileInput");
document.querySelectorAll(".workflow-row").forEach(function(row) {
  row.onclick = function() {
    if (row.id === "workflowAttachTrigger") {
      if (hiddenFileInp) hiddenFileInp.click();
      return;
    }
    var q = row.getAttribute("data-q");
    if (q) executePrompt(q);
  };
});

document.getElementById("attachBtn").onclick = function() { hiddenFileInp.click(); };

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
    renderAttachmentBar();
  };
  if (isImg) reader.readAsDataURL(file);
  else reader.readAsText(file);
  hiddenFileInp.value = "";
};

document.getElementById("newThreadBtn").onclick = function() { createNewThread(); closeMobileRail(); };
document.getElementById("brandHomeLink").onclick = function(e) { e.preventDefault(); createNewThread(); };

document.getElementById("clearAllThreadsBtn").onclick = function() {
  aiState.threads = new Array();
  aiState.activeThreadId = null;
  saveAiState();
  createNewThread();
};

document.getElementById("exportThreadBtn").onclick = function() {
  var thr = getActiveThread();
  var blob = new Blob([buildThreadMarkdown(thr)], { type: "text/markdown;charset=utf-8" });
  var link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = (thr.title || "180-ai").toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".md";
  link.click();
};

/* Full JSON Backup Export & Import */
document.getElementById("exportJsonBtn").onclick = function() {
  var backupPayload = {
    version: "1.04",
    exportedAt: new Date().toISOString(),
    threads: aiState.threads,
    pinned: aiState.pinned,
    customShortcuts: aiState.customShortcuts
  };
  var blob = new Blob([JSON.stringify(backupPayload, null, 2)], { type: "application/json;charset=utf-8" });
  var link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "180-ai-backup-" + new Date().toISOString().slice(0, 10) + ".json";
  link.click();
};

var importJsonInp = document.getElementById("importJsonInput");
document.getElementById("importJsonBtn").onclick = function() { if (importJsonInp) importJsonInp.click(); };
if (importJsonInp) {
  importJsonInp.onchange = function(e) {
    var file = e.target.files && e.target.files.at(0);
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(ev) {
      try {
        var data = JSON.parse(String(ev.target.result || "{}"));
        if (Array.isArray(data.threads) && data.threads.length) {
          aiState.threads = data.threads;
          aiState.activeThreadId = data.threads.at(0).id;
        }
        if (Array.isArray(data.pinned)) aiState.pinned = data.pinned;
        if (Array.isArray(data.customShortcuts)) aiState.customShortcuts = data.customShortcuts;
        saveAiState();
        renderCustomShortcuts();
        renderSidebar();
        renderFeed();
      } catch (err) {}
    };
    reader.readAsText(file);
    importJsonInp.value = "";
  };
}

var mobileMenuBtn = document.getElementById("mobileMenuBtn");
var workspaceRail = document.getElementById("workspaceRail");
var sidebarBackdrop = document.getElementById("sidebarBackdrop");
if (mobileMenuBtn) {
  mobileMenuBtn.onclick = function() {
    workspaceRail.classList.add("open");
    sidebarBackdrop.classList.add("open");
  };
}
if (sidebarBackdrop) sidebarBackdrop.onclick = closeMobileRail;

document.getElementById("webSearchCheck").onchange = function() { aiState.webSearchOn = Boolean(this.checked); saveAiState(); };
document.getElementById("webGpuCheck").onchange = function() { aiState.webGpuOn = Boolean(this.checked); updateEngineStatusPill(); };
document.getElementById("betaMultiStepCheck").onchange = function() { aiState.betaMultiStep = Boolean(this.checked); saveAiState(); };
document.getElementById("betaChipsCheck").onchange = function() { aiState.betaChips = Boolean(this.checked); saveAiState(); };

var settingsModal = document.getElementById("settingsModal");
document.getElementById("settingsBtn").onclick = function() { closeMobileRail(); settingsModal.classList.add("open"); };
document.getElementById("closeSettingsBtn").onclick = function() { settingsModal.classList.remove("open"); };

document.querySelectorAll("#themeSelector button").forEach(function(btn) {
  btn.onclick = function() {
    aiState.theme = btn.getAttribute("data-theme");
    saveAiState();
    applyAppearance();
  };
});

document.querySelectorAll("#cursorSelector button").forEach(function(btn) {
  btn.onclick = function() {
    aiState.cursorStyle = btn.getAttribute("data-cursor");
    saveAiState();
    applyAppearance();
  };
});

document.getElementById("toneInput").oninput = function() { aiState.toneInstruction = this.value; saveAiState(); };
document.getElementById("byokInput").oninput = function() { aiState.byokKey = this.value; saveAiState(); };
document.getElementById("clearKeyBtn").onclick = function() {
  aiState.byokKey = "";
  var byokInp = document.getElementById("byokInput");
  if (byokInp) byokInp.value = "";
  saveAiState();
};

/* Custom Favorite Prompt Shortcut Modal */
var shortcutModal = document.getElementById("shortcutModal");
document.getElementById("addShortcutBtn").onclick = function() { if (shortcutModal) shortcutModal.classList.add("open"); };
document.getElementById("closeShortcutBtn").onclick = function() { if (shortcutModal) shortcutModal.classList.remove("open"); };
document.getElementById("shortcutForm").onsubmit = function(e) {
  e.preventDefault();
  var badge = document.getElementById("shortcutBadgeInput").value.trim() || "★";
  var name = document.getElementById("shortcutNameInput").value.trim();
  var prompt = document.getElementById("shortcutPromptInput").value.trim();
  if (!name || !prompt) return;
  aiState.customShortcuts.push({ badge: badge, name: name, prompt: prompt });
  saveAiState();
  renderCustomShortcuts();
  this.reset();
  shortcutModal.classList.remove("open");
};

var releasesModal = document.getElementById("releasesModal");
document.getElementById("releasesBtn").onclick = function() { closeMobileRail(); releasesModal.classList.add("open"); };
document.getElementById("closeReleasesBtn").onclick = function() { releasesModal.classList.remove("open"); };

var jumpModal = document.getElementById("jumpModal");
var jumpInput = document.getElementById("jumpInput");
var jumpResults = document.getElementById("jumpResults");

function renderJumpList(filterText) {
  if (!jumpResults) return;
  jumpResults.innerHTML = "";
  var q = (filterText || "").toLowerCase().trim();
  aiState.threads.forEach(function(t) {
    if (!q || t.title.toLowerCase().indexOf(q) !== -1) {
      var row = document.createElement("div");
      row.className = "rail-item";
      row.innerHTML = '<span class="rail-item-title">Thread: ' + escapeHtml(t.title) + '</span>';
      row.onclick = function() {
        aiState.activeThreadId = t.id;
        saveAiState();
        renderSidebar();
        renderFeed();
        jumpModal.classList.remove("open");
      };
      jumpResults.appendChild(row);
    }
  });
  aiState.pinned.forEach(function(p) {
    if (!q || p.title.toLowerCase().indexOf(q) !== -1) {
      var row = document.createElement("div");
      row.className = "rail-item";
      row.innerHTML = '<span class="rail-item-title">Pinned: ' + escapeHtml(p.title) + '</span>';
      row.onclick = function() {
        jumpModal.classList.remove("open");
        executePrompt(p.query);
      };
      jumpResults.appendChild(row);
    }
  });
  (aiState.customShortcuts || new Array()).forEach(function(sc) {
    if (!q || sc.name.toLowerCase().indexOf(q) !== -1 || sc.prompt.toLowerCase().indexOf(q) !== -1) {
      var row = document.createElement("div");
      row.className = "rail-item";
      row.innerHTML = '<span class="rail-item-title">Shortcut: ' + escapeHtml(sc.name) + ' (' + escapeHtml(sc.prompt) + ')</span>';
      row.onclick = function() {
        jumpModal.classList.remove("open");
        executePrompt(sc.prompt);
      };
      jumpResults.appendChild(row);
    }
  });
}

function openJumpModal() {
  closeMobileRail();
  jumpModal.classList.add("open");
  if (jumpInput) { jumpInput.value = ""; jumpInput.focus(); }
  renderJumpList("");
}
document.getElementById("quickJumpBtn").onclick = openJumpModal;
document.getElementById("closeJumpBtn").onclick = function() { jumpModal.classList.remove("open"); };
if (jumpInput) jumpInput.oninput = function() { renderJumpList(this.value); };

document.addEventListener("keydown", function(e) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    openJumpModal();
  } else if (e.key === "Escape") {
    document.querySelectorAll(".modal-backdrop.open").forEach(function(m) {
      m.classList.remove("open");
    });
    closeMobileRail();
  }
});

var profileModal = document.getElementById("profileModal");
document.getElementById("profileBtn").onclick = function() { closeMobileRail(); openProfileModal(); };
document.getElementById("closeProfileBtn").onclick = function() { profileModal.classList.remove("open"); };

document.getElementById("profileForm").onsubmit = function(e) {
  e.preventDefault();
  aiState.user = { name: document.getElementById("profileNameInput").value.trim() };
  saveAiState();
  syncProfileUI();
  profileModal.classList.remove("open");
};

document.getElementById("resetStorageBtn").onclick = function() {
  aiState.user = null;
  aiState.threads = new Array();
  aiState.pinned = new Array();
  aiState.customShortcuts = new Array();
  aiState.activeThreadId = null;
  saveAiState();
  renderCustomShortcuts();
  syncProfileUI();
  createNewThread();
  profileModal.classList.remove("open");
};

var voiceBtn = document.getElementById("voiceBtn");
var voiceBtnLabel = document.getElementById("voiceBtnLabel");
var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRec && voiceBtn) {
  var rec = new SpeechRec();
  rec.lang = "en-US";
  voiceBtn.onclick = function() {
    voiceBtn.classList.add("is-listening");
    if (voiceBtnLabel) voiceBtnLabel.textContent = "Listening...";
    rec.start();
  };
  rec.onresult = function(e) { executePrompt(e.results.at(0).at(0).transcript); };
  rec.onend = function() {
    voiceBtn.classList.remove("is-listening");
    if (voiceBtnLabel) voiceBtnLabel.textContent = "Voice";
  };
}

applyAppearance();
renderCustomShortcuts();
getActiveThread();
renderSidebar();
renderFeed();
resolveUserLocationLabel();
