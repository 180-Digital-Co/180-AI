var CURRENT_CODENAME = "Project Helix";
var STORAGE_KEY = "180_ai_project_helix_v2";
var SESSION_KEY_STORAGE = "180_ai_session_key";

var aiState = {
  theme: "theme-dark",
  cursorStyle: "default",
  sidebarCollapsed: false,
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
  var rawSaved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("180_ai_project_helix_v1");
  if (rawSaved) {
    var parsed = JSON.parse(rawSaved);
    if (parsed) {
      if (typeof parsed.sidebarCollapsed === "boolean") aiState.sidebarCollapsed = parsed.sidebarCollapsed;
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
        codename: CURRENT_CODENAME,
        theme: aiState.theme,
        cursorStyle: aiState.cursorStyle,
        sidebarCollapsed: aiState.sidebarCollapsed,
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
   0. RETRACTABLE SIDEBAR, ENGINE STATUS & LIVE LOCATION CLOCK
   ========================================================= */
function applySidebarState() {
  var rail = document.getElementById("workspaceRail");
  if (!rail) return;
  if (window.innerWidth > 820) {
    rail.classList.toggle("is-collapsed", Boolean(aiState.sidebarCollapsed));
    rail.classList.remove("open");
    var back = document.getElementById("sidebarBackdrop");
    if (back) back.classList.remove("open");
  }
}

function toggleSidebar() {
  var rail = document.getElementById("workspaceRail");
  var back = document.getElementById("sidebarBackdrop");
  if (!rail) return;

  if (window.innerWidth <= 820) {
    var opening = !rail.classList.contains("open");
    rail.classList.toggle("open", opening);
    if (back) back.classList.toggle("open", opening);
  } else {
    aiState.sidebarCollapsed = !aiState.sidebarCollapsed;
    rail.classList.toggle("is-collapsed", aiState.sidebarCollapsed);
    saveAiState();
  }
}

function closeMobileRail() {
  var rail = document.getElementById("workspaceRail");
  var back = document.getElementById("sidebarBackdrop");
  if (rail) rail.classList.remove("open");
  if (back) back.classList.remove("open");
}

function updateEngineStatusPill() {
  var pill = document.getElementById("engineStatusPill");
  if (!pill) return;
  if (aiState.byokKey && aiState.byokKey.trim()) {
    pill.textContent = "API Connected";
    pill.style.color = "var(--green)";
  } else if (aiState.webGpuOn) {
    pill.textContent = "WebGPU Local";
    pill.style.color = "var(--raycast-coral)";
  } else {
    pill.textContent = "Local Mode";
    pill.style.color = "var(--text-muted)";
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

async function resolveUserLocation() {
  updateLiveGreetingAndClock();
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
  return (desc || "").replace(/\s*\([^)]*\)/g, "").replace(/\s+/g, " ").trim();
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
   1. FAVORITES TILES, THREADS & LOCAL STORAGE
   ========================================================= */
function renderCustomShortcuts() {
  var slot = document.getElementById("customFavoritesSlot");
  if (!slot) return;
  slot.innerHTML = "";
  (aiState.customShortcuts || new Array()).forEach(function(sc, idx) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fav-tile";
    btn.title = sc.prompt;
    btn.innerHTML =
      '<span class="fav-box">' + escapeHtml(sc.badge || "★") + '</span>' +
      '<span class="fav-label">' + escapeHtml(sc.name || "Custom") + '</span>';

    btn.oncontextmenu = function(e) {
      e.preventDefault();
      aiState.customShortcuts.splice(idx, 1);
      saveAiState();
      renderCustomShortcuts();
    };
    btn.onclick = function() { executePrompt(sc.prompt); };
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
    cur.style.background = "var(--raycast-coral)";
  } else if (style === "ring") {
    cur.style.width = "24px";
    cur.style.height = "24px";
    cur.style.border = "2px solid var(--raycast-coral)";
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
  new Array("theme-light", "theme-dark").forEach(function(t) {
    document.body.classList.remove(t);
  });
  document.body.classList.add(aiState.theme || "theme-dark");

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

  applySidebarState();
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
  bar.innerHTML = '<span>' + escapeHtml(att.name) + '</span><button type="button" style="margin-left:4px;font-weight:700;">&times;</button>';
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
    lastComparisonVerdict: "",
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
      pinEl.innerHTML = '<div class="muted-note">No pinned items</div>';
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
   2. PROJECT HELIX: 2D FUNCTION PLOTTER & SYMBOLIC CALCULUS ENGINE
   ========================================================= */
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

function buildFunctionPlotData(exprStr, xMin, xMax, fillArea) {
  var jsExpr = (exprStr || "")
    .toLowerCase()
    .replace(/²/g, "^2").replace(/³/g, "^3").replace(/−/g, "-")
    .replace(/(\d)\s*x/g, "$1*x")
    .replace(/\)\s*x/g, ")*x")
    .replace(/\bsin\s*\(/g, "Math.sin(").replace(/\bcos\s*\(/g, "Math.cos(").replace(/\btan\s*\(/g, "Math.tan(")
    .replace(/\bsqrt\s*\(/g, "Math.sqrt(").replace(/\babs\s*\(/g, "Math.abs(")
    .replace(/\bln\s*\(/g, "Math.log(").replace(/\blog\s*\(/g, "Math.log10(")
    .replace(/\bpi\b/g, "Math.PI").replace(/\be\b/g, "Math.E")
    .replace(/\^/g, "**");

  var sanitized = jsExpr.replace(/Math\.(sin|cos|tan|sqrt|abs|log|log10|PI|E)/g, "");
  if (!/^[0-9x+\-*/%.()\s]+$/.test(sanitized) || jsExpr.indexOf("x") === -1) return null;

  var start = typeof xMin === "number" ? xMin : -10;
  var end = typeof xMax === "number" ? xMax : 10;
  if (end <= start) { start = -10; end = 10; }
  var steps = 40;
  var stepSize = (end - start) / steps;
  var labels = new Array();
  var values = new Array();

  try {
    var fn = Function("x", '"use strict"; return (' + jsExpr + ");");
    for (var i = 0; i <= steps; i++) {
      var xVal = Number((start + i * stepSize).toFixed(2));
      var yVal = fn(xVal);
      if (typeof yVal === "number" && isFinite(yVal)) {
        labels.push(String(xVal));
        values.push(Number(yVal.toFixed(4)));
      }
    }
  } catch (e) {
    return null;
  }

  if (values.length < 3) return null;
  return {
    type: "line",
    labels: labels,
    seriesLabel: "f(x) = " + exprStr.trim(),
    values: values,
    fillArea: Boolean(fillArea)
  };
}

function solveQuickMathOrUnits(input) {
  var raw = (input || "").trim().replace(/[?.]+$/g, "").trim();
  var low = raw.toLowerCase().replace(/²/g, "^2").replace(/³/g, "^3").replace(/−/g, "-");

  // 1. Project Helix 2D Function Plotter
  var plotMatch = low.match(/^(?:plot|graph|sketch|draw)\s+(?:f\(x\)\s*=\s*|y\s*=\s*)?(.+)$/) || low.match(/^(?:f\(x\)|y)\s*=\s*(.+)$/);
  if (plotMatch) {
    var fnBody = plotMatch.at(1).trim();
    var plotObj = buildFunctionPlotData(fnBody, -10, 10, false);
    if (plotObj) {
      return {
        title: "2D Function Plot: f(x) = " + fnBody,
        lead: "Plotted **f(x) = " + fnBody + "** across **x ∈ [-10, 10]**:",
        chartData: plotObj,
        bullets: new Array("**y-intercept f(0):** " + plotObj.values.at(Math.floor(plotObj.values.length / 2))),
        reasoningSteps: new Array("Parsed expression f(x) = " + fnBody, "Evaluated 41 sample points on [-10, 10]", "Rendered interactive Chart.js curve")
      };
    }
  }

  // 2. Factorial
  var factMatch = low.match(/^(?:what\s+is\s+|calculate\s+|compute\s+|solve\s+|evaluate\s+)?(?:(\d+)\s*!|factorial\s+(?:of\s+)?(\d+))$/);
  if (factMatch) {
    var n = parseInt(factMatch.at(1) || factMatch.at(2), 10);
    var fVal = factorialBigOrNum(n);
    if (fVal !== null) {
      var formatted = typeof fVal === "number" ? fVal.toLocaleString("en-US") : fVal;
      var steps = new Array();
      if (n === 0 || n === 1) steps.push(n + "! = 1 (by definition)");
      else if (n <= 12) {
        for (var k = n; k >= 1; k--) steps.push(String(k));
        steps = new Array(n + "! = " + steps.join(" × ") + " = " + formatted);
      } else steps.push("Product of all positive integers from 1 to " + n);
      return { title: n + "! (" + n + " Factorial)", lead: "**" + formatted + "**", bullets: steps };
    }
  }

  // 3. Permutations & Combinations
  var combMatch = low.match(/^(?:what\s+is\s+|calculate\s+)?(\d+)\s*(?:npr|p|ncr|c)\s*(\d+)$/);
  if (combMatch && /[pc]/i.test(low.replace(/calculate/g, ""))) {
    var opToken = low.replace(/^(?:what\s+is\s+|calculate\s+)?\d+\s*/, "").replace(/\s*\d+$/, "");
    var isPerm = opToken.indexOf("p") !== -1;
    var nVal = parseInt(combMatch.at(1), 10), rVal = parseInt(combMatch.at(2), 10);
    if (rVal >= 0 && rVal <= nVal && nVal <= 170) {
      var numF = factorialBigOrNum(nVal);
      var denF = isPerm ? factorialBigOrNum(nVal - rVal) : (factorialBigOrNum(rVal) * factorialBigOrNum(nVal - rVal));
      var resComb = Math.round(numF / denF);
      return {
        title: isPerm ? (nVal + "P" + rVal + " (Permutations)") : (nVal + "C" + rVal + " (Combinations)"),
        lead: "**" + resComb.toLocaleString("en-US") + "**",
        bullets: new Array(isPerm ? "**Formula:** n! / (n − r)!" : "**Formula:** n! / (r!(n − r)!)")
      };
    }
  }

  // 4. Quadratic Equation
  var quadMatch = low.replace(/^solve\s+/g, "").replace(/\s+/g, "").match(/^([+-]?\d*(?:\.\d+)?)x\^2([+-]\d*(?:\.\d+)?)x([+-]\d+(?:\.\d+)?)=0$/);
  if (quadMatch) {
    var qa = (quadMatch.at(1) === "" || quadMatch.at(1) === "+") ? 1 : (quadMatch.at(1) === "-" ? -1 : parseFloat(quadMatch.at(1)));
    var qb = (quadMatch.at(2) === "" || quadMatch.at(2) === "+") ? 1 : (quadMatch.at(2) === "-" ? -1 : parseFloat(quadMatch.at(2)));
    var qc = parseFloat(quadMatch.at(3));
    if (!isNaN(qa) && qa !== 0 && !isNaN(qb) && !isNaN(qc)) {
      var disc = qb * qb - 4 * qa * qc;
      var qPlot = buildFunctionPlotData(qa + "x^2 + " + qb + "x + " + qc, -10, 10, false);
      if (disc > 0) {
        var r1 = Number(((-qb + Math.sqrt(disc)) / (2 * qa)).toFixed(6));
        var r2 = Number(((-qb - Math.sqrt(disc)) / (2 * qa)).toFixed(6));
        return { title: "Quadratic Roots: " + raw, lead: "**x = " + r1 + "** or **x = " + r2 + "**", chartData: qPlot, bullets: new Array("**Discriminant (Δ):** " + Number(disc.toFixed(6))) };
      } else if (disc === 0) {
        return { title: "Quadratic Root: " + raw, lead: "**x = " + Number((-qb / (2 * qa)).toFixed(6)) + "**", chartData: qPlot, bullets: new Array("**Discriminant (Δ):** 0") };
      }
      var realP = Number((-qb / (2 * qa)).toFixed(4)), imagP = Number((Math.sqrt(-disc) / (2 * qa)).toFixed(4));
      return { title: "Complex Roots: " + raw, lead: "**x = " + realP + " ± " + imagP + "i**", chartData: qPlot, bullets: new Array("**Discriminant (Δ):** " + Number(disc.toFixed(6))) };
    }
  }

  // 5. Linear Equation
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

  // 6. Symbolic Derivative
  var derivMatch = low.match(/^(?:derivative\s+of|differentiate|d\/dx)\s*\(?([0-9x^+\-.\s]+)\)?$/);
  if (derivMatch) {
    var origPoly = derivMatch.at(1).trim();
    var pTerms = parsePolynomialTerms(origPoly);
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
    var derivStr = dStrings.length ? dStrings.join(" ") : "0";
    var derivPlot = buildFunctionPlotData(derivStr.replace(/−/g, "-"), -10, 10, false);
    if (derivPlot) derivPlot.seriesLabel = "f′(x) = " + derivStr;
    return {
      title: "Derivative: d/dx (" + origPoly + ")",
      lead: "**" + derivStr + "**",
      chartData: derivPlot,
      bullets: new Array("**Rule applied:** Power rule d/dx [axⁿ] = a·n·xⁿ⁻¹"),
      reasoningSteps: new Array("Parsed " + pTerms.length + " polynomial terms", "Applied power rule term-by-term", "Plotted derivative curve f′(x)")
    };
  }

  // 7. Definite Integral
  var intDefMatch = low.match(/^(?:integrate|integral\s+of)\s+([0-9x^+\-.\s]+?)\s+from\s+(-?\d+(?:\.\d+)?)\s+to\s+(-?\d+(?:\.\d+)?)$/);
  if (intDefMatch) {
    var intPoly = intDefMatch.at(1).trim();
    var iTerms = parsePolynomialTerms(intPoly);
    var lower = parseFloat(intDefMatch.at(2)), upper = parseFloat(intDefMatch.at(3));
    var antiTerms = iTerms.map(function(t) { return { coeff: t.coeff / (t.exp + 1), exp: t.exp + 1 }; });
    var defVal = Number((evalPolyAt(antiTerms, upper) - evalPolyAt(antiTerms, lower)).toFixed(6));
    var areaPlot = buildFunctionPlotData(intPoly, lower, upper, true);
    if (areaPlot) areaPlot.seriesLabel = "∫(" + intPoly + ") dx [" + lower + ", " + upper + "]";
    return {
      title: "Definite Integral: ∫(" + intPoly + ") dx from " + lower + " to " + upper,
      lead: "**" + defVal.toLocaleString("en-US") + "**",
      chartData: areaPlot,
      bullets: new Array("**Evaluation:** F(" + upper + ") − F(" + lower + ") = " + defVal),
      reasoningSteps: new Array("Computed antiderivative F(x)", "Evaluated F(" + upper + ") − F(" + lower + ")", "Shaded area under curve across [" + lower + ", " + upper + "]")
    };
  }

  // 8. Number Theory, Stats & Base Conversions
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
        bullets: new Array(divFound === null ? "Divisible only by 1 and " + pNum : "Smallest prime factor: **" + divFound + "**")
      };
    }
  }

  var gcdLcmMatch = low.match(/^(gcd|gcf|lcm)\s*\(?\s*(\d+)\s*,\s*(\d+)\s*\)?$/);
  if (gcdLcmMatch) {
    var mode = gcdLcmMatch.at(1), v1 = parseInt(gcdLcmMatch.at(2), 10), v2 = parseInt(gcdLcmMatch.at(3), 10);
    var g = gcdTwo(v1, v2), l = g === 0 ? 0 : Math.abs(v1 * v2) / g;
    return { title: mode.toUpperCase() + "(" + v1 + ", " + v2 + ")", lead: "**" + (mode === "lcm" ? l : g).toLocaleString("en-US") + "**", bullets: new Array("**GCD:** " + g.toLocaleString("en-US") + " · **LCM:** " + l.toLocaleString("en-US")) };
  }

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
        bullets: new Array(
          "**Std Dev (σ):** " + Number(Math.sqrt(variance).toFixed(4)) + " · **Variance:** " + Number(variance.toFixed(4)),
          "**Sum:** " + Number(sum.toFixed(4)) + " · **Range:** " + nums.at(0) + " to " + nums.at(nums.length - 1)
        )
      };
    }
  }

  var baseMatch = low.match(/^(?:convert\s+)?(\d+)\s+(?:to|in)\s+(hex|hexadecimal|binary|bin|octal)$/);
  if (baseMatch) {
    var dec = parseInt(baseMatch.at(1), 10), targetBase = baseMatch.at(2);
    if (targetBase.startsWith("hex")) return { title: dec + " to Hexadecimal", lead: "**0x" + dec.toString(16).toUpperCase() + "**", bullets: new Array("Base-16 representation") };
    if (targetBase.startsWith("bin")) return { title: dec + " to Binary", lead: "**0b" + dec.toString(2) + "**", bullets: new Array("Base-2 representation") };
    return { title: dec + " to Octal", lead: "**0o" + dec.toString(8) + "**", bullets: new Array("Base-8 representation") };
  }

  // 9. Compound Arithmetic & Inline Factorials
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
        { role: "system", content: "You are 180 AI (Project Helix) running locally in the browser. Give a concise, accurate answer." },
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
/* =========================================================
   3. DOMAIN-AWARE KNOWLEDGE ENGINE (POKÉAPI + WIKIPEDIA + DDG)
   ========================================================= */
function cleanAndDedupeSentences(rawText, maxSentences) {
  var cleaned = cleanWikiText(rawText);
  if (!cleaned) return new Array();
  var rawParts = cleaned.match(/[^.!?]+[.!?]+/g) || new Array(cleaned);
  var out = new Array();
  var seen = new Set();

  rawParts.forEach(function(s) {
    var trimmed = s.trim();
    if (!trimmed || trimmed.length < 22) return;
    if (/^(?:\d|\(|\)|\.|•|-)+$/.test(trimmed)) return;
    if (/^(?:may refer to|this article is about|for other uses|five more evolutions)/i.test(trimmed)) return;
    var norm = trimmed.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 65);
    if (norm && !seen.has(norm)) {
      seen.add(norm);
      out.push(trimmed);
    }
  });
  return out.slice(0, maxSentences || 8);
}

function getDistinctBulletPoints(sentences, skipFirstCount, maxBullets) {
  var bullets = new Array();
  var used = new Set();
  sentences.slice(skipFirstCount || 1).forEach(function(s) {
    if (bullets.length >= (maxBullets || 4)) return;
    var key = s.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 50);
    if (!used.has(key)) {
      used.add(key);
      bullets.push(s);
    }
  });
  return bullets;
}

function formatPokemonSlug(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/^mega\s+([a-z0-9-]+)$/i, "$1-mega")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function titleCaseWords(str) {
  return String(str || "").split(/[\s-]+/).map(function(w) {
    return w ? (w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()) : "";
  }).join(" ");
}

async function fetchPokemonStructuredData(rawName) {
  var cleanName = extractCoreSubject(rawName).replace(/\bpokemon\b|\bpokémon\b/gi, "").trim();
  var slug = formatPokemonSlug(cleanName);
  if (!slug || slug.length < 3 || slug.length > 28) return null;

  var pokeUrl = u(["pokeapi", "co"], ["api", "v2", "pokemon", encodeURIComponent(slug)]);
  var data = await getJsonFast(pokeUrl, 2800);
  if (!data || !Array.isArray(data.stats) || !data.name) return null;

  var statMap = {};
  var bst = 0;
  data.stats.forEach(function(st) {
    var k = st.stat && st.stat.name ? st.stat.name : "";
    var val = Number(st.base_stat || 0);
    statMap[k] = val;
    bst += val;
  });

  var types = (data.types || new Array()).map(function(t) {
    return titleCaseWords(t.type && t.type.name ? t.type.name : "");
  }).filter(Boolean);

  var abilities = (data.abilities || new Array()).map(function(a) {
    var abName = titleCaseWords(a.ability && a.ability.name ? a.ability.name : "");
    return a.is_hidden ? (abName + " (Hidden)") : abName;
  }).filter(Boolean);

  var displayName = titleCaseWords(data.name);
  var role = "Balanced All-Rounder";
  if ((statMap["attack"] || 0) >= 115 && (statMap["attack"] || 0) > (statMap["special-attack"] || 0)) role = "Physical Attacker";
  else if ((statMap["special-attack"] || 0) >= 110 && (statMap["special-attack"] || 0) > (statMap["attack"] || 0)) role = "Special Attacker";
  else if ((statMap["speed"] || 0) >= 100 && (statMap["special-defense"] || 0) >= 100) role = "Fast Special Wall / Support";
  else if ((statMap["speed"] || 0) >= 105) role = "Fast Sweeper";
  else if ((statMap["defense"] || 0) >= 110 || (statMap["special-defense"] || 0) >= 110) role = "Defensive Tank";

  return {
    isPokemon: true,
    id: data.id,
    name: displayName,
    types: types.join(" / "),
    abilities: abilities.join(", "),
    hp: statMap["hp"] || 0,
    atk: statMap["attack"] || 0,
    def: statMap["defense"] || 0,
    spa: statMap["special-attack"] || 0,
    spd: statMap["special-defense"] || 0,
    spe: statMap["speed"] || 0,
    bst: bst,
    role: role,
    sourceUrl: "https://bulbagarden.net" + encodeURIComponent(displayName.replace(/ /g, "_")) + "_(Pok%C3%A9mon)"
  };
}

function buildPokemonComparisonResult(pA, pB) {
  var edgesA = new Array();
  var edgesB = new Array();

  if (pA.bst > pB.bst) edgesA.push("higher Base Stat Total (" + pA.bst + " vs " + pB.bst + ")");
  else if (pB.bst > pA.bst) edgesB.push("higher Base Stat Total (" + pB.bst + " vs " + pA.bst + ")");

  if (pA.atk > pB.atk + 10) edgesA.push("much stronger Physical Attack (" + pA.atk + " vs " + pB.atk + ")");
  else if (pB.atk > pA.atk + 10) edgesB.push("much stronger Physical Attack (" + pB.atk + " vs " + pA.atk + ")");

  if (pA.spa > pB.spa + 10) edgesA.push("higher Special Attack (" + pA.spa + " vs " + pB.spa + ")");
  else if (pB.spa > pA.spa + 10) edgesB.push("higher Special Attack (" + pB.spa + " vs " + pA.spa + ")");

  if (pA.spe > pB.spe + 10) edgesA.push("significantly faster Speed (" + pA.spe + " vs " + pB.spe + ")");
  else if (pB.spe > pA.spe + 10) edgesB.push("significantly faster Speed (" + pB.spe + " vs " + pA.spe + ")");

  if (pA.spd > pB.spd + 8) edgesA.push("stronger Special Defense (" + pA.spd + " vs " + pB.spd + ")");
  else if (pB.spd > pA.spd + 8) edgesB.push("stronger Special Defense (" + pB.spd + " vs " + pA.spd + ")");

  // Competitive viability & speed-tier weighting
  var scoreA = pA.bst + (pA.spe * 0.65) + (/drought|intimidate|speed boost|magic guard|regenerator/i.test(pA.abilities) ? 45 : 0);
  var scoreB = pB.bst + (pB.spe * 0.65) + (/drought|intimidate|speed boost|magic guard|regenerator/i.test(pB.abilities) ? 45 : 0);

  var winner = scoreA >= scoreB ? pA : pB;
  var runnerUp = scoreA >= scoreB ? pB : pA;
  var winReason = winner === pB
    ? (edgesB.length ? edgesB.slice(0, 2).join(" and ") : "better speed tier and utility")
    : (edgesA.length ? edgesA.slice(0, 2).join(" and ") : "higher overall stat total");

  if (/drought/i.test(winner.abilities)) {
    winReason += ", plus the **Drought** ability to summon Harsh Sunlight automatically";
  }

  var verdictText = "**Verdict — " + winner.name + " is better overall:** **" + winner.name + "** wins the head-to-head matchup thanks to " + winReason + ". Choose **" + runnerUp.name + "** instead if you specifically want a **" + runnerUp.role.toLowerCase() + "** (" + (edgesA.length && runnerUp === pA ? edgesA.at(0) : (edgesB.at(0) || runnerUp.bst + " BST")) + ").";

  return {
    title: pA.name + " vs. " + pB.name + " (Pokémon Battle & Stat Comparison)",
    verdict: verdictText,
    comparison: {
      nameA: pA.name + " (#" + pA.id + ")",
      nameB: pB.name + " (#" + pB.id + ")",
      rows: new Array(
        { label: "Type", valA: pA.types, valB: pB.types },
        { label: "Combat Role", valA: pA.role, valB: pB.role },
        { label: "Base Stat Total", valA: String(pA.bst), valB: String(pB.bst) },
        { label: "HP / Def / Sp.Def", valA: pA.hp + " / " + pA.def + " / " + pA.spd, valB: pB.hp + " / " + pB.def + " / " + pB.spd },
        { label: "Attack / Sp.Atk", valA: pA.atk + " / " + pA.spa, valB: pB.atk + " / " + pB.spa },
        { label: "Speed", valA: String(pA.spe), valB: String(pB.spe) },
        { label: "Abilities", valA: pA.abilities, valB: pB.abilities }
      )
    },
    sources: new Array(
      { title: pA.name + " — Bulbapedia", url: pA.sourceUrl },
      { title: pB.name + " — Bulbapedia", url: pB.sourceUrl }
    )
  };
}

async function fetchRichTopicProfile(rawSubject) {
  var subject = extractCoreSubject(rawSubject);
  var subjLow = subject.toLowerCase();

  // Check if subject is a Pokémon first for rich structured stats
  var pokeHit = await fetchPokemonStructuredData(subject);
  if (pokeHit) {
    return {
      title: pokeHit.name + " (Pokémon #" + pokeHit.id + ")",
      description: pokeHit.types + "-type Pokémon · " + pokeHit.role,
      pokemon: pokeHit,
      fullText: pokeHit.name + " is a " + pokeHit.types + "-type Pokémon with a Base Stat Total of " + pokeHit.bst + " (HP " + pokeHit.hp + ", Attack " + pokeHit.atk + ", Defense " + pokeHit.def + ", Sp. Atk " + pokeHit.spa + ", Sp. Def " + pokeHit.spd + ", Speed " + pokeHit.spe + ") and abilities: " + pokeHit.abilities + ".",
      sentences: new Array(
        pokeHit.name + " is a **" + pokeHit.types + "-type** Pokémon (#" + pokeHit.id + ") classified as a **" + pokeHit.role + "**.",
        "**Base Stats (Total " + pokeHit.bst + "):** HP " + pokeHit.hp + " · Attack " + pokeHit.atk + " · Defense " + pokeHit.def + " · Sp. Atk " + pokeHit.spa + " · Sp. Def " + pokeHit.spd + " · Speed " + pokeHit.spe + ".",
        "**Abilities:** " + pokeHit.abilities + "."
      ),
      sections: new Array(),
      sources: new Array({ title: pokeHit.name + " — Bulbapedia", url: pokeHit.sourceUrl })
    };
  }

  var searchUrl = u(["en", "wikipedia", "org"], ["w", "api.php"]) + "?action=query&list=search&srsearch=" + encodeURIComponent(subject) + "&srlimit=6&format=json&origin=*";
  var ddgUrl = u(["api", "duckduckgo", "com"], [""]) + "?q=" + encodeURIComponent(subject) + "&format=json&no_html=1&skip_disambig=1";

  var res = await Promise.all(new Array(getJsonFast(searchUrl, 3600), getJsonFast(ddgUrl, 3000)));
  var wData = res.at(0), dData = res.at(1);

  var sources = new Array();
  var topTitle = null;
  var matchedHitSnippet = "";

  if (dData && dData.AbstractURL && dData.Heading) {
    sources.push({ title: dData.Heading + " (" + (dData.AbstractSource || "Reference") + ")", url: dData.AbstractURL });
  }

  if (wData && wData.query && Array.isArray(wData.query.search)) {
    wData.query.search.forEach(function(hit) {
      if (/^list of /i.test(hit.title)) return;
      var hLow = hit.title.toLowerCase();
      var isDirectMatch = hLow === subjLow || hLow.indexOf(subjLow) !== -1 || subjLow.indexOf(hLow) !== -1;
      if (!topTitle && isDirectMatch) topTitle = hit.title;
      if (!matchedHitSnippet) matchedHitSnippet = String(hit.snippet || "").replace(/<[^>]+>/g, "").trim();
      sources.push({
        title: hit.title + " — Wikipedia",
        url: u(["en", "wikipedia", "org"], ["wiki", encodeURIComponent(hit.title.replace(/ /g, "_"))])
      });
    });
  }

  var title = subject, description = "", extractText = "", sections = new Array();

  if (topTitle) {
    var detailUrl = u(["en", "wikipedia", "org"], ["w", "api.php"]) + "?action=query&titles=" + encodeURIComponent(topTitle) + "&redirects=1&prop=extracts|description|pageprops&exchars=4000&explaintext=true&format=json&origin=*";
    var detailData = await getJsonFast(detailUrl, 3800);
    if (detailData && detailData.query && detailData.query.pages) {
      var page = detailData.query.pages[Object.keys(detailData.query.pages).at(0)];
      if (page && page.extract) {
        var isDisambig = page.pageprops && typeof page.pageprops.disambiguation !== "undefined";
        if (!isDisambig && !/may refer to:/i.test(page.extract.slice(0, 220))) {
          title = page.title || topTitle;
          description = cleanCategoryLabel(page.description || "");
          extractText = page.extract;

          var parts = page.extract.split(/\n==+\s*([^=]+?)\s*==+\n/);
          var introClean = cleanWikiText(parts.at(0));
          if (introClean) sections.push({ heading: "Overview", text: introClean });
          for (var i = 1; i < parts.length; i += 2) {
            var secHead = (parts.at(i) || "").trim();
            var secBody = cleanWikiText(parts.at(i + 1) || "");
            if (secHead && secBody && !/^(see also|references|external links|further reading|notes)$/i.test(secHead)) {
              sections.push({ heading: secHead, text: secBody });
            }
          }
        }
      }
    }
  }

  if (!extractText && dData && dData.AbstractText) {
    title = (dData.Heading && dData.Heading.toLowerCase().indexOf(subjLow) !== -1) ? dData.Heading : subject;
    extractText = cleanWikiText(dData.AbstractText);
    sections.push({ heading: "Overview", text: extractText });
  }

  var sentences = cleanAndDedupeSentences(sections.length ? sections.at(0).text : extractText, 10);
  if (!sentences.length && matchedHitSnippet) {
    sentences = cleanAndDedupeSentences(matchedHitSnippet + ".", 4);
  }

  return {
    title: title,
    description: description,
    fullText: cleanWikiText(extractText || matchedHitSnippet),
    sentences: sentences,
    sections: sections,
    sources: sources.slice(0, 4)
  };
}

function buildSmartFollowUpChips(query, title, sections, isPokemonCmp) {
  var qLow = (query || "").toLowerCase();
  var subj = title || extractCoreSubject(query);
  var chips = new Array();

  if (isPokemonCmp) {
    chips.push({ label: "Which is better overall?", prompt: "Which one is better overall and why?" });
    chips.push({ label: "Compare Charizard vs Blastoise", prompt: "Charizard vs Blastoise" });
    return chips;
  }

  if (/^(?:plot|graph|derivative|integrate|solve|stats|\d+\s*!)/i.test(qLow)) {
    chips.push({ label: "Plot 3x³ − 4x + 5", prompt: "plot 3x^3 - 4x + 5" });
    chips.push({ label: "Derivative of x³ − 4x", prompt: "derivative of x^3 - 4x" });
    chips.push({ label: "Integrate x² [0, 3]", prompt: "integrate x^2 from 0 to 3" });
    return chips;
  }

  if (/\bvs\.?\b|\bversus\b|\bcompare\b/i.test(qLow)) {
    chips.push({ label: "Which one is better?", prompt: "Which one is better overall and why?" });
    chips.push({ label: "Key trade-offs", prompt: "What are the main trade-offs between " + subj + "?" });
    return chips;
  }

  chips.push({ label: "Simplify this", prompt: "Explain " + subj + " in simple terms" });
  if (sections && sections.length > 1) {
    var nextSec = sections.at(1).heading;
    chips.push({ label: nextSec, prompt: "Tell me about " + nextSec + " of " + subj });
  } else {
    chips.push({ label: "Pros and cons", prompt: "What are the main advantages and limitations of " + subj + "?" });
  }
  chips.push({ label: "Key facts", prompt: "Give me the 4 most important facts about " + subj });
  return chips.slice(0, 3);
}

/* =========================================================
   4. CSV PARSER, CHART.JS RENDERER & CODE SANDBOX
   ========================================================= */
function parseCsvDataForChart(csvText) {
  var lines = String(csvText || "").trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return null;
  var headers = lines.at(0).split(",").map(function(h) { return h.trim().replace(/^"|"$/g, ""); });
  var labels = new Array();
  var values = new Array();
  var numColIdx = -1;

  for (var r = 1; r < Math.min(lines.length, 30); r++) {
    var cols = lines.at(r).split(",").map(function(c) { return c.trim().replace(/^"|"$/g, ""); });
    if (cols.length < 2) continue;
    if (numColIdx === -1) {
      for (var c = 1; c < cols.length; c++) {
        if (!isNaN(parseFloat(cols.at(c)))) { numColIdx = c; break; }
      }
    }
    if (numColIdx !== -1 && !isNaN(parseFloat(cols.at(numColIdx)))) {
      labels.push(cols.at(0) || ("Row " + r));
      values.push(parseFloat(cols.at(numColIdx)));
    }
  }
  if (values.length < 2) return null;
  return {
    type: "bar",
    labels: labels,
    seriesLabel: headers.at(numColIdx) || "Value",
    values: values,
    fillArea: false
  };
}

function renderChartInsideContainer(containerEl, chartData) {
  if (!containerEl || !chartData || typeof Chart === "undefined") return;
  var box = document.createElement("div");
  box.className = "csv-chart-box";
  var canvas = document.createElement("canvas");
  box.appendChild(canvas);
  containerEl.appendChild(box);

  var isDark = document.body.classList.contains("theme-dark");
  var tickColor = isDark ? "#9ca3af" : "#475569";
  var gridColor = isDark ? "rgba(255,255,255,0.07)" : "rgba(15,23,42,0.07)";
  var chartType = chartData.type === "line" ? "line" : "bar";

  new Chart(canvas.getContext("2d"), {
    type: chartType,
    data: {
      labels: chartData.labels,
      datasets: new Array({
        label: chartData.seriesLabel,
        data: chartData.values,
        borderColor: "#ff6363",
        backgroundColor: chartType === "line"
          ? (chartData.fillArea ? "rgba(255, 99, 99, 0.24)" : "rgba(255, 99, 99, 0.14)")
          : "rgba(255, 99, 99, 0.72)",
        borderWidth: 2,
        pointRadius: chartType === "line" ? 2 : 0,
        pointHoverRadius: 4,
        tension: 0.25,
        fill: chartType === "line" ? Boolean(chartData.fillArea) : false,
        borderRadius: chartType === "bar" ? 5 : 0
      })
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: tickColor, font: { size: 11 } } }
      },
      scales: {
        x: { ticks: { color: tickColor, font: { size: 10 }, maxTicksLimit: 11 }, grid: { color: gridColor } },
        y: { ticks: { color: tickColor, font: { size: 10 } }, grid: { color: gridColor } }
      }
    }
  });
}

function generateLocalCodeSnippet(promptText) {
  var low = (promptText || "").toLowerCase();
  if (/python|def |fibonacci|sort|algorithm/.test(low)) {
    return {
      lang: "python",
      code: 'def fibonacci(n: int) -> list[int]:\n    seq = [0, 1]\n    while len(seq) < n:\n        seq.append(seq[-1] + seq[-2])\n    return seq[:n]\n\nprint("First 10 Fibonacci numbers:", fibonacci(10))'
    };
  }
  if (/html|css|button|counter|card|form|page|web/.test(low)) {
    return {
      lang: "html",
      code: '<!DOCTYPE html>\n<html>\n<body style="font-family:-apple-system,sans-serif;display:flex;gap:10px;align-items:center;padding:18px;background:#16171b;color:#f4f5f7;">\n  <button id="btn" style="padding:8px 16px;border-radius:8px;border:none;background:#ff6363;color:#fff;font-weight:600;cursor:pointer;">Clicks: 0</button>\n  <script>\n    let count = 0;\n    document.getElementById("btn").onclick = function() {\n      count++;\n      this.textContent = "Clicks: " + count;\n    };\n  <\/script>\n</body>\n</html>'
    };
  }
  return {
    lang: "javascript",
    code: 'function summarizeNumbers(nums) {\n  const total = nums.reduce((a, b) => a + b, 0);\n  return { count: nums.length, total, average: +(total / nums.length).toFixed(2) };\n}\nconsole.log(summarizeNumbers([14, 28, 35, 42, 56]));'
  };
}

function attachCodeSandbox(container, codeObj) {
  var shell = document.createElement("div");
  shell.className = "code-shell";
  var isHtml = codeObj.lang === "html";
  var isJs = codeObj.lang === "javascript" || codeObj.lang === "js";
  var runBtnHtml = (isHtml || isJs) ? '<button type="button" class="mini-pill run-code-btn">Run Code</button>' : "";

  shell.innerHTML =
    '<div class="code-header">' +
      '<span>' + escapeHtml((codeObj.lang || "code").toUpperCase()) + '</span>' +
      '<div style="display:flex;gap:6px;">' +
        runBtnHtml +
        '<button type="button" class="mini-pill copy-code-btn">Copy</button>' +
      '</div>' +
    '</div>' +
    '<pre class="ai-code-box"><code>' + escapeHtml(codeObj.code) + '</code></pre>' +
    '<iframe class="sandbox-frame" sandbox="allow-scripts"></iframe>' +
    '<div class="js-console-out"></div>';

  container.appendChild(shell);

  var copyBtn = shell.querySelector(".copy-code-btn");
  if (copyBtn) {
    copyBtn.onclick = function() {
      navigator.clipboard.writeText(codeObj.code);
      copyBtn.textContent = "Copied";
      setTimeout(function() { copyBtn.textContent = "Copy"; }, 1400);
    };
  }

  var runBtn = shell.querySelector(".run-code-btn");
  if (runBtn) {
    runBtn.onclick = function() {
      if (isHtml) {
        var frame = shell.querySelector(".sandbox-frame");
        frame.classList.add("open");
        frame.srcdoc = codeObj.code;
      } else if (isJs) {
        var outBox = shell.querySelector(".js-console-out");
        outBox.classList.add("open");
        var logs = new Array();
        var fakeConsole = {
          log: function() {
            logs.push(Array.prototype.slice.call(arguments).map(function(x) {
              return typeof x === "object" ? JSON.stringify(x) : String(x);
            }).join(" "));
          }
        };
        try {
          Function("console", codeObj.code)(fakeConsole);
          outBox.textContent = logs.length ? "Output: " + logs.join(" | ") : "Executed successfully.";
        } catch (err) {
          outBox.textContent = "Error: " + err.message;
        }
      }
    };
  }
}

function formatRichText(text) {
  return escapeHtml(text).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

function renderEntryCard(entry, isLastEntry) {
  var block = document.createElement("article");
  block.className = "turn-block";

  if (entry.query) {
    var qBadge = document.createElement("div");
    qBadge.className = "turn-query-badge";
    qBadge.textContent = entry.query;
    block.appendChild(qBadge);
  }

  if (entry.title) {
    var h = document.createElement("h2");
    h.className = "turn-heading";
    h.textContent = entry.title;
    block.appendChild(h);
  }

  if (Array.isArray(entry.reasoningSteps) && entry.reasoningSteps.length) {
    var det = document.createElement("details");
    det.className = "reasoning-accordion";
    var sum = document.createElement("summary");
    sum.textContent = "Thinking / Sub-tasks (" + entry.reasoningSteps.length + " steps)";
    det.appendChild(sum);
    var ol = document.createElement("ol");
    ol.className = "reasoning-steps";
    entry.reasoningSteps.forEach(function(st) {
      var li = document.createElement("li");
      li.textContent = st;
      ol.appendChild(li);
    });
    det.appendChild(ol);
    block.appendChild(det);
  }

  if (entry.lead) {
    var p = document.createElement("p");
    p.className = "turn-prose";
    p.innerHTML = formatRichText(entry.lead);
    block.appendChild(p);
  }

  if (entry.verdict) {
    var v = document.createElement("div");
    v.className = "turn-verdict";
    v.innerHTML = formatRichText(entry.verdict);
    block.appendChild(v);
  }

  if (entry.comparison) {
    var wrap = document.createElement("div");
    wrap.className = "compare-table-wrap";
    var rowsHtml = entry.comparison.rows.map(function(r) {
      return "<tr><td><strong>" + escapeHtml(r.label) + "</strong></td><td>" + escapeHtml(r.valA) + "</td><td>" + escapeHtml(r.valB) + "</td></tr>";
    }).join("");
    wrap.innerHTML = '<table class="compare-table"><thead><tr><th>Attribute</th><th>' + escapeHtml(entry.comparison.nameA) + '</th><th>' + escapeHtml(entry.comparison.nameB) + '</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>';
    block.appendChild(wrap);
  }

  if (Array.isArray(entry.bullets) && entry.bullets.length) {
    var ul = document.createElement("ul");
    ul.className = "turn-list";
    entry.bullets.forEach(function(b) {
      var li = document.createElement("li");
      li.innerHTML = formatRichText(b);
      ul.appendChild(li);
    });
    block.appendChild(ul);
  }

  if (entry.chartData) renderChartInsideContainer(block, entry.chartData);
  if (entry.codeBlock) attachCodeSandbox(block, entry.codeBlock);

  if (isLastEntry && aiState.betaChips !== false && Array.isArray(entry.followUps) && entry.followUps.length) {
    var chipsRow = document.createElement("div");
    chipsRow.className = "followup-chips";
    entry.followUps.forEach(function(ch) {
      var cBtn = document.createElement("button");
      cBtn.type = "button";
      cBtn.className = "mini-pill";
      cBtn.textContent = ch.label;
      cBtn.onclick = function() { executePrompt(ch.prompt); };
      chipsRow.appendChild(cBtn);
    });
    block.appendChild(chipsRow);
  }

  if (Array.isArray(entry.sources) && entry.sources.length) {
    var srcRow = document.createElement("div");
    srcRow.className = "turn-sources";
    entry.sources.forEach(function(s) {
      var a = document.createElement("a");
      a.className = "source-pill";
      a.href = s.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = s.title;
      srcRow.appendChild(a);
    });
    block.appendChild(srcRow);
  }

  var actRow = document.createElement("div");
  actRow.className = "turn-actions";

  var speakBtn = document.createElement("button");
  speakBtn.type = "button";
  speakBtn.className = "mini-pill";
  speakBtn.textContent = "Read Aloud";
  speakBtn.onclick = function() {
    if (!("speechSynthesis" in window)) return;
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      speakBtn.textContent = "Read Aloud";
      return;
    }
    var fullSpoken = new Array(entry.title, entry.lead, entry.verdict).concat(entry.bullets || new Array()).filter(Boolean).join(". ").replace(/\*\*/g, "");
    var utter = new SpeechSynthesisUtterance(fullSpoken);
    utter.onend = function() { speakBtn.textContent = "Read Aloud"; };
    speakBtn.textContent = "Stop";
    window.speechSynthesis.speak(utter);
  };
  actRow.appendChild(speakBtn);

  var copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "mini-pill";
  copyBtn.textContent = "Copy";
  copyBtn.onclick = function() {
    var txt = new Array(entry.title, entry.lead, entry.verdict).concat(entry.bullets || new Array()).filter(Boolean).join("\n");
    navigator.clipboard.writeText(txt);
    copyBtn.textContent = "Copied";
    setTimeout(function() { copyBtn.textContent = "Copy"; }, 1400);
  };
  actRow.appendChild(copyBtn);

  var regenBtn = document.createElement("button");
  regenBtn.type = "button";
  regenBtn.className = "mini-pill";
  regenBtn.textContent = "Regenerate";
  regenBtn.onclick = function() {
    var thr = getActiveThread();
    var idx = thr.entries.indexOf(entry);
    if (idx !== -1) thr.entries.splice(idx, 1);
    executePrompt(entry.query);
  };
  actRow.appendChild(regenBtn);

  var pinBtn = document.createElement("button");
  pinBtn.type = "button";
  pinBtn.className = "mini-pill";
  pinBtn.textContent = "Pin";
  pinBtn.onclick = function() {
    if (!Array.isArray(aiState.pinned)) aiState.pinned = new Array();
    aiState.pinned.unshift({ title: entry.title || entry.query, query: entry.query });
    saveAiState();
    renderSidebar();
    pinBtn.textContent = "Pinned";
  };
  actRow.appendChild(pinBtn);

  block.appendChild(actRow);
  return block;
}

function renderFeed() {
  var activeThread = getActiveThread();
  var col = document.getElementById("messagesColumn");
  if (!col) return;
  col.innerHTML = "";
  var list = activeThread.entries || new Array();
  list.forEach(function(item, idx) {
    col.appendChild(renderEntryCard(item, idx === list.length - 1));
  });
  var scrollEl = document.getElementById("feedScroll");
  if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
}
/* =========================================================
   5. BRAIN-EVOLVED QUERY EXECUTION PIPELINE & CODENAME RELEASES
   ========================================================= */
async function callOpenAiCompatibleApi(apiKey, promptText, contextText) {
  var sysMsg = "You are 180 AI (Project Helix), an analytical assistant built by 180 Digital, Co. Give clear, structured, accurate answers.";
  if (aiState.toneInstruction) sysMsg += " User instruction: " + aiState.toneInstruction;
  if (contextText) sysMsg += "\n\nContext:\n" + contextText.slice(0, 3000);

  var res = await fetch(u(["api", "openai", "com"], ["v1", "chat", "completions"]), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + apiKey
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: new Array(
        { role: "system", content: sysMsg },
        { role: "user", content: promptText }
      ),
      temperature: 0.4
    })
  });
  if (!res.ok) throw new Error("API HTTP " + res.status);
  var data = await res.json();
  return data.choices.at(0).message.content.trim();
}

function synthesizeCleanComparisonVerdict(profA, profB) {
  var catA = profA.description ? (" (" + profA.description.toLowerCase() + ")") : "";
  var catB = profB.description ? (" (" + profB.description.toLowerCase() + ")") : "";
  return "**Takeaway:** **" + profA.title + "**" + catA + " and **" + profB.title + "**" + catB + " serve different priorities—choose **" + profA.title + "** for its core strengths outlined below, or **" + profB.title + "** if its ecosystem and design better match your workflow.";
}

async function executePrompt(rawPrompt) {
  var prompt = (rawPrompt || "").trim();
  var att = aiState.pendingAttachment;
  if (!prompt && !att) return;
  if (!prompt && att) prompt = "Analyze attached file: " + att.name;

  var thread = getActiveThread();
  if (!thread.entries.length) {
    thread.title = prompt.slice(0, 42);
  }

  var resolvedQuery = resolveCoreferences(prompt, thread);
  var qLow = resolvedQuery.toLowerCase();

  var loadingEntry = {
    query: prompt,
    title: "Thinking...",
    lead: "Synthesizing via " + CURRENT_CODENAME + "...",
    bullets: new Array()
  };
  thread.entries.push(loadingEntry);
  renderSidebar();
  renderFeed();

  var finalEntry = {
    query: prompt,
    title: resolvedQuery,
    lead: "",
    verdict: "",
    bullets: new Array(),
    sources: new Array(),
    reasoningSteps: new Array(),
    followUps: new Array(),
    chartData: null,
    codeBlock: null,
    comparison: null
  };

  try {
    // 1. Attached File Analysis
    if (att) {
      aiState.pendingAttachment = null;
      renderAttachmentBar();
      finalEntry.title = "File Analysis: " + att.name;
      if (att.name.toLowerCase().endsWith(".csv") && att.text) {
        var csvChart = parseCsvDataForChart(att.text);
        if (csvChart) {
          finalEntry.chartData = csvChart;
          finalEntry.lead = "Parsed **" + csvChart.values.length + " rows** from **" + att.name + "** and generated an interactive chart.";
        }
      }
      if (!finalEntry.lead) {
        var lines = (att.text || "").split(/\r?\n/);
        finalEntry.lead = "Loaded **" + att.name + "** (" + lines.length + " lines, " + (att.text || "").length + " characters).";
        finalEntry.codeBlock = {
          lang: att.name.split(".").pop() || "text",
          code: (att.text || "").slice(0, 1800)
        };
      }
      thread.lastContextText = (att.text || "").slice(0, 3000);
      thread.lastTopic = att.name;
    }
    // 2. Follow-Up Verdict Synthesis ("Which one is better overall and why?")
    else if (/\b(?:which\s+(?:one|is)\s+better|who\s+wins|summarize\s+winner)\b/i.test(qLow) && thread.lastComparisonVerdict) {
      finalEntry.title = "Recommendation: " + (thread.lastTopic || "Comparison Summary");
      finalEntry.lead = thread.lastComparisonVerdict.replace(/^\*\*Verdict —\s*/i, "**").replace(/^\*\*Takeaway:\*\*\s*/i, "");
      finalEntry.followUps = buildSmartFollowUpChips(resolvedQuery, thread.lastTopic, new Array(), false);
    }
    // 3. Instant Symbolic Math, Calculus & Project Helix 2D Function Plotter
    else {
      var mathResult = solveQuickMathOrUnits(resolvedQuery);
      if (mathResult) {
        finalEntry.title = mathResult.title;
        finalEntry.lead = mathResult.lead;
        finalEntry.bullets = mathResult.bullets || new Array();
        finalEntry.chartData = mathResult.chartData || null;
        finalEntry.reasoningSteps = aiState.betaMultiStep !== false ? (mathResult.reasoningSteps || new Array()) : new Array();
        finalEntry.followUps = buildSmartFollowUpChips(resolvedQuery, mathResult.title, new Array(), false);
      }
      // 4. Code Generation Request
      else if (/\b(?:write|generate|create|build|code)\b.*\b(?:code|script|function|html|css|js|javascript|python|button|counter|app)\b/i.test(qLow)) {
        var codeObj = generateLocalCodeSnippet(resolvedQuery);
        finalEntry.title = "Code Sandbox: " + extractCoreSubject(resolvedQuery);
        finalEntry.lead = "Generated a runnable **" + codeObj.lang.toUpperCase() + "** snippet. Click **Run Code** to preview live:";
        finalEntry.codeBlock = codeObj;
        finalEntry.followUps = buildSmartFollowUpChips(resolvedQuery, finalEntry.title, new Array(), false);
      }
      // 5. Domain-Aware Side-by-Side Comparison ("Flareon vs Ninetales", "Compare X vs Y")
      else if (/\b(?:vs\.?|versus)\b/i.test(resolvedQuery)) {
        var cleanedCmp = resolvedQuery.replace(/^compare\s+/i, "").replace(/[?.]+$/g, "");
        var sides = cleanedCmp.split(/\s+(?:vs\.?|versus)\s+/i);
        var sideA = (sides.at(0) || "Option A").trim();
        var sideB = (sides.at(1) || "Option B").trim();

        // Check Pokémon domain first for live base stats & objective battle verdict
        var pokePair = await Promise.all(new Array(fetchPokemonStructuredData(sideA), fetchPokemonStructuredData(sideB)));
        var pA = pokePair.at(0), pB = pokePair.at(1);

        if (pA && pB) {
          var pokeCmp = buildPokemonComparisonResult(pA, pB);
          if (aiState.betaMultiStep !== false) {
            finalEntry.reasoningSteps = new Array(
              "Detected Pokémon domain for " + pA.name + " and " + pB.name,
              "Retrieved live Base Stats, Typing, and Abilities from PokéAPI",
              "Weighted Base Stat Totals, Speed tiers, and competitive abilities to determine winner"
            );
          }
          finalEntry.title = pokeCmp.title;
          finalEntry.verdict = pokeCmp.verdict;
          finalEntry.comparison = pokeCmp.comparison;
          finalEntry.sources = pokeCmp.sources;
          finalEntry.followUps = buildSmartFollowUpChips(resolvedQuery, pA.name + " vs " + pB.name, new Array(), true);
          thread.lastTopic = pA.name + " vs " + pB.name;
          thread.lastComparisonVerdict = pokeCmp.verdict;
        } else {
          if (aiState.betaMultiStep !== false) {
            finalEntry.reasoningSteps = new Array(
              "Decomposed comparison into two entities: " + sideA + " and " + sideB,
              "Fetched structured profiles in parallel",
              "Synthesized attribute comparison matrix and clean takeaway"
            );
          }

          var both = await Promise.all(new Array(fetchRichTopicProfile(sideA), fetchRichTopicProfile(sideB)));
          var profA = both.at(0), profB = both.at(1);

          finalEntry.title = profA.title + " vs. " + profB.title;
          var sumA = profA.sentences.at(0) || ("Profile for " + profA.title);
          var sumB = profB.sentences.at(0) || ("Profile for " + profB.title);
          var detailA = profA.sentences.at(1) || profA.description || "Established capabilities in its category";
          var detailB = profB.sentences.at(1) || profB.description || "Strong alternative in its category";

          finalEntry.verdict = synthesizeCleanComparisonVerdict(profA, profB);
          finalEntry.comparison = {
            nameA: profA.title,
            nameB: profB.title,
            rows: new Array(
              { label: "Overview", valA: sumA, valB: sumB },
              { label: "Category", valA: profA.description || "General", valB: profB.description || "General" },
              { label: "Key Details", valA: detailA, valB: detailB },
              { label: "Context", valA: profA.sentences.at(2) || sumA, valB: profB.sentences.at(2) || sumB }
            )
          };
          finalEntry.sources = profA.sources.slice(0, 2).concat(profB.sources.slice(0, 2));
          finalEntry.followUps = buildSmartFollowUpChips(resolvedQuery, finalEntry.title, new Array(), false);
          thread.lastTopic = profA.title + " vs " + profB.title;
          thread.lastComparisonVerdict = finalEntry.verdict;
        }
      }
      // 6. Optional BYOK OpenAI-Compatible API
      else if (aiState.byokKey && aiState.byokKey.trim()) {
        var apiReply = await callOpenAiCompatibleApi(aiState.byokKey.trim(), resolvedQuery, thread.lastContextText);
        var apiLines = apiReply.split(/\n+/).filter(Boolean);
        finalEntry.title = extractCoreSubject(resolvedQuery);
        finalEntry.lead = apiLines.at(0) || apiReply;
        finalEntry.bullets = apiLines.slice(1, 6);
        finalEntry.followUps = buildSmartFollowUpChips(resolvedQuery, finalEntry.title, new Array(), false);
      }
      // 7. Optional In-Browser WebGPU Local Neural Model
      else if (aiState.webGpuOn) {
        var gpuReply = await tryWebGpuLocalCompletion(resolvedQuery);
        if (gpuReply) {
          finalEntry.title = extractCoreSubject(resolvedQuery);
          finalEntry.lead = gpuReply;
          finalEntry.followUps = buildSmartFollowUpChips(resolvedQuery, finalEntry.title, new Array(), false);
        }
      }

      // 8. Grounded Domain-Aware Knowledge Synthesis (Default & Fallback)
      if (!finalEntry.lead && !finalEntry.comparison && !finalEntry.codeBlock) {
        if (aiState.webSearchOn === false) {
          finalEntry.title = extractCoreSubject(resolvedQuery);
          finalEntry.lead = "180 Search grounding is currently toggled off in the bottom bar. Enable **Search** or enter a math/plot expression.";
        } else {
          if (aiState.betaMultiStep !== false) {
            finalEntry.reasoningSteps = new Array(
              "Extracted core subject: " + extractCoreSubject(resolvedQuery),
              "Queried domain & 180 Search knowledge index",
              "Deduplicated sentences and synthesized key takeaways"
            );
          }

          var topicProfile = await fetchRichTopicProfile(resolvedQuery);
          finalEntry.title = topicProfile.title;
          finalEntry.sources = topicProfile.sources;

          if (topicProfile.sentences.length) {
            finalEntry.lead = topicProfile.sentences.at(0);
            finalEntry.bullets = getDistinctBulletPoints(topicProfile.sentences, 1, 4);
            if (topicProfile.description && !topicProfile.pokemon) {
              finalEntry.bullets.unshift("**Category:** " + topicProfile.description);
            }
            thread.lastTopic = topicProfile.title;
            thread.lastContextText = topicProfile.fullText;
            thread.lastSections = topicProfile.sections;
            finalEntry.followUps = buildSmartFollowUpChips(resolvedQuery, topicProfile.title, topicProfile.sections, Boolean(topicProfile.pokemon));
          } else {
            finalEntry.lead = "No direct encyclopedia article matched **" + resolvedQuery + "**. Try rephrasing or plotting a function like `plot x^2 - 4`.";
          }
        }
      }
    }
  } catch (err) {
    finalEntry.title = "Execution Notice";
    finalEntry.lead = "Could not complete request: " + (err && err.message ? err.message : "Network error");
  }

  var loadIdx = thread.entries.indexOf(loadingEntry);
  if (loadIdx !== -1) thread.entries[loadIdx] = finalEntry;
  else thread.entries.push(finalEntry);

  saveAiState();
  renderSidebar();
  renderFeed();
}

var CODENAME_RELEASES = new Array(
  {
    name: "Project Helix",
    status: "Current · Dec 30, 2026",
    notes: "Raycast frosted glass shell, browser-style retractable sidebar (⌘\\), domain-aware PokéAPI + comparison verdict engine, / slash menu, and 2D Chart.js curve plotter."
  },
  {
    name: "Project Atlas",
    status: "Shipped",
    notes: "WebGPU local neural toggle, engine status indicator, CSV auto-charting, JSON import/export, and Read Aloud synthesis."
  },
  {
    name: "Project Vector",
    status: "Shipped",
    notes: "Exact factorial engine (up to 1000!), symbolic derivatives, definite integrals, discrete math, and live location clock."
  },
  {
    name: "Project Core",
    status: "Shipped",
    notes: "Zero-tracking localStorage thread engine, 180 Search grounding, and inline HTML/JS sandbox."
  },
  {
    name: "Project Prism · Forge · Aegis · Pulse",
    status: "Upcoming · Jan–Feb 2027",
    notes: "Multi-file drag-and-drop, editable code sandbox, encrypted .180 vaults, and real-time multi-model streaming."
  },
  {
    name: "Project Horizon (Birthday Flagship)",
    status: "Target · March 1, 2027",
    notes: "Split-pane 180 Canvas live artifact workbench and cross-thread IndexedDB memory vault."
  }
);

function renderReleasesModal() {
  var listEl = document.getElementById("releasesList");
  if (!listEl) return;
  listEl.innerHTML = CODENAME_RELEASES.map(function(rel) {
    return '<div style="padding:10px 12px;border-radius:9px;background:var(--glass-surface);border:1px solid var(--border-hairline);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">' +
        '<strong style="font-size:13px;color:var(--text-primary);">' + escapeHtml(rel.name) + '</strong>' +
        '<span style="font-size:11px;color:var(--raycast-coral);font-weight:600;">' + escapeHtml(rel.status) + '</span>' +
      '</div>' +
      '<div style="font-size:12px;line-height:1.45;color:var(--text-secondary);">' + escapeHtml(rel.notes) + '</div>' +
    '</div>';
  }).join("");
}

/* =========================================================
   6. SLASH COMMAND MENU, QUICK JUMP & EVENT LISTENERS
   ========================================================= */
var promptInputEl = document.getElementById("promptInput");
var slashMenuEl = document.getElementById("slashMenu");

function updateSlashMenuVisibility() {
  if (!promptInputEl || !slashMenuEl) return;
  var val = promptInputEl.value;
  if (val.startsWith("/") && val.indexOf(" ") === -1 && val.length <= 14) {
    var filter = val.slice(1).toLowerCase();
    var anyMatch = false;
    slashMenuEl.querySelectorAll(".slash-row").forEach(function(row) {
      var cmd = row.querySelector("strong").textContent.toLowerCase();
      var show = cmd.indexOf(filter) !== -1;
      row.hidden = !show;
      if (show) anyMatch = true;
    });
    slashMenuEl.hidden = !anyMatch;
  } else {
    slashMenuEl.hidden = true;
  }
}

if (promptInputEl) {
  promptInputEl.addEventListener("input", function() {
    this.style.height = "auto";
    this.style.height = Math.min(this.scrollHeight, 84) + "px";
    updateSlashMenuVisibility();
  });

  promptInputEl.addEventListener("keydown", function(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (slashMenuEl && !slashMenuEl.hidden) {
        var firstVisible = slashMenuEl.querySelector(".slash-row:not([hidden])");
        if (firstVisible) {
          promptInputEl.value = firstVisible.getAttribute("data-insert");
          slashMenuEl.hidden = true;
          promptInputEl.focus();
          return;
        }
      }
      document.getElementById("composerForm").requestSubmit();
    }
  });
}

if (slashMenuEl) {
  slashMenuEl.querySelectorAll(".slash-row").forEach(function(row) {
    row.onclick = function() {
      var ins = row.getAttribute("data-insert");
      if (promptInputEl) {
        promptInputEl.value = ins;
        slashMenuEl.hidden = true;
        promptInputEl.focus();
        if (!ins.endsWith(" ")) {
          document.getElementById("composerForm").requestSubmit();
        }
      }
    };
  });
}

var composerFormEl = document.getElementById("composerForm");
if (composerFormEl) {
  composerFormEl.onsubmit = function(e) {
    e.preventDefault();
    if (!promptInputEl) return;
    var val = promptInputEl.value;
    promptInputEl.value = "";
    promptInputEl.style.height = "auto";
    if (slashMenuEl) slashMenuEl.hidden = true;
    executePrompt(val);
  };
}

document.querySelectorAll(".workflow-row[data-q]").forEach(function(btn) {
  btn.onclick = function() { executePrompt(btn.getAttribute("data-q")); };
});

var mobileMenuBtn = document.getElementById("mobileMenuBtn");
if (mobileMenuBtn) mobileMenuBtn.onclick = toggleSidebar;

var sidebarBackdrop = document.getElementById("sidebarBackdrop");
if (sidebarBackdrop) sidebarBackdrop.onclick = closeMobileRail;

var newThreadBtn = document.getElementById("newThreadBtn");
if (newThreadBtn) newThreadBtn.onclick = function() { createNewThread(); closeMobileRail(); };

var brandHomeLink = document.getElementById("brandHomeLink");
if (brandHomeLink) {
  brandHomeLink.onclick = function(e) {
    e.preventDefault();
    createNewThread();
  };
}

var clearAllThreadsBtn = document.getElementById("clearAllThreadsBtn");
if (clearAllThreadsBtn) {
  clearAllThreadsBtn.onclick = function() {
    aiState.threads = new Array();
    createNewThread();
  };
}

/* File Attach & CSV Upload */
var hiddenFileInp = document.getElementById("hiddenFileInput");
var attachBtn = document.getElementById("attachBtn");
var workflowAttachBtn = document.getElementById("workflowAttachTrigger");
if (attachBtn && hiddenFileInp) attachBtn.onclick = function() { hiddenFileInp.click(); };
if (workflowAttachBtn && hiddenFileInp) workflowAttachBtn.onclick = function() { hiddenFileInp.click(); };

if (hiddenFileInp) {
  hiddenFileInp.onchange = function(e) {
    var file = e.target.files && e.target.files.at(0);
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(ev) {
      aiState.pendingAttachment = { name: file.name, text: String(ev.target.result || "") };
      renderAttachmentBar();
      if (promptInputEl) promptInputEl.focus();
    };
    reader.readAsText(file);
    hiddenFileInp.value = "";
  };
}

/* Voice Dictation */
var voiceBtn = document.getElementById("voiceBtn");
var voiceLbl = document.getElementById("voiceBtnLabel");
var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
if (voiceBtn) {
  voiceBtn.onclick = function() {
    if (!SpeechRec) return;
    var rec = new SpeechRec();
    rec.lang = "en-US";
    if (voiceLbl) voiceLbl.textContent = "Listening...";
    rec.onresult = function(ev) {
      var transcript = ev.results.at(0).at(0).transcript;
      if (promptInputEl) promptInputEl.value = transcript;
      if (voiceLbl) voiceLbl.textContent = "Voice";
      executePrompt(transcript);
    };
    rec.onerror = function() { if (voiceLbl) voiceLbl.textContent = "Voice"; };
    rec.onend = function() { if (voiceLbl) voiceLbl.textContent = "Voice"; };
    rec.start();
  };
}

/* Footer Toggles */
var webSearchCheck = document.getElementById("webSearchCheck");
if (webSearchCheck) {
  webSearchCheck.onchange = function() {
    aiState.webSearchOn = this.checked;
    saveAiState();
  };
}

var webGpuCheck = document.getElementById("webGpuCheck");
if (webGpuCheck) {
  webGpuCheck.onchange = function() {
    aiState.webGpuOn = this.checked;
    updateEngineStatusPill();
  };
}

/* JSON Import / Export & Markdown Export */
var exportThreadBtn = document.getElementById("exportThreadBtn");
if (exportThreadBtn) {
  exportThreadBtn.onclick = function() {
    var thr = getActiveThread();
    var md = "# " + thr.title + " (" + CURRENT_CODENAME + ")\n\n" + thr.entries.map(function(en) {
      return "### " + en.query + "\n**" + en.title + "**\n\n" + (en.lead || en.verdict || "") + "\n" + (en.bullets || new Array()).map(function(b) { return "- " + b; }).join("\n");
    }).join("\n\n---\n\n");
    var blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "180-ai-" + thr.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".md";
    a.click();
  };
}

var exportJsonBtn = document.getElementById("exportJsonBtn");
if (exportJsonBtn) {
  exportJsonBtn.onclick = function() {
    var blob = new Blob([JSON.stringify({
      codename: CURRENT_CODENAME,
      exportedAt: new Date().toISOString(),
      threads: aiState.threads,
      pinned: aiState.pinned,
      customShortcuts: aiState.customShortcuts
    }, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "180-ai-helix-backup.json";
    a.click();
  };
}

var importJsonBtn = document.getElementById("importJsonBtn");
var importJsonInput = document.getElementById("importJsonInput");
if (importJsonBtn && importJsonInput) importJsonBtn.onclick = function() { importJsonInput.click(); };
if (importJsonInput) {
  importJsonInput.onchange = function(e) {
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
        renderSidebar();
        renderFeed();
        renderCustomShortcuts();
      } catch (err) {}
    };
    reader.readAsText(file);
    importJsonInput.value = "";
  };
}

/* Modals Wiring */
function bindModal(openId, modalId, closeId, onOpen) {
  var openBtn = document.getElementById(openId);
  var modal = document.getElementById(modalId);
  var closeBtn = document.getElementById(closeId);
  if (openBtn && modal) {
    openBtn.onclick = function() {
      if (onOpen) onOpen();
      modal.classList.add("open");
    };
  }
  if (closeBtn && modal) closeBtn.onclick = function() { modal.classList.remove("open"); };
  if (modal) {
    modal.onclick = function(e) { if (e.target === modal) modal.classList.remove("open"); };
  }
}

bindModal("settingsBtn", "settingsModal", "closeSettingsBtn");
bindModal("addShortcutBtn", "shortcutModal", "closeShortcutBtn");
bindModal("releasesBtn", "releasesModal", "closeReleasesBtn", renderReleasesModal);
bindModal("profileBtn", "profileModal", "closeProfileBtn", openProfileModal);

/* Quick Jump Modal (⌘K) */
var jumpModal = document.getElementById("jumpModal");
var jumpInput = document.getElementById("jumpInput");
var jumpResults = document.getElementById("jumpResults");

function renderJumpResults(filterText) {
  if (!jumpResults) return;
  var f = (filterText || "").toLowerCase();
  jumpResults.innerHTML = "";
  aiState.threads.forEach(function(thr) {
    if (f && thr.title.toLowerCase().indexOf(f) === -1) return;
    var item = document.createElement("div");
    item.className = "rail-item";
    item.innerHTML = '<span class="rail-item-title">' + escapeHtml(thr.title) + '</span><kbd>Thread</kbd>';
    item.onclick = function() {
      aiState.activeThreadId = thr.id;
      saveAiState();
      renderSidebar();
      renderFeed();
      jumpModal.classList.remove("open");
    };
    jumpResults.appendChild(item);
  });
}

bindModal("quickJumpBtn", "jumpModal", "closeJumpBtn", function() {
  if (jumpInput) { jumpInput.value = ""; setTimeout(function() { jumpInput.focus(); }, 40); }
  renderJumpResults("");
});
if (jumpInput) jumpInput.oninput = function() { renderJumpResults(this.value); };

/* Settings Controls */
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

var toneInp = document.getElementById("toneInput");
if (toneInp) toneInp.oninput = function() { aiState.toneInstruction = this.value; saveAiState(); };

var byokInp = document.getElementById("byokInput");
if (byokInp) byokInp.oninput = function() { aiState.byokKey = this.value; saveAiState(); };

var clearKeyBtn = document.getElementById("clearKeyBtn");
if (clearKeyBtn) {
  clearKeyBtn.onclick = function() {
    aiState.byokKey = "";
    if (byokInp) byokInp.value = "";
    saveAiState();
  };
}

var betaMultiCheck = document.getElementById("betaMultiStepCheck");
if (betaMultiCheck) betaMultiCheck.onchange = function() { aiState.betaMultiStep = this.checked; saveAiState(); };

var betaChipsCheck = document.getElementById("betaChipsCheck");
if (betaChipsCheck) betaChipsCheck.onchange = function() { aiState.betaChips = this.checked; saveAiState(); renderFeed(); };

/* Shortcut Form */
var shortcutForm = document.getElementById("shortcutForm");
if (shortcutForm) {
  shortcutForm.onsubmit = function(e) {
    e.preventDefault();
    var badge = document.getElementById("shortcutBadgeInput").value.trim() || "★";
    var name = document.getElementById("shortcutNameInput").value.trim();
    var prompt = document.getElementById("shortcutPromptInput").value.trim();
    if (!name || !prompt) return;
    aiState.customShortcuts.push({ badge: badge, name: name, prompt: prompt });
    saveAiState();
    renderCustomShortcuts();
    shortcutForm.reset();
    document.getElementById("shortcutModal").classList.remove("open");
  };
}

/* Profile Form */
var profileForm = document.getElementById("profileForm");
if (profileForm) {
  profileForm.onsubmit = function(e) {
    e.preventDefault();
    var name = document.getElementById("profileNameInput").value.trim();
    if (!name) return;
    aiState.user = { name: name };
    saveAiState();
    syncProfileUI();
    document.getElementById("profileModal").classList.remove("open");
  };
}

var resetStorageBtn = document.getElementById("resetStorageBtn");
if (resetStorageBtn) {
  resetStorageBtn.onclick = function() {
    aiState.user = null;
    saveAiState();
    syncProfileUI();
    document.getElementById("profileModal").classList.remove("open");
  };
}

/* Global Keyboard Shortcuts (⌘K Quick Jump, ⌘\ Retract Sidebar, Esc Close Modals) */
document.addEventListener("keydown", function(e) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (jumpModal) {
      jumpModal.classList.toggle("open");
      if (jumpModal.classList.contains("open") && jumpInput) {
        jumpInput.value = "";
        renderJumpResults("");
        jumpInput.focus();
      }
    }
  } else if ((e.metaKey || e.ctrlKey) && e.key === "\\") {
    e.preventDefault();
    toggleSidebar();
  } else if (e.key === "Escape") {
    document.querySelectorAll(".modal-backdrop.open").forEach(function(m) { m.classList.remove("open"); });
    if (slashMenuEl) slashMenuEl.hidden = true;
    closeMobileRail();
  }
});

window.addEventListener("resize", applySidebarState);

/* Auto-Generate PNG Bookmark Favicon */
function ensurePngBookmarkFavicon() {
  try {
    var c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ff6363";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(0, 0, 64, 64, 16);
    else ctx.rect(0, 0, 64, 64);
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(32, 42, 19, Math.PI, 0, false);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(32, 42, 5, 0, Math.PI * 2);
    ctx.fill();

    var pngUrl = c.toDataURL("image/png");
    var pngLink = document.getElementById("dynamicFaviconPng");
    var touchLink = document.getElementById("dynamicTouchIcon");
    if (pngLink) pngLink.href = pngUrl;
    if (touchLink) touchLink.href = pngUrl;
  } catch (e) {}
}
ensurePngBookmarkFavicon();

/* Boot */
applyAppearance();
renderCustomShortcuts();
renderSidebar();
renderFeed();
resolveUserLocation();
