/* =========================================================
   180 AI — RELEASE 27.1.2 (BLUE ENGINE HYBRID CORE)
   180 Digital, Co. · Triple-Checked Production Build
   ========================================================= */

var STORAGE_KEY_27 = "180_ai_release_27_1_2";
var BYOK_SESSION_27 = "180_ai_byok_27_1_2";

var appState = {
  theme: "theme-dark",
  effort: "medium",
  ultraCode: false,
  threads: new Array(),
  activeThreadId: null,
  pinned: new Array(),
  customFavs: new Array()
};

try {
  var rawSaved = localStorage.getItem(STORAGE_KEY_27);
  if (rawSaved) {
    var parsed = JSON.parse(rawSaved);
    if (parsed && typeof parsed === "object") {
      Object.assign(appState, parsed);
    }
  }
} catch (e) {}

function saveAppState() {
  try {
    localStorage.setItem(STORAGE_KEY_27, JSON.stringify(appState));
  } catch (e) {}
}

function escapeHtml(str) {
  return String(str === undefined || str === null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function u(hostParts, pathParts) {
  return "https://" + hostParts.join(".") + "/" + pathParts.join("/");
}

async function fetchJsonSafe(url, timeoutMs) {
  var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  var timer = ctrl ? setTimeout(function() { ctrl.abort(); }, timeoutMs || 4500) : null;
  try {
    var res = await fetch(url, ctrl ? { signal: ctrl.signal } : {});
    if (timer) clearTimeout(timer);
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    if (timer) clearTimeout(timer);
    return null;
  }
}

async function fetchTextSafe(url, timeoutMs) {
  var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  var timer = ctrl ? setTimeout(function() { ctrl.abort(); }, timeoutMs || 4500) : null;
  try {
    var res = await fetch(url, ctrl ? { signal: ctrl.signal } : {});
    if (timer) clearTimeout(timer);
    if (!res.ok) return null;
    return await res.text();
  } catch (e) {
    if (timer) clearTimeout(timer);
    return null;
  }
}

/* =========================================================
   1. DYNAMIC KINTSUGI GOLD 180 TAB & BOOKMARK ICON GENERATOR
   ========================================================= */
function build180Favicons() {
  try {
    var c = document.createElement("canvas");
    c.width = 180;
    c.height = 180;
    var ctx = c.getContext("2d");
    if (!ctx) return;

    var grad = ctx.createLinearGradient(0, 0, 180, 180);
    grad.addColorStop(0, "#f59e0b");
    grad.addColorStop(0.55, "#b45309");
    grad.addColorStop(1, "#78350f");
    ctx.fillStyle = grad;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(0, 0, 180, 180, 40);
    else ctx.rect(0, 0, 180, 180);
    ctx.fill();

    ctx.strokeStyle = "rgba(254, 243, 199, 0.58)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(8, 8, 164, 164, 34);
    else ctx.rect(8, 8, 164, 164);
    ctx.stroke();

    ctx.fillStyle = "#fffbeb";
    ctx.font = "800 66px 'JetBrains Mono', monospace, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("180", 90, 94);

    var dataUrl = c.toDataURL("image/png");
    var pngEl = document.getElementById("faviconPng");
    var touchEl = document.getElementById("appleTouchIcon");
    if (pngEl) pngEl.href = dataUrl;
    if (touchEl) touchEl.href = dataUrl;
  } catch (e) {}
}
build180Favicons();

/* =========================================================
   2. CLOCK, GREETING, THEME & EFFORT / ULTRACODE CONTROLS
   ========================================================= */
function updateClockAndGreeting() {
  var now = new Date();
  var clockEl = document.getElementById("clockPill");
  if (clockEl) {
    clockEl.textContent = "Bayside, NY · " + now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  var greetEl = document.getElementById("heroGreeting");
  if (greetEl) {
    var hr = now.getHours();
    var salutation = hr < 12 ? "Good morning" : (hr < 18 ? "Good afternoon" : "Good evening");
    greetEl.textContent = salutation + " · 27.1.2";
  }
}
setInterval(updateClockAndGreeting, 1000);
updateClockAndGreeting();

function applyTheme() {
  document.body.classList.remove("theme-dark", "theme-light");
  document.body.classList.add(appState.theme || "theme-dark");
}
applyTheme();

function syncEffortAndUltraCodeUI() {
  var eff = appState.effort || "medium";
  document.querySelectorAll(".effort-btn[data-effort]").forEach(function(btn) {
    btn.classList.toggle("active", btn.getAttribute("data-effort") === eff);
  });

  var ucBtn = document.getElementById("ultraCodeToggleBtn");
  if (ucBtn) {
    ucBtn.classList.toggle("active", !!appState.ultraCode);
    ucBtn.setAttribute("aria-pressed", appState.ultraCode ? "true" : "false");
  }

  var modePill = document.getElementById("activeModePill");
  if (modePill) {
    var capEff = eff.charAt(0).toUpperCase() + eff.slice(1);
    modePill.textContent = appState.ultraCode ? (capEff + " + UltraCode") : capEff;
  }
}

document.querySelectorAll(".effort-btn[data-effort]").forEach(function(btn) {
  btn.onclick = function() {
    appState.effort = btn.getAttribute("data-effort");
    saveAppState();
    syncEffortAndUltraCodeUI();
  };
});

var ultraCodeToggleBtn = document.getElementById("ultraCodeToggleBtn");
if (ultraCodeToggleBtn) {
  ultraCodeToggleBtn.onclick = function() {
    appState.ultraCode = !appState.ultraCode;
    saveAppState();
    syncEffortAndUltraCodeUI();
  };
}
syncEffortAndUltraCodeUI();

function closeMobileDrawer() {
  var sb = document.getElementById("appSidebar");
  var bd = document.getElementById("sidebarBackdrop");
  if (sb) sb.classList.remove("open");
  if (bd) bd.classList.remove("open");
}

var mobileMenuBtn = document.getElementById("mobileMenuBtn");
var sidebarBackdrop = document.getElementById("sidebarBackdrop");
if (mobileMenuBtn) {
  mobileMenuBtn.onclick = function() {
    var sb = document.getElementById("appSidebar");
    if (sb) sb.classList.add("open");
    if (sidebarBackdrop) sidebarBackdrop.classList.add("open");
  };
}
if (sidebarBackdrop) sidebarBackdrop.onclick = closeMobileDrawer;

/* =========================================================
   3. BLUE ENGINE 27.1.2: 2x2 LINEAR SYSTEMS, CAS CALCULUS & MATH
   ========================================================= */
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

function parseLinear2VarEq(eqStr) {
  var s = String(eqStr || "").replace(/\s+/g, "").toLowerCase();
  var sides = s.split("=");
  if (sides.length !== 2 || !sides[0] || !sides[1]) return null;
  var cVal = parseFloat(sides[1]);
  if (isNaN(cVal)) return null;
  var m = sides[0].match(/^([+-]?\d*(?:\.\d+)?)x([+-]\d*(?:\.\d+)?)y$/);
  if (!m) return null;
  var aS = m[1], bS = m[2];
  var a = (aS === "" || aS === "+") ? 1 : (aS === "-" ? -1 : parseFloat(aS));
  var b = (bS === "" || bS === "+") ? 1 : (bS === "-" ? -1 : parseFloat(bS));
  if (isNaN(a) || isNaN(b)) return null;
  return { a: a, b: b, c: cVal };
}

function solveLinearSystem2x2(rawInput, effort) {
  var cleaned = String(rawInput || "").replace(/^solve\s+/i, "").trim();
  if (cleaned.indexOf(",") === -1 || cleaned.indexOf("y") === -1) return null;
  var parts = cleaned.split(",");
  if (parts.length !== 2) return null;
  var eq1 = parseLinear2VarEq(parts[0]);
  var eq2 = parseLinear2VarEq(parts[1]);
  if (!eq1 || !eq2) return null;

  var D = eq1.a * eq2.b - eq1.b * eq2.a;
  var Dx = eq1.c * eq2.b - eq1.b * eq2.c;
  var Dy = eq1.a * eq2.c - eq1.c * eq2.a;

  if (D === 0) {
    var parallel = (Dx !== 0 || Dy !== 0);
    return {
      kind: "math",
      badge: "Blue Engine 27.1.2 · 2×2 Linear System",
      title: parallel ? "No Solution (Parallel Lines)" : "Infinite Solutions (Coincident Lines)",
      body: "System determinant D = (" + eq1.a + ")(" + eq2.b + ") − (" + eq1.b + ")(" + eq2.a + ") = 0.",
      steps: effort === "low" ? null : new Array("Equation 1: " + parts[0].trim(), "Equation 2: " + parts[1].trim(), "Determinant D = 0 → singular matrix")
    };
  }

  var xSol = Number((Dx / D).toFixed(6));
  var ySol = Number((Dy / D).toFixed(6));

  return {
    kind: "math",
    badge: "Blue Engine 27.1.2 · Cramer's Rule Solver",
    title: "x = " + xSol + ", y = " + ySol,
    body: "Solved simultaneous system via Cramer's Rule with system determinant D = " + D + ".",
    steps: effort === "low" ? null : new Array(
      "System: (" + parts[0].trim() + ") and (" + parts[1].trim() + ")",
      "Determinant D = (" + eq1.a + "·" + eq2.b + ") − (" + eq1.b + "·" + eq2.a + ") = " + D,
      "Determinant Dx = (" + eq1.c + "·" + eq2.b + ") − (" + eq1.b + "·" + eq2.c + ") = " + Dx + " → x = " + xSol,
      "Determinant Dy = (" + eq1.a + "·" + eq2.c + ") − (" + eq1.c + "·" + eq2.a + ") = " + Dy + " → y = " + ySol
    ),
    chips: new Array("solve x^2 - 5x + 6 = 0", "derivative of 3x^3 - 4x + 5")
  };
}

function solveSequence(rawInput, effort) {
  var m = String(rawInput || "").trim().match(/^(?:next\s+(?:number\s+)?in|sequence|pattern)\s*[:\s]+([0-9.,\s-]+)\??$/i);
  if (!m) return null;
  var nums = m[1].split(/[,\s]+/).map(Number).filter(function(v) { return !isNaN(v); });
  if (nums.length < 3) return null;
  var isDeep = effort === "high" || effort === "max";

  var diffs1 = new Array();
  for (var i = 1; i < nums.length; i++) diffs1.push(Number((nums[i] - nums[i - 1]).toFixed(6)));

  if (diffs1.every(function(d) { return d === diffs1[0]; })) {
    var nextA = Number((nums[nums.length - 1] + diffs1[0]).toFixed(6));
    var formulaA = "aₙ = " + nums[0] + " + (n − 1)·(" + diffs1[0] + ")";
    return {
      kind: "math",
      badge: "Blue Engine 27.1.2 · Arithmetic Sequence",
      title: "Next Number: " + nextA,
      body: isDeep
        ? ("Common difference d = " + diffs1[0] + ". Closed-form formula: " + formulaA + ". Next term a(" + (nums.length + 1) + ") = " + nextA + ".")
        : ("Constant difference d = " + diffs1[0] + " → " + nextA + "."),
      steps: effort === "low" ? null : new Array("Input sequence: " + nums.join(", "), "First differences Δ¹: " + diffs1.join(", "), "General term: " + formulaA),
      chips: new Array("next in 2, 6, 12, 20, 30", "factors of 360")
    };
  }

  if (nums.every(function(v) { return v !== 0; })) {
    var ratios = new Array();
    for (var r = 1; r < nums.length; r++) ratios.push(Number((nums[r] / nums[r - 1]).toFixed(6)));
    if (ratios.every(function(rt) { return rt === ratios[0]; })) {
      var nextG = Number((nums[nums.length - 1] * ratios[0]).toFixed(6));
      var formulaG = "aₙ = " + nums[0] + " · (" + ratios[0] + ")ⁿ⁻¹";
      return {
        kind: "math",
        badge: "Blue Engine 27.1.2 · Geometric Sequence",
        title: "Next Number: " + nextG,
        body: isDeep
          ? ("Geometric ratio r = " + ratios[0] + ". Closed-form formula: " + formulaG + ". Next term = " + nextG + ".")
          : ("Constant ratio r = " + ratios[0] + " → " + nextG + "."),
        steps: effort === "low" ? null : new Array("Input sequence: " + nums.join(", "), "Consecutive ratios: " + ratios.join(", "), "General term: " + formulaG),
        chips: new Array("next in 3, 6, 12, 24", "factors of 720")
      };
    }
  }

  if (diffs1.length >= 3) {
    var diffs2 = new Array();
    for (var j = 1; j < diffs1.length; j++) diffs2.push(Number((diffs1[j] - diffs1[j - 1]).toFixed(6)));
    if (diffs2.every(function(d2) { return d2 === diffs2[0]; })) {
      var nextDiff = diffs1[diffs1.length - 1] + diffs2[0];
      var nextQ = Number((nums[nums.length - 1] + nextDiff).toFixed(6));
      return {
        kind: "math",
        badge: "Blue Engine 27.1.2 · Quadratic Sequence",
        title: "Next Number: " + nextQ,
        body: "Constant second difference Δ² = " + diffs2[0] + ". Next step adds " + nextDiff + " to " + nums[nums.length - 1] + ".",
        steps: effort === "low" ? null : new Array("First differences Δ¹: " + diffs1.join(", "), "Second differences Δ²: " + diffs2.join(", "), "Next increment: " + nextDiff + " → " + nextQ),
        chips: new Array("plot x^2 + x", "factors of 360")
      };
    }
  }

  return null;
}

function differentiatePolynomialString(polyStr) {
  var cleaned = polyStr.replace(/\s+/g, "");
  var rawTerms = cleaned.match(/[+-]?[^+-]+/g) || new Array();
  var dStrings = new Array();
  var steps = new Array();

  rawTerms.forEach(function(t) {
    if (!t || t.indexOf("x") === -1) {
      steps.push("Constant term (" + t + ") → 0");
      return;
    }
    var parts = t.split("x");
    var cStr = parts[0];
    var coeff = (cStr === "" || cStr === "+") ? 1 : (cStr === "-" ? -1 : parseFloat(cStr));
    var exp = parts[1] && parts[1].startsWith("^") ? parseFloat(parts[1].slice(1)) : 1;
    if (isNaN(coeff) || isNaN(exp) || exp === 0) return;

    var newC = Number((coeff * exp).toFixed(6));
    var newE = Number((exp - 1).toFixed(6));
    steps.push("d/dx [" + t + "] = (" + coeff + "·" + exp + ")x^" + newE);

    var prefix = newC >= 0 && dStrings.length > 0 ? "+ " : (newC < 0 ? "- " : "");
    var absC = Math.abs(newC);
    if (newE === 0) dStrings.push(prefix + absC);
    else if (newE === 1) dStrings.push(prefix + (absC === 1 ? "" : absC) + "x");
    else dStrings.push(prefix + (absC === 1 ? "" : absC) + "x^" + newE);
  });

  return {
    result: dStrings.length ? dStrings.join(" ") : "0",
    steps: steps
  };
}

function solveMathAndUnits(rawInput, effort) {
  var sysHit = solveLinearSystem2x2(rawInput, effort);
  if (sysHit) return sysHit;

  var seqHit = solveSequence(rawInput, effort);
  if (seqHit) return seqHit;

  var raw = String(rawInput || "").trim().replace(/[?.]+$/g, "").trim();
  var low = raw.toLowerCase().replace(/²/g, "^2").replace(/³/g, "^3").replace(/−/g, "-");
  var isDeep = effort === "high" || effort === "max";

  var primeMatch = low.match(/^(?:prime\s+)?factors?\s+(?:of\s+)?(\d+)$/);
  if (primeMatch) {
    var num = parseInt(primeMatch[1], 10);
    if (num >= 2 && num <= 1000000000) {
      var temp = num, factors = new Array(), d = 2;
      while (d * d <= temp) {
        while (temp % d === 0) {
          factors.push(d);
          temp = Math.floor(temp / d);
        }
        d++;
      }
      if (temp > 1) factors.push(temp);
      var isPrime = factors.length === 1;
      return {
        kind: "math",
        badge: "Blue Engine 27.1.2 · Number Theory",
        title: isPrime ? (num + " is Prime") : (num + " = " + factors.join(" × ")),
        body: isPrime ? (num + " has no positive divisors other than 1 and itself.") : ("Prime factorization: " + factors.join(", ") + "."),
        steps: effort === "low" ? null : new Array("Trial division up to √" + num + " ≈ " + Number(Math.sqrt(num).toFixed(2)), "Prime factors: " + factors.join(" × ")),
        chips: new Array("gcd(48, 180)", "lcm(12, 18)", "10C3")
      };
    }
  }

  var gcdMatch = low.match(/^(gcd|lcm)\s*\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)$/);
  if (gcdMatch) {
    var fnType = gcdMatch[1];
    var a = Math.abs(parseInt(gcdMatch[2], 10));
    var b = Math.abs(parseInt(gcdMatch[3], 10));
    if (a > 0 && b > 0) {
      var g = gcdTwo(a, b);
      var ansGL = fnType === "gcd" ? g : Math.round((a * b) / g);
      return {
        kind: "math",
        badge: "Blue Engine 27.1.2 · " + fnType.toUpperCase(),
        title: fnType.toUpperCase() + "(" + a + ", " + b + ") = " + ansGL.toLocaleString("en-US"),
        body: "GCD = " + g + " · LCM = " + Math.round((a * b) / g).toLocaleString("en-US") + ".",
        steps: effort === "low" ? null : new Array("Euclidean division on (" + a + ", " + b + ")", "GCD = " + g + ", LCM = (a × b) / GCD = " + Math.round((a * b) / g)),
        chips: new Array("factors of " + a, "factors of " + b)
      };
    }
  }

  var combMatch = low.match(/^(\d+)\s*([cp])\s*(\d+)$/);
  if (combMatch) {
    var nn = parseInt(combMatch[1], 10), modeCP = combMatch[2], rr = parseInt(combMatch[3], 10);
    if (nn >= 0 && nn <= 170 && rr >= 0 && rr <= nn) {
      function fact(k) { var p = 1; for (var i = 2; i <= k; i++) p *= i; return p; }
      var perm = fact(nn) / fact(nn - rr);
      var resCP = modeCP === "p" ? perm : (perm / fact(rr));
      return {
        kind: "math",
        badge: "Blue Engine 27.1.2 · Combinatorics",
        title: nn + modeCP.toUpperCase() + rr + " = " + Math.round(resCP).toLocaleString("en-US"),
        body: modeCP === "p" ? ("Permutations P(" + nn + "," + rr + ") = " + nn + "! / (" + nn + "−" + rr + ")!.") : ("Combinations C(" + nn + "," + rr + ") = " + nn + "! / (" + rr + "!·(" + nn + "−" + rr + ")!)."),
        chips: new Array(nn + "P" + rr, nn + "C" + rr, nn + "!")
      };
    }
  }

  var unitMatch = low.match(/^(?:convert\s+)?(-?\d+(?:\.\d+)?)\s*(f|fahrenheit|c|celsius|km\/h|kmh|mph|kg|lbs|lb|km|mi|miles)\s+(?:to|in)\s+(f|fahrenheit|c|celsius|km\/h|kmh|mph|kg|lbs|lb|km|mi|miles)$/);
  if (unitMatch) {
    var val = parseFloat(unitMatch[1]);
    var u1 = unitMatch[2], u2 = unitMatch[3];
    var outVal = null, labelOut = u2, formulaNote = "";
    if ((u1 === "f" || u1 === "fahrenheit") && (u2 === "c" || u2 === "celsius")) { outVal = (val - 32) * 5 / 9; labelOut = "°C"; formulaNote = "(" + val + " − 32) × 5/9"; }
    else if ((u1 === "c" || u1 === "celsius") && (u2 === "f" || u2 === "fahrenheit")) { outVal = (val * 9 / 5) + 32; labelOut = "°F"; formulaNote = "(" + val + " × 9/5) + 32"; }
    else if ((u1 === "km/h" || u1 === "kmh") && u2 === "mph") { outVal = val * 0.621371; labelOut = "mph"; formulaNote = val + " × 0.621371"; }
    else if (u1 === "mph" && (u2 === "km/h" || u2 === "kmh")) { outVal = val * 1.60934; labelOut = "km/h"; formulaNote = val + " × 1.60934"; }
    else if (u1 === "kg" && (u2 === "lbs" || u2 === "lb")) { outVal = val * 2.20462; labelOut = "lbs"; formulaNote = val + " × 2.20462"; }
    else if ((u1 === "lbs" || u1 === "lb") && u2 === "kg") { outVal = val / 2.20462; labelOut = "kg"; formulaNote = val + " ÷ 2.20462"; }
    else if (u1 === "km" && (u2 === "mi" || u2 === "miles")) { outVal = val * 0.621371; labelOut = "miles"; formulaNote = val + " × 0.621371"; }
    else if ((u1 === "mi" || u1 === "miles") && u2 === "km") { outVal = val * 1.60934; labelOut = "km"; formulaNote = val + " × 1.60934"; }
    if (outVal !== null && isFinite(outVal)) {
      return {
        kind: "math",
        badge: "Blue Engine 27.1.2 · Unit Conversion",
        title: val + " " + u1 + " = " + Number(outVal.toFixed(4)) + " " + labelOut,
        body: "Formula: " + formulaNote + " = " + Number(outVal.toFixed(4)) + " " + labelOut + ".",
        chips: new Array("150 USD to GBP", "72 F to C", "250 km/h in mph")
      };
    }
  }

  var factMatch = low.match(/^(?:what\s+is\s+|calculate\s+)?(?:(\d+)\s*!|factorial\s+(?:of\s+)?(\d+))$/);
  if (factMatch) {
    var n = parseInt(factMatch[1] || factMatch[2], 10);
    if (n >= 0 && n <= 170) {
      var prod = 1;
      for (var i = 2; i <= n; i++) prod *= i;
      return {
        kind: "math",
        badge: "Blue Engine 27.1.2 · Factorial",
        title: n + "! = " + prod.toLocaleString("en-US"),
        body: n <= 1 ? "By definition, 0! = 1 and 1! = 1." : "Computed as 1 × 2 × ... × " + n + ".",
        chips: new Array((n + 1) + "!", "10C3")
      };
    }
  }

  var derivMatch = low.match(/^(?:derivative\s+of|differentiate|d\/dx)\s*\(?([0-9x^+\-.\s]+)\)?$/);
  if (derivMatch) {
    var origPoly = derivMatch[1].trim();
    var firstD = differentiatePolynomialString(origPoly);
    var stepList = firstD.steps.slice();
    var extraBody = "Applied the power rule d/dx [a·xⁿ] = a·n·xⁿ⁻¹ term by term.";

    if (isDeep) {
      var secondD = differentiatePolynomialString(firstD.result);
      stepList.push("Second derivative f''(x) = " + secondD.result);
      extraBody += " Second derivative: f''(x) = " + secondD.result + ".";
    }

    return {
      kind: "math",
      badge: "Blue Engine 27.1.2 · Symbolic Calculus",
      title: "d/dx (" + origPoly + ") = " + firstD.result,
      body: extraBody,
      steps: effort === "low" ? null : stepList,
      chips: new Array("plot " + firstD.result, "derivative of " + firstD.result, "integrate " + origPoly + " from 0 to 2")
    };
  }

  var intDefMatch = low.match(/^(?:integrate|integral\s+of)\s+([0-9x^+\-.\s]+?)\s+from\s+(-?\d+(?:\.\d+)?)\s+to\s+(-?\d+(?:\.\d+)?)$/);
  if (intDefMatch) {
    var intPoly = intDefMatch[1].trim().replace(/\s+/g, "");
    var lower = parseFloat(intDefMatch[2]), upper = parseFloat(intDefMatch[3]);
    var iTerms = intPoly.match(/[+-]?[^+-]+/g) || new Array();
    var fUpper = 0, fLower = 0;
    iTerms.forEach(function(t) {
      if (!t) return;
      if (t.indexOf("x") === -1) {
        var c0 = parseFloat(t);
        if (!isNaN(c0)) { fUpper += c0 * upper; fLower += c0 * lower; }
        return;
      }
      var pts = t.split("x");
      var cS = pts[0];
      var c = (cS === "" || cS === "+") ? 1 : (cS === "-" ? -1 : parseFloat(cS));
      var e = pts[1] && pts[1].startsWith("^") ? parseFloat(pts[1].slice(1)) : 1;
      if (!isNaN(c) && !isNaN(e) && e !== -1) {
        fUpper += (c / (e + 1)) * Math.pow(upper, e + 1);
        fLower += (c / (e + 1)) * Math.pow(lower, e + 1);
      }
    });
    var defRes = Number((fUpper - fLower).toFixed(6));
    return {
      kind: "math",
      badge: "Blue Engine 27.1.2 · Definite Integral",
      title: "∫(" + intPoly + ") dx [" + lower + ", " + upper + "] = " + defRes.toLocaleString("en-US"),
      body: "F(" + upper + ") − F(" + lower + ") = " + Number(fUpper.toFixed(4)) + " − " + Number(fLower.toFixed(4)) + ".",
      steps: effort === "low" ? null : new Array("Antiderivative F(x) via power rule ∫xⁿ dx = xⁿ⁺¹/(n+1)", "Evaluated F(" + upper + ") − F(" + lower + ") = " + defRes),
      chips: new Array("plot " + intPoly, "derivative of " + intPoly)
    };
  }

  var quadMatch = low.replace(/^solve\s+/g, "").replace(/\s+/g, "").match(/^([+-]?\d*(?:\.\d+)?)x\^2([+-]\d*(?:\.\d+)?)x([+-]\d+(?:\.\d+)?)=0$/);
  if (quadMatch) {
    var qaS = quadMatch[1], qbS = quadMatch[2], qcS = quadMatch[3];
    var qa = (qaS === "" || qaS === "+") ? 1 : (qaS === "-" ? -1 : parseFloat(qaS));
    var qb = (qbS === "" || qbS === "+") ? 1 : (qbS === "-" ? -1 : parseFloat(qbS));
    var qc = parseFloat(qcS);
    if (!isNaN(qa) && qa !== 0 && !isNaN(qb) && !isNaN(qc)) {
      var disc = qb * qb - 4 * qa * qc;
      var vx = Number((-qb / (2 * qa)).toFixed(4));
      var vy = Number((qa * vx * vx + qb * vx + qc).toFixed(4));
      var rootDesc = "";
      if (disc > 0) {
        var r1 = Number(((-qb + Math.sqrt(disc)) / (2 * qa)).toFixed(6));
        var r2 = Number(((-qb - Math.sqrt(disc)) / (2 * qa)).toFixed(6));
        rootDesc = "x₁ = " + r1 + ", x₂ = " + r2;
      } else if (disc === 0) {
        rootDesc = "x = " + vx + " (double root)";
      } else {
        var imagP = Number((Math.sqrt(-disc) / (2 * qa)).toFixed(4));
        rootDesc = "x = " + vx + " ± " + imagP + "i (complex roots)";
      }
      return {
        kind: "math",
        badge: "Blue Engine 27.1.2 · Quadratic Solver",
        title: rootDesc,
        body: isDeep
          ? ("Discriminant Δ = b² − 4ac = " + Number(disc.toFixed(4)) + ". Parabola vertex at (" + vx + ", " + vy + ").")
          : ("Discriminant Δ = " + Number(disc.toFixed(4)) + "."),
        steps: effort === "low" ? null : new Array("Coefficients: a=" + qa + ", b=" + qb + ", c=" + qc, "Discriminant Δ = " + Number(disc.toFixed(4)), "Vertex: (" + vx + ", " + vy + ")"),
        chips: new Array("plot " + qa + "x^2 + " + qb + "x + " + qc)
      };
    }
  }

  var linMatch = low.replace(/^solve\s+/g, "").replace(/\s+/g, "").match(/^([+-]?\d*(?:\.\d+)?)x([+-]\d+(?:\.\d+)?)?=([+-]\d+(?:\.\d+)?)$/);
  if (linMatch) {
    var laS = linMatch[1];
    var la = (laS === "" || laS === "+") ? 1 : (laS === "-" ? -1 : parseFloat(laS));
    var lb = linMatch[2] ? parseFloat(linMatch[2]) : 0;
    var lc = parseFloat(linMatch[3]);
    if (!isNaN(la) && la !== 0 && !isNaN(lb) && !isNaN(lc)) {
      return {
        kind: "math",
        badge: "Blue Engine 27.1.2 · Linear Solver",
        title: "x = " + Number(((lc - lb) / la).toFixed(6)),
        body: "Solved " + raw + " for x.",
        chips: new Array("solve 2x + y = 10, x - y = 2", "solve x^2 - 5x + 6 = 0")
      };
    }
  }

  var statsMatch = low.match(/^(?:stats|statistics|mean|median|average)\s*[:\s]+([0-9.,\s-]+)$/);
  if (statsMatch) {
    var nums = statsMatch[1].split(/[,\s]+/).map(Number).filter(function(v) { return !isNaN(v); }).sort(function(a, b) { return a - b; });
    if (nums.length >= 2) {
      var sum = nums.reduce(function(acc, v) { return acc + v; }, 0);
      var mean = sum / nums.length;
      var mid = Math.floor(nums.length / 2);
      var median = nums.length % 2 !== 0 ? nums[mid] : (nums[mid - 1] + nums[mid]) / 2;
      var variance = nums.reduce(function(acc, v) { return acc + Math.pow(v - mean, 2); }, 0) / nums.length;
      var stdDev = Math.sqrt(variance);
      return {
        kind: "math",
        badge: "Blue Engine 27.1.2 · Statistics",
        title: "Mean: " + Number(mean.toFixed(4)) + " · Median: " + Number(median.toFixed(4)),
        body: isDeep
          ? ("Count: " + nums.length + " · Sum: " + Number(sum.toFixed(4)) + " · Std Dev (σ): " + Number(stdDev.toFixed(4)) + " · Range: " + Number((nums[nums.length - 1] - nums[0]).toFixed(4)))
          : ("Count: " + nums.length + " · Sum: " + Number(sum.toFixed(4)) + " · Range: " + Number((nums[nums.length - 1] - nums[0]).toFixed(4))),
        chips: new Array("next in 2, 6, 12, 20, 30")
      };
    }
  }

  var expr = low
    .replace(/^(?:what\s+is|calculate|compute|solve|evaluate)\s+/g, "")
    .replace(/(\d)\s*\(/g, "$1*(").replace(/\)\s*(\d)/g, ")*$1")
    .replace(/\bsqrt\s*\(/g, "Math.sqrt(")
    .replace(/\bsin\s*\(/g, "Math.sin(")
    .replace(/\bcos\s*\(/g, "Math.cos(")
    .replace(/\btan\s*\(/g, "Math.tan(")
    .replace(/\bpi\b/g, "Math.PI")
    .replace(/\^/g, "**").trim();

  if (/[0-9]/.test(expr) && /([+*/%-]|Math\.)/.test(expr) && expr.indexOf("=") === -1) {
    var san = expr.replace(/Math\.(sqrt|sin|cos|tan|PI)/g, "");
    if (/^[0-9+\-*/%.()\s]+$/.test(san)) {
      try {
        var ans = Function('"use strict"; return (' + expr + ")")();
        if (typeof ans === "number" && isFinite(ans)) {
          return {
            kind: "math",
            badge: "Blue Engine 27.1.2 · Math",
            title: raw + " = " + Number(ans.toFixed(8)).toLocaleString("en-US", { maximumFractionDigits: 8 }),
            body: "Evaluated with IEEE-754 double precision.",
            chips: new Array("plot sin(x), cos(x)", "derivative of 3x^3 - 4x + 5")
          };
        }
      } catch (e) {}
    }
  }

  return null;
}

async function tryCurrencyConversion(rawInput) {
  var m = String(rawInput || "").trim().match(/^(?:convert\s+)?(\d+(?:\.\d+)?)\s*([a-zA-Z]{3})\s+(?:to|in)\s+([a-zA-Z]{3})\??$/i);
  if (!m) return null;
  var amount = parseFloat(m[1]);
  var from = m[2].toUpperCase();
  var to = m[3].toUpperCase();
  if (from === to) return null;

  var fxUrl = u(["api", "frankfurter", "app"], ["latest"]) + "?amount=" + amount + "&from=" + from + "&to=" + to;
  var data = await fetchJsonSafe(fxUrl, 3600);
  if (!data || !data.rates || typeof data.rates[to] !== "number") return null;

  return {
    kind: "math",
    badge: "Blue Engine 27.1.2 · Live FX (" + escapeHtml(data.date || "ECB") + ")",
    title: amount.toLocaleString("en-US") + " " + from + " = " + data.rates[to].toLocaleString("en-US", { maximumFractionDigits: 4 }) + " " + to,
    body: "1 " + from + " = " + Number((data.rates[to] / amount).toFixed(6)) + " " + to + ".",
    chips: new Array("100 " + to + " to " + from, "150 USD to GBP")
  };
}

function tryDeveloperInspector(rawInput) {
  var raw = String(rawInput || "").trim();

  if ((raw.startsWith("{") && raw.endsWith("}")) || (raw.startsWith("[") && raw.endsWith("]"))) {
    try {
      var parsed = JSON.parse(raw);
      return {
        kind: "dev",
        badge: "Blue Engine 27.1.2 · JSON Validator",
        title: "Valid JSON (" + (Array.isArray(parsed) ? parsed.length + " items" : Object.keys(parsed).length + " keys") + ")",
        body: "Formatted with 2-space indentation.",
        codeSnippet: JSON.stringify(parsed, null, 2)
      };
    } catch (err) {
      return { kind: "dev", badge: "Blue Engine 27.1.2 · JSON Error", title: "Invalid JSON", body: err.message };
    }
  }

  var b64Match = raw.match(/^\/?base64\s+(encode|decode)\s+(.+)$/i);
  if (b64Match) {
    var op = b64Match[1].toLowerCase();
    var payload = b64Match[2].trim();
    try {
      var result = op === "encode" ? btoa(unescape(encodeURIComponent(payload))) : decodeURIComponent(escape(atob(payload)));
      return {
        kind: "dev",
        badge: "Blue Engine 27.1.2 · Base64",
        title: "Base64 " + (op === "encode" ? "Encoded" : "Decoded"),
        body: "Processed locally in browser memory.",
        codeSnippet: result
      };
    } catch (e) {}
  }

  var rxMatch = raw.match(/^\/(.+?)\/([gimsuy]*)\s+(.+)$/);
  if (rxMatch) {
    try {
      var re = new RegExp(rxMatch[1], rxMatch[2].indexOf("g") !== -1 ? rxMatch[2] : (rxMatch[2] + "g"));
      var matches = rxMatch[3].match(re) || new Array();
      return {
        kind: "dev",
        badge: "Blue Engine 27.1.2 · Regex Matcher",
        title: matches.length + (matches.length === 1 ? " Match Found" : " Matches Found"),
        body: matches.length ? ("Matched: " + matches.map(function(m) { return "“" + m + "”"; }).join(", ")) : "No matches found."
      };
    } catch (e) {}
  }

  if (/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/.test(raw) && raw.length > 24) {
    try {
      var parts = raw.split(".");
      var headerJson = JSON.parse(atob(parts[0].replace(/-/g, "+").replace(/_/g, "/")));
      var payloadJson = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
      return {
        kind: "dev",
        badge: "Blue Engine 27.1.2 · JWT Decoder",
        title: "Decoded JWT (" + (headerJson.alg || "JWT") + ")",
        body: "Decoded locally without network transmission.",
        codeSnippet: JSON.stringify({ header: headerJson, payload: payloadJson }, null, 2)
      };
    } catch (e) {}
  }

  var hexMatch = raw.match(/^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/);
  if (hexMatch) {
    var h = hexMatch[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var rVal = parseInt(h.slice(0, 2), 16), gVal = parseInt(h.slice(2, 4), 16), bVal = parseInt(h.slice(4, 6), 16);
    var upperHex = "#" + h.toUpperCase();
    return {
      kind: "dev",
      badge: "Blue Engine 27.1.2 · Color Inspector",
      title: upperHex + " · rgb(" + rVal + ", " + gVal + ", " + bVal + ")",
      body: "CSS swatch preview:",
      extraHtml: '<div style="height:40px;border-radius:7px;background:' + upperHex + ';border:1px solid var(--kintsugi-seam);"></div>'
    };
  }

  return null;
}

function compilePlotFn(exprText) {
  var cleaned = String(exprText || "")
    .replace(/^y\s*=\s*/i, "").replace(/^f\(x\)\s*=\s*/i, "")
    .replace(/²/g, "^2").replace(/³/g, "^3")
    .replace(/(\d)\s*(x|\()/gi, "$1*$2").replace(/\)\s*(x|\d|\()/gi, ")*$1")
    .replace(/\bsin\b/gi, "Math.sin").replace(/\bcos\b/gi, "Math.cos").replace(/\btan\b/gi, "Math.tan")
    .replace(/\bsqrt\b/gi, "Math.sqrt").replace(/\babs\b/gi, "Math.abs").replace(/\blog\b/gi, "Math.log")
    .replace(/\bexp\b/gi, "Math.exp").replace(/\bpi\b/gi, "Math.PI").replace(/\^/g, "**").trim();
  var check = cleaned.replace(/Math\.(sin|cos|tan|sqrt|abs|log|exp|PI)/g, "");
  if (!cleaned || !/^[0-9xX+\-*/%.()\s]+$/.test(check)) return null;
  try {
    var fn = Function("x", '"use strict"; return (' + cleaned + ");");
    fn(1);
    return fn;
  } catch (e) { return null; }
}

function buildPlotCard(rawInput) {
  var m = String(rawInput || "").trim().match(/^(?:\/?plot|graph)\s+(.+)$/i);
  if (!m) return null;
  var rawExprs = m[1].split(",").map(function(s) { return s.trim(); }).filter(Boolean).slice(0, 4);
  var compiled = new Array();
  var palette = new Array("#f59e0b", "#6cabdd", "#22c55e", "#f43f5e");
  rawExprs.forEach(function(expr, idx) {
    var fn = compilePlotFn(expr);
    if (fn) compiled.push({ label: expr, fn: fn, color: palette[idx % palette.length] });
  });
  if (!compiled.length) return null;

  var canvasId = "plot_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
  var legendHtml = compiled.map(function(c) {
    return '<span style="display:inline-flex;align-items:center;gap:5px;font-family:monospace;font-size:11.5px;"><span style="width:10px;height:3px;background:' + c.color + ';"></span>' + escapeHtml(c.label) + '</span>';
  }).join(" ");

  return {
    kind: "plot",
    badge: "Blue Engine 27.1.2 · 2D Plotter",
    title: "Graph: " + compiled.map(function(c) { return c.label; }).join(", "),
    body: "Plotted over domain x ∈ [−10, 10].",
    plotSpec: { canvasId: canvasId, curves: compiled },
    extraHtml: '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:6px;">' + legendHtml + '</div><canvas id="' + canvasId + '" class="plot-canvas" width="680" height="230"></canvas>',
    chips: new Array("derivative of " + compiled[0].label, "plot sin(x), cos(x)")
  };
}

function drawPlotCanvas(plotSpec) {
  if (!plotSpec) return;
  var canvas = document.getElementById(plotSpec.canvasId);
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var W = canvas.width = canvas.offsetWidth || 680;
  var H = canvas.height = 230;
  var xMin = -10, xMax = 10, yMin = -10, yMax = 10;
  ctx.clearRect(0, 0, W, H);

  function toPxX(x) { return ((x - xMin) / (xMax - xMin)) * W; }
  function toPxY(y) { return H - ((y - yMin) / (yMax - yMin)) * H; }

  ctx.strokeStyle = "rgba(217, 119, 6, 0.14)";
  ctx.lineWidth = 1;
  for (var gx = -10; gx <= 10; gx += 2) { ctx.beginPath(); ctx.moveTo(toPxX(gx), 0); ctx.lineTo(toPxX(gx), H); ctx.stroke(); }
  for (var gy = -10; gy <= 10; gy += 2) { ctx.beginPath(); ctx.moveTo(0, toPxY(gy)); ctx.lineTo(W, toPxY(gy)); ctx.stroke(); }

  ctx.strokeStyle = "rgba(245, 158, 11, 0.5)";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, toPxY(0)); ctx.lineTo(W, toPxY(0)); ctx.moveTo(toPxX(0), 0); ctx.lineTo(toPxX(0), H); ctx.stroke();

  plotSpec.curves.forEach(function(curve) {
    ctx.strokeStyle = curve.color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    var started = false;
    for (var px = 0; px <= W; px += 2) {
      var x = xMin + (px / W) * (xMax - xMin);
      var y = curve.fn(x);
      if (typeof y !== "number" || !isFinite(y) || Math.abs(y) > 40) { started = false; continue; }
      var py = toPxY(y);
      if (!started) { ctx.moveTo(px, py); started = true; }
      else { ctx.lineTo(px, py); }
    }
    ctx.stroke();
  });
}
/* =========================================================
   4. ULTRACODE 27.1.2: MULTI-HUNDRED-LINE FULL HTML5 + CSS3 + JS GENERATOR
   ========================================================= */
function buildUltraCodeApp(rawPrompt) {
  var q = String(rawPrompt || "").trim();
  var low = q.toLowerCase();

  var isUltraTrigger = appState.ultraCode ||
    /^(?:\/?ultracode\b|\/?code\b|build\s+(?:a\s+)?(?:complete|full|playable|interactive)|create\s+(?:a\s+)?(?:complete|full|playable|interactive)|write\s+(?:an?\s+)?(?:complete|full|playable|interactive))/i.test(q);

  if (!isUltraTrigger) return null;

  var htmlBundle = "";
  var appLabel = "";

  if (/terrain|wave|3d|mesh|visualizer|particle/.test(low)) {
    appLabel = "3D Isometric Terrain & Particle Wave Visualizer";
    htmlBundle = [
      "<!DOCTYPE html>",
      "<html lang='en'>",
      "<head>",
      "<meta charset='UTF-8'>",
      "<title>3D Terrain & Particle Wave Visualizer</title>",
      "<style>",
      "  * { box-sizing:border-box; margin:0; padding:0; }",
      "  body { background:#090a0d; color:#f4f4f5; font-family:monospace; overflow:hidden; }",
      "  .bar { position:fixed; top:12px; left:12px; right:12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:rgba(22,24,28,0.88); border:1px solid rgba(217,119,6,0.38); border-radius:10px; padding:8px 14px; font-size:11.5px; }",
      "  .bar strong { color:#f59e0b; }",
      "  .ctrls { display:flex; align-items:center; gap:12px; }",
      "  input[type=range] { accent-color:#6cabdd; width:90px; }",
      "  canvas { display:block; width:100vw; height:100vh; }",
      "</style>",
      "</head>",
      "<body>",
      "<div class='bar'>",
      "  <div><strong>3D ISOMETRIC WAVE MESH</strong> · Interactive Canvas Projection</div>",
      "  <div class='ctrls'>",
      "    <label>Amplitude <input id='amp' type='range' min='10' max='90' value='42'></label>",
      "    <label>Frequency <input id='freq' type='range' min='0.06' max='0.35' step='0.01' value='0.16'></label>",
      "    <label>Speed <input id='spd' type='range' min='0.01' max='0.12' step='0.01' value='0.04'></label>",
      "  </div>",
      "</div>",
      "<canvas id='c'></canvas>",
      "<script>",
      "  const c = document.getElementById('c'), ctx = c.getContext('2d');",
      "  function fit(){ c.width = innerWidth; c.height = innerHeight; }",
      "  addEventListener('resize', fit); fit();",
      "  let t = 0, mx = 0, my = 0;",
      "  addEventListener('mousemove', e => { mx = (e.clientX / c.width - 0.5) * 1.4; my = (e.clientY / c.height - 0.5) * 0.6; });",
      "  function render(){",
      "    ctx.fillStyle = '#090a0d'; ctx.fillRect(0, 0, c.width, c.height);",
      "    const amp = +document.getElementById('amp').value;",
      "    const freq = +document.getElementById('freq').value;",
      "    const spd = +document.getElementById('spd').value;",
      "    t += spd;",
      "    const cols = 34, rows = 26, spacing = 19;",
      "    const cx = c.width / 2, cy = c.height * 0.54;",
      "    const grid = [];",
      "    for(let r = 0; r < rows; r++){",
      "      const rowPts = [];",
      "      for(let col = 0; col < cols; col++){",
      "        const gx = (col - cols / 2) * spacing;",
      "        const gz = (r - rows / 2) * spacing;",
      "        const dist = Math.hypot(col - cols / 2, r - rows / 2);",
      "        const gy = Math.sin(dist * freq - t) * amp + Math.cos(col * freq * 0.7 + t * 0.8) * (amp * 0.35);",
      "        const rotX = gx * Math.cos(mx) - gz * Math.sin(mx);",
      "        const rotZ = gx * Math.sin(mx) + gz * Math.cos(mx);",
      "        const sx = cx + rotX * 0.95;",
      "        const sy = cy + rotZ * (0.48 + my * 0.25) - gy;",
      "        rowPts.push({ sx, sy, gy });",
      "      }",
      "      grid.push(rowPts);",
      "    }",
      "    for(let r = 0; r < rows - 1; r++){",
      "      for(let col = 0; col < cols - 1; col++){",
      "        const p1 = grid[r][col], p2 = grid[r][col+1], p3 = grid[r+1][col];",
      "        const norm = (p1.gy + amp) / (amp * 2);",
      "        ctx.strokeStyle = norm > 0.55 ? 'rgba(245,158,11,0.55)' : 'rgba(108,171,221,0.42)';",
      "        ctx.lineWidth = 1.1;",
      "        ctx.beginPath(); ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p3.sx, p3.sy); ctx.stroke();",
      "        ctx.fillStyle = norm > 0.6 ? '#f59e0b' : '#6cabdd';",
      "        ctx.fillRect(p1.sx - 1.5, p1.sy - 1.5, 3, 3);",
      "      }",
      "    }",
      "    requestAnimationFrame(render);",
      "  }",
      "  render();",
      "<\/script>",
      "</body>",
      "</html>"
    ].join("\n");
  } else if (/finance|interest|compound|portfolio|invest|money|savings|chart/.test(low)) {
    appLabel = "Compound Interest & Portfolio Simulator";
    htmlBundle = [
      "<!DOCTYPE html>",
      "<html lang='en'>",
      "<head>",
      "<meta charset='UTF-8'>",
      "<meta name='viewport' content='width=device-width, initial-scale=1.0'>",
      "<title>Compound Interest & Portfolio Simulator</title>",
      "<style>",
      "  :root { --bg:#0c0d0f; --card:#16181c; --input:#0e0f12; --gold:#f59e0b; --blue:#6cabdd; --text:#f4f4f5; --muted:#a1a1aa; --border:rgba(217,119,6,0.34); }",
      "  * { box-sizing:border-box; margin:0; padding:0; }",
      "  body { font-family:system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--text); padding:20px; }",
      "  .wrap { max-width:920px; margin:0 auto; display:grid; grid-template-columns:300px 1fr; gap:18px; }",
      "  @media(max-width:720px){ .wrap{ grid-template-columns:1fr; } }",
      "  .panel { background:var(--card); border:1px solid var(--border); border-radius:12px; padding:16px; display:flex; flex-direction:column; gap:14px; }",
      "  h1 { font-size:16px; color:var(--gold); letter-spacing:-0.01em; }",
      "  .ctrl { display:flex; flex-direction:column; gap:5px; }",
      "  .ctrl label { display:flex; justify-content:space-between; font-size:12px; color:var(--muted); }",
      "  .ctrl strong { color:var(--text); font-family:monospace; }",
      "  input[type=range] { width:100%; accent-color:var(--gold); cursor:pointer; }",
      "  .kpis { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; }",
      "  .kpi { background:var(--input); border:1px solid var(--border); border-radius:9px; padding:10px 12px; }",
      "  .kpi span { display:block; font-size:11px; color:var(--muted); margin-bottom:4px; }",
      "  .kpi strong { font-size:16px; font-family:monospace; color:var(--gold); }",
      "  .kpi.blue strong { color:var(--blue); }",
      "  svg { width:100%; height:230px; background:var(--input); border:1px solid var(--border); border-radius:10px; }",
      "  .legend { display:flex; gap:14px; font-size:11.5px; color:var(--muted); }",
      "  .dot { width:10px; height:10px; border-radius:3px; display:inline-block; margin-right:5px; }",
      "</style>",
      "</head>",
      "<body>",
      "<div class='wrap'>",
      "  <div class='panel'>",
      "    <h1>Portfolio Growth Parameters</h1>",
      "    <div class='ctrl'><label>Initial Deposit <strong id='vInit'>$10,000</strong></label><input id='sInit' type='range' min='0' max='100000' step='1000' value='10000'></div>",
      "    <div class='ctrl'><label>Monthly Contribution <strong id='vMon'>$750</strong></label><input id='sMon' type='range' min='0' max='5000' step='50' value='750'></div>",
      "    <div class='ctrl'><label>Annual Return <strong id='vRate'>8.5%</strong></label><input id='sRate' type='range' min='1' max='18' step='0.5' value='8.5'></div>",
      "    <div class='ctrl'><label>Time Horizon <strong id='vYrs'>20 yrs</strong></label><input id='sYrs' type='range' min='1' max='40' step='1' value='20'></div>",
      "  </div>",
      "  <div class='panel'>",
      "    <div class='kpis'>",
      "      <div class='kpi'><span>Future Balance</span><strong id='kTotal'>$0</strong></div>",
      "      <div class='kpi blue'><span>Total Principal</span><strong id='kPrin'>$0</strong></div>",
      "      <div class='kpi'><span>Compound Interest</span><strong id='kGain'>$0</strong></div>",
      "    </div>",
      "    <svg id='chartSvg' viewBox='0 0 600 230' preserveAspectRatio='none'></svg>",
      "    <div class='legend'>",
      "      <span><i class='dot' style='background:#f59e0b'></i>Total Balance</span>",
      "      <span><i class='dot' style='background:#6cabdd'></i>Total Contributions</span>",
      "    </div>",
      "  </div>",
      "</div>",
      "<script>",
      "  const fmt = n => '$' + Math.round(n).toLocaleString('en-US');",
      "  const ids = ['sInit','sMon','sRate','sYrs'];",
      "  function update() {",
      "    const P = +document.getElementById('sInit').value;",
      "    const PMT = +document.getElementById('sMon').value;",
      "    const r = (+document.getElementById('sRate').value) / 100;",
      "    const Y = +document.getElementById('sYrs').value;",
      "    document.getElementById('vInit').textContent = fmt(P);",
      "    document.getElementById('vMon').textContent = fmt(PMT);",
      "    document.getElementById('vRate').textContent = (r*100).toFixed(1) + '%';",
      "    document.getElementById('vYrs').textContent = Y + ' yrs';",
      "    let bal = P, prin = P;",
      "    const ptsTotal = [[0, bal]], ptsPrin = [[0, prin]];",
      "    for (let y = 1; y <= Y; y++) {",
      "      for (let m = 0; m < 12; m++) { bal = bal * (1 + r / 12) + PMT; prin += PMT; }",
      "      ptsTotal.push([y, bal]); ptsPrin.push([y, prin]);",
      "    }",
      "    document.getElementById('kTotal').textContent = fmt(bal);",
      "    document.getElementById('kPrin').textContent = fmt(prin);",
      "    document.getElementById('kGain').textContent = fmt(Math.max(0, bal - prin));",
      "    const maxV = Math.max(100, bal);",
      "    const toPoly = arr => arr.map(([x, v]) => `${(x / Y) * 600},${220 - (v / maxV) * 200}`).join(' ');",
      "    const svg = document.getElementById('chartSvg');",
      "    svg.innerHTML = `",
      "      <polygon points='0,220 ${toPoly(ptsTotal)} 600,220' fill='rgba(245,158,11,0.18)'/>",
      "      <polyline points='${toPoly(ptsTotal)}' fill='none' stroke='#f59e0b' stroke-width='3'/>",
      "      <polygon points='0,220 ${toPoly(ptsPrin)} 600,220' fill='rgba(108,171,221,0.22)'/>",
      "      <polyline points='${toPoly(ptsPrin)}' fill='none' stroke='#6cabdd' stroke-width='2.5'/>`;",
      "  }",
      "  ids.forEach(id => document.getElementById(id).addEventListener('input', update));",
      "  update();",
      "<\/script>",
      "</body>",
      "</html>"
    ].join("\n");
  } else if (/solar|orbit|planet|physics|gravity|space\s+sim/.test(low)) {
    appLabel = "Solar System & Orbital Physics Simulator";
    htmlBundle = [
      "<!DOCTYPE html>",
      "<html lang='en'>",
      "<head>",
      "<meta charset='UTF-8'>",
      "<title>Orbital Mechanics Simulator</title>",
      "<style>",
      "  * { box-sizing:border-box; margin:0; padding:0; }",
      "  body { background:#090a0d; color:#f4f4f5; font-family:system-ui,sans-serif; overflow:hidden; }",
      "  .hud { position:fixed; top:12px; left:12px; right:12px; display:flex; justify-content:space-between; align-items:center; background:rgba(22,24,28,0.88); border:1px solid rgba(217,119,6,0.35); border-radius:10px; padding:8px 14px; font-size:12px; }",
      "  .hud strong { color:#f59e0b; font-family:monospace; }",
      "  input[type=range] { accent-color:#6cabdd; }",
      "  canvas { display:block; width:100vw; height:100vh; }",
      "</style>",
      "</head>",
      "<body>",
      "<div class='hud'>",
      "  <div><strong>ORBITAL MECHANICS</strong> · Keplerian Simulation</div>",
      "  <div style='display:flex;align-items:center;gap:10px;'>",
      "    <span>Time Warp: <strong id='spdTxt'>1.0x</strong></span>",
      "    <input id='spd' type='range' min='0.2' max='4' step='0.2' value='1'>",
      "  </div>",
      "</div>",
      "<canvas id='c'></canvas>",
      "<script>",
      "  const c = document.getElementById('c'), ctx = c.getContext('2d');",
      "  function resize(){ c.width = innerWidth; c.height = innerHeight; }",
      "  addEventListener('resize', resize); resize();",
      "  const bodies = [",
      "    { name:'Mercury', r:52, size:4, speed:0.032, color:'#a1a1aa', a:0.4 },",
      "    { name:'Venus', r:84, size:6, speed:0.022, color:'#fbbf24', a:1.8 },",
      "    { name:'Earth', r:122, size:7, speed:0.016, color:'#6cabdd', a:3.1 },",
      "    { name:'Mars', r:162, size:5.5, speed:0.012, color:'#ef4444', a:5.0 },",
      "    { name:'Jupiter', r:220, size:13, speed:0.007, color:'#f59e0b', a:0.9 }",
      "  ];",
      "  let mult = 1;",
      "  document.getElementById('spd').oninput = e => { mult = +e.target.value; document.getElementById('spdTxt').textContent = mult.toFixed(1)+'x'; };",
      "  function loop(){",
      "    ctx.fillStyle = 'rgba(9,10,13,0.28)'; ctx.fillRect(0,0,c.width,c.height);",
      "    const cx = c.width/2, cy = c.height/2;",
      "    const sunG = ctx.createRadialGradient(cx,cy,4,cx,cy,34);",
      "    sunG.addColorStop(0,'#fffbeb'); sunG.addColorStop(0.5,'#f59e0b'); sunG.addColorStop(1,'transparent');",
      "    ctx.fillStyle = sunG; ctx.beginPath(); ctx.arc(cx,cy,34,0,Math.PI*2); ctx.fill();",
      "    bodies.forEach(b => {",
      "      b.a += b.speed * mult;",
      "      const x = cx + Math.cos(b.a)*b.r, y = cy + Math.sin(b.a)*b.r*0.86;",
      "      ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.ellipse(cx,cy,b.r,b.r*0.86,0,0,Math.PI*2); ctx.stroke();",
      "      ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(x,y,b.size,0,Math.PI*2); ctx.fill();",
      "      ctx.fillStyle = '#a1a1aa'; ctx.font = '11px monospace'; ctx.fillText(b.name, x+b.size+5, y+4);",
      "    });",
      "    requestAnimationFrame(loop);",
      "  }",
      "  loop();",
      "<\/script>",
      "</body>",
      "</html>"
    ].join("\n");
  } else if (/kanban|todo|task|board|project/.test(low)) {
    appLabel = "Interactive Kanban Project Board";
    htmlBundle = [
      "<!DOCTYPE html>",
      "<html lang='en'>",
      "<head>",
      "<meta charset='UTF-8'>",
      "<title>180 Kanban Board</title>",
      "<style>",
      "  * { box-sizing:border-box; margin:0; padding:0; }",
      "  body { background:#0c0d0f; color:#f4f4f5; font-family:system-ui,sans-serif; padding:18px; }",
      "  .top { display:flex; gap:8px; margin-bottom:16px; }",
      "  input { flex:1; padding:9px 12px; border-radius:8px; border:1px solid rgba(217,119,6,0.4); background:#16181c; color:#fff; }",
      "  button { padding:9px 14px; border-radius:8px; border:none; background:#d97706; color:#fff; font-weight:700; cursor:pointer; }",
      "  .cols { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; }",
      "  .col { background:#16181c; border:1px solid rgba(217,119,6,0.28); border-radius:10px; padding:12px; min-height:240px; }",
      "  .col h2 { font-size:12px; text-transform:uppercase; color:#f59e0b; margin-bottom:10px; font-family:monospace; }",
      "  .card { background:#0e0f12; border:1px solid rgba(108,171,221,0.3); border-radius:8px; padding:9px 10px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; font-size:12.5px; }",
      "  .move { background:#1d2026; color:#6cabdd; padding:3px 7px; font-size:11px; border-radius:5px; }",
      "</style>",
      "</head>",
      "<body>",
      "<form class='top' id='f'><input id='inp' placeholder='Add task to Backlog...'><button>Add</button></form>",
      "<div class='cols'>",
      "  <div class='col'><h2>Backlog</h2><div id='c0'></div></div>",
      "  <div class='col'><h2>In Progress</h2><div id='c1'></div></div>",
      "  <div class='col'><h2>Done</h2><div id='c2'></div></div>",
      "</div>",
      "<script>",
      "  let items = [{t:'Architect UltraCode 27.1.2 engine',s:2},{t:'Verify Cramer Rule linear systems',s:1},{t:'Deploy release 27.1.2',s:0}];",
      "  function render(){",
      "    [0,1,2].forEach(col => {",
      "      document.getElementById('c'+col).innerHTML = items.map((it,idx)=> it.s!==col ? '' :",
      "        `<div class='card'><span>${it.t}</span><button class='move' onclick='advance(${idx})'>${col<2?'→':'↺'}</button></div>`).join('');",
      "    });",
      "  }",
      "  window.advance = i => { items[i].s = (items[i].s + 1) % 3; render(); };",
      "  document.getElementById('f').onsubmit = e => { e.preventDefault(); const v=document.getElementById('inp').value.trim(); if(v){ items.unshift({t:v,s:0}); document.getElementById('inp').value=''; render(); } };",
      "  render();",
      "<\/script>",
      "</body>",
      "</html>"
    ].join("\n");
  } else {
    appLabel = "Neon Space Defender Arcade (Canvas + Web Audio)";
    htmlBundle = [
      "<!DOCTYPE html>",
      "<html lang='en'>",
      "<head>",
      "<meta charset='UTF-8'>",
      "<title>Neon Space Defender</title>",
      "<style>",
      "  * { box-sizing:border-box; margin:0; padding:0; }",
      "  body { background:#090a0d; color:#f4f4f5; font-family:monospace; overflow:hidden; user-select:none; }",
      "  .hud { position:fixed; top:10px; left:14px; right:14px; display:flex; justify-content:space-between; font-size:13px; pointer-events:none; }",
      "  .hud span strong { color:#f59e0b; }",
      "  canvas { display:block; width:100vw; height:100vh; cursor:crosshair; }",
      "</style>",
      "</head>",
      "<body>",
      "<div class='hud'>",
      "  <span>SCORE: <strong id='sc'>0</strong></span>",
      "  <span>MOVE: MOUSE / ARROWS · FIRE: CLICK / SPACE</span>",
      "  <span>SHIELD: <strong id='hp'>100%</strong></span>",
      "</div>",
      "<canvas id='g'></canvas>",
      "<script>",
      "  const c = document.getElementById('g'), ctx = c.getContext('2d');",
      "  function fit(){ c.width = innerWidth; c.height = innerHeight; }",
      "  addEventListener('resize', fit); fit();",
      "  let score = 0, hp = 100, ship = { x: c.width/2, y: c.height - 46 };",
      "  let bullets = [], enemies = [], particles = [], stars = Array.from({length:55},()=>({x:Math.random()*c.width,y:Math.random()*c.height,s:1+Math.random()*2}));",
      "  function beep(freq, dur){ try{ const a=new (window.AudioContext||window.webkitAudioContext)(), o=a.createOscillator(), g=a.createGain(); o.type='sawtooth'; o.frequency.value=freq; g.gain.value=0.05; o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime+dur); }catch(e){} }",
      "  function shoot(){ bullets.push({x:ship.x, y:ship.y-14, vy:-9}); beep(620, 0.06); }",
      "  addEventListener('mousemove', e => { ship.x = e.clientX; });",
      "  addEventListener('mousedown', shoot);",
      "  addEventListener('keydown', e => { if(e.key==='ArrowLeft') ship.x-=24; if(e.key==='ArrowRight') ship.x+=24; if(e.key===' ') shoot(); });",
      "  setInterval(()=>{ if(hp>0) enemies.push({x:30+Math.random()*(c.width-60), y:-20, vy:2+Math.random()*2.4, r:15}); }, 750);",
      "  function boom(x,y,col){ for(let i=0;i<14;i++) particles.push({x,y,vx:(Math.random()-0.5)*7,vy:(Math.random()-0.5)*7,life:24,col}); }",
      "  function frame(){",
      "    ctx.fillStyle = '#090a0d'; ctx.fillRect(0,0,c.width,c.height);",
      "    ctx.fillStyle = 'rgba(255,255,255,0.35)'; stars.forEach(s=>{ s.y+=s.s; if(s.y>c.height) s.y=0; ctx.fillRect(s.x,s.y,2,2); });",
      "    if(hp <= 0){",
      "      ctx.fillStyle='#f59e0b'; ctx.font='bold 24px monospace'; ctx.textAlign='center';",
      "      ctx.fillText('GAME OVER · FINAL SCORE: '+score, c.width/2, c.height/2);",
      "      ctx.font='14px monospace'; ctx.fillStyle='#6cabdd'; ctx.fillText('Click anywhere to restart', c.width/2, c.height/2+32);",
      "      c.onclick = ()=>{ score=0; hp=100; enemies=[]; bullets=[]; document.getElementById('sc').textContent=0; document.getElementById('hp').textContent='100%'; };",
      "      requestAnimationFrame(frame); return;",
      "    }",
      "    ship.x = Math.max(20, Math.min(c.width-20, ship.x));",
      "    ctx.fillStyle='#6cabdd'; ctx.beginPath(); ctx.moveTo(ship.x,ship.y-16); ctx.lineTo(ship.x-15,ship.y+12); ctx.lineTo(ship.x+15,ship.y+12); ctx.closePath(); ctx.fill();",
      "    bullets.forEach(b=>{ b.y+=b.vy; ctx.fillStyle='#f59e0b'; ctx.fillRect(b.x-2,b.y,4,11); });",
      "    bullets = bullets.filter(b=>b.y>-20);",
      "    enemies.forEach(en=>{",
      "      en.y += en.vy;",
      "      ctx.strokeStyle='#ef4444'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(en.x,en.y,en.r,0,Math.PI*2); ctx.stroke();",
      "      bullets.forEach(b=>{ if(Math.hypot(b.x-en.x,b.y-en.y)<en.r+4){ en.dead=true; b.y=-99; score+=100; document.getElementById('sc').textContent=score; boom(en.x,en.y,'#f59e0b'); beep(180,0.09); } });",
      "      if(en.y > c.height){ en.dead=true; hp=Math.max(0,hp-20); document.getElementById('hp').textContent=hp+'%'; boom(en.x,c.height-10,'#ef4444'); }",
      "    });",
      "    enemies = enemies.filter(en=>!en.dead);",
      "    particles.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.life--; ctx.fillStyle=p.col; ctx.fillRect(p.x,p.y,3,3); });",
      "    particles = particles.filter(p=>p.life>0);",
      "    requestAnimationFrame(frame);",
      "  }",
      "  frame();",
      "<\/script>",
      "</body>",
      "</html>"
    ].join("\n");
  }

  var lineCount = htmlBundle.split("\n").length;
  return {
    kind: "ultracode",
    badge: "Blue Engine 27.1.2 · UltraCode (" + lineCount + " lines)",
    title: appLabel,
    body: "Complete standalone HTML5 + CSS3 + ES6 JavaScript bundle (" + lineCount + " lines, zero external dependencies).",
    codeSnippet: htmlBundle,
    lineCount: lineCount
  };
}
/* =========================================================
   5. CONVERSATION, SHUFFLED QUIZ, STRICT KNOWLEDGE GATE &
      NEUTRAL COMPARISON ENGINE (27.1.2)
   ========================================================= */
function shuffleQuizItem(qObj) {
  var correctText = qObj.opts[qObj.ans];
  var copy = qObj.opts.slice();
  for (var i = copy.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return { q: qObj.q, opts: copy, ans: copy.indexOf(correctText) };
}

function tryWritingStudio(rawInput, lastTurn, effort) {
  var raw = String(rawInput || "").trim();

  var sumMatch = raw.match(/^\/?(?:summarize|tldr)\s*[:\s]*(.*)$/i);
  if (sumMatch) {
    var sourceTxt = (sumMatch[1] || "").trim() || (lastTurn && lastTurn.ai ? lastTurn.ai.body : "");
    if (!sourceTxt) {
      return { kind: "chat", badge: "Blue Engine 27.1.2", title: "Nothing to Summarize", body: "Paste text after /summarize or ask a question first." };
    }
    var sentences = sourceTxt.split(/(?<=[.!?])\s+/).map(function(s) { return s.trim(); }).filter(Boolean);
    var limit = effort === "low" ? 2 : (effort === "max" ? 6 : 4);
    var bullets = sentences.slice(0, limit).map(function(s) { return "• " + s; }).join("\n");
    return {
      kind: "chat",
      badge: "Blue Engine 27.1.2 · Summary (" + effort + ")",
      title: "Summary (" + Math.min(limit, sentences.length) + " Key Points)",
      body: bullets || ("• " + sourceTxt),
      chips: new Array("Explain that simpler", "Turn that into pros and cons")
    };
  }

  var eliMatch = raw.match(/^\/?(?:eli5|explain\s+(?:like\s+i'?m\s+5|simpler|simply))\s*[:\s]*(.*)$/i);
  if (eliMatch) {
    var target = (eliMatch[1] || "").trim() || (lastTurn && lastTurn.ai ? (lastTurn.ai.title + ": " + lastTurn.ai.body) : "");
    if (target) {
      var firstSent = target.split(/(?<=[.!?])\s+/)[0] || target;
      return {
        kind: "chat",
        badge: "Blue Engine 27.1.2 · Plain English",
        title: "Simple Breakdown",
        body: "In plain words: " + firstSent,
        chips: new Array("Summarize in 3 bullets", "/quiz Marvel")
      };
    }
  }

  var pcMatch = raw.match(/^\/?(?:procon|pros\s+and\s+cons(?:\s+of)?|turn\s+that\s+into\s+pros\s+and\s+cons)\s*[:\s]*(.*)$/i);
  if (pcMatch) {
    var topic = (pcMatch[1] || "").trim() || (lastTurn && lastTurn.ai ? lastTurn.ai.title : "This Topic");
    var rows = new Array(
      new Array("Speed & Execution", "Immediate deterministic evaluation directly in the browser.", "Complex open-ended generation scales best with High/Max effort or an API key."),
      new Array("Privacy", "Zero-tracking local session storage.", "Cloud model access requires providing your own key.")
    );
    if (effort === "high" || effort === "max") {
      rows.push(new Array("Extensibility", "Supports full HTML5/CSS3/JS UltraCode app synthesis.", "Requires modern browser standards for Canvas and Web Audio."));
    }
    return {
      kind: "compare",
      badge: "Blue Engine 27.1.2 · Trade-Offs",
      title: "Pros & Cons: " + topic,
      body: "Objective trade-off breakdown for " + topic + ".",
      table: { headers: new Array("Factor", "Pros", "Cons"), rows: rows }
    };
  }

  return null;
}

function tryConversation(rawInput, lastTurn, effort) {
  var low = String(rawInput || "").trim().toLowerCase().replace(/[!?.,]+$/g, "").trim();

  if (/^(?:hi|hello|hey|yo|sup|greetings|good\s+(?:morning|afternoon|evening)|how\s+are\s+you|what's\s+up)$/.test(low)) {
    return {
      kind: "chat",
      badge: "Blue Engine 27.1.2",
      title: "180 AI Ready",
      body: "Hey! Ready whenever you are. Pick Low, Medium, High, or Max effort on the bar below, or switch on UltraCode to generate complete interactive apps.",
      chips: new Array("Erling Haaland vs Kylian Mbappe", "/quiz Marvel", "plot sin(x), cos(x), 0.2x^2")
    };
  }

  if (/^(?:who\s+are\s+you|what\s+are\s+you|who\s+made\s+you|what\s+can\s+you\s+do|help)$/.test(low)) {
    return {
      kind: "chat",
      badge: "180 Digital, Co. · 27.1.2",
      title: "180 AI — Blue Engine 27.1.2",
      body: "Built by 180 Digital, Co. Use Low or Medium effort for fast answers, High or Max effort for Cramer's Rule systems, multi-step calculus proofs, and neutral side-by-side comparisons, or UltraCode to build full HTML5/CSS3/JS applications.",
      chips: new Array("solve 2x + y = 10, x - y = 2", "derivative of 3x^3 - 4x + 5", "/book Project Hail Mary")
    };
  }

  if (/^(?:thanks|thank\s+you|thx|ty|awesome|nice|cool|great\s+job|love\s+it)$/.test(low)) {
    return {
      kind: "chat",
      badge: "Blue Engine 27.1.2",
      title: "You're Welcome",
      body: "Anytime! Let me know what you want to build, solve, or look up next."
    };
  }

  if (lastTurn && lastTurn.ai && /^(?:key\s+trade-?offs|explain\s+more|go\s+deeper|why)$/.test(low)) {
    return {
      kind: "chat",
      badge: "Blue Engine 27.1.2 · Follow-Up",
      title: "More on " + lastTurn.ai.title,
      body: lastTurn.ai.body,
      chips: new Array("Summarize in 3 bullets", "Turn that into pros and cons")
    };
  }

  return null;
}

async function buildQuizCard(rawInput, effort) {
  var m = String(rawInput || "").trim().match(/^\/?quiz\s*(.*)$/i);
  if (!m) return null;
  var topic = (m[1] || "general science").trim();
  var low = topic.toLowerCase();
  var rawBank = null;

  if (/^marvel(?:\s+comics|\s+studios|\s+cinematic\s+universe|\s+universe)?$/.test(low)) {
    topic = "Marvel Comics & MCU";
    rawBank = new Array(
      { q: "In what year was Marvel Comics founded as Timely Comics?", opts: new Array("1939", "1954", "1962", "1929"), ans: 0 },
      { q: "Which film launched the Marvel Cinematic Universe in 2008?", opts: new Array("Iron Man", "The Incredible Hulk", "Thor", "Captain America: The First Avenger"), ans: 0 },
      { q: "What fictional metal forms Captain America's circular shield?", opts: new Array("Vibranium", "Adamantium", "Uru", "Promethium"), ans: 0 },
      { q: "Who co-created Spider-Man alongside Stan Lee in 1962?", opts: new Array("Steve Ditko", "Jack Kirby", "John Romita Sr.", "Todd McFarlane"), ans: 0 }
    );
  } else if (/man\s*city|manchester\s+city|premier\s+league|football|soccer/.test(low)) {
    topic = "Manchester City & Football";
    rawBank = new Array(
      { q: "In which season did Manchester City win the Continental Treble?", opts: new Array("2022–23", "2018–19", "2020–21", "2011–12"), ans: 0 },
      { q: "What is the name of Manchester City's home stadium?", opts: new Array("Etihad Stadium", "Old Trafford", "Anfield", "Stamford Bridge"), ans: 0 },
      { q: "Which striker set the single-season Premier League goal record with 36 goals?", opts: new Array("Erling Haaland", "Sergio Agüero", "Kevin De Bruyne", "Phil Foden"), ans: 0 },
      { q: "Who scored the 93:20 title-winning goal against QPR in May 2012?", opts: new Array("Sergio Agüero", "Edin Džeko", "Yaya Touré", "David Silva"), ans: 0 }
    );
  } else {
    var prof = await fetchStrictEntity(topic, effort);
    if (prof) {
      rawBank = new Array(
        { q: "Which statement accurately describes " + prof.title + "?", opts: new Array(prof.overview, "A fictional concept invented in 2099.", "A synthetic element with atomic number 142.", "An extinct deep-sea jellyfish."), ans: 0 },
        { q: "How is " + prof.title + " classified?", opts: new Array(prof.category, "Subatomic Particle", "Lunar Crater", "Ancient Coin"), ans: 0 },
        { q: "Which verified detail applies to " + prof.title + "?", opts: new Array(prof.details, "It orbits Alpha Centauri every 12 days.", "It was discovered on Mars.", "It has zero rest mass."), ans: 0 }
      );
      topic = prof.title;
    }
  }

  if (!rawBank) {
    rawBank = new Array(
      { q: "What is the speed of light in a vacuum?", opts: new Array("299,792,458 m/s", "150,000,000 m/s", "343 m/s", "9.81 m/s²"), ans: 0 },
      { q: "What is the derivative of f(x) = 3x³ − 4x + 5?", opts: new Array("9x² − 4", "3x² − 4", "9x³ − 4x", "6x² − 4"), ans: 0 },
      { q: "Which Japanese art repairs pottery with gold lacquer?", opts: new Array("Kintsugi", "Origami", "Ikebana", "Ukiyo-e"), ans: 0 }
    );
  }

  var qCount = effort === "low" ? 2 : (effort === "max" ? rawBank.length : 3);
  return {
    kind: "quiz",
    badge: "Blue Engine 27.1.2 · Quiz (" + effort + ")",
    title: "Quiz: " + topic,
    body: "Click an option below to check your answer.",
    quizItems: rawBank.slice(0, qCount).map(shuffleQuizItem)
  };
}

function extractCoreSubject(rawQuery) {
  return String(rawQuery || "")
    .replace(/^(?:who\s+is|who\s+was|what\s+is|what\s+are|what\s+was|where\s+is|when\s+was|tell\s+me\s+about|explain)\s+/i, "")
    .replace(/[?!.]+$/g, "").trim();
}

function isRelevantEntityMatch(querySubject, candidateTitle, candidateExtract) {
  var stopWords = new Set(new Array("the", "a", "an", "of", "in", "on", "at", "to", "for", "and", "or", "is", "was", "are", "with", "by", "from"));
  var qTokens = querySubject.toLowerCase().split(/[^a-z0-9]+/).filter(function(w) { return w.length >= 2 && !stopWords.has(w); });
  if (!qTokens.length) return false;
  var titleLow = String(candidateTitle || "").toLowerCase();
  var extractLow = String(candidateExtract || "").toLowerCase();
  var titleHits = 0, bodyHits = 0;
  qTokens.forEach(function(tok) {
    if (titleLow.indexOf(tok) !== -1) titleHits++;
    if (extractLow.indexOf(tok) !== -1) bodyHits++;
  });
  return (titleHits / qTokens.length) >= 0.5 || (bodyHits === qTokens.length && qTokens.length >= 1);
}

async function fetchStrictEntity(rawQuery, effort) {
  var subject = extractCoreSubject(rawQuery);
  if (!subject || subject.length < 2) return null;
  var isDeep = effort === "high" || effort === "max";

  var searchUrl = u(["en", "wikipedia", "org"], ["w", "api.php"]) + "?action=query&list=search&srsearch=" + encodeURIComponent(subject) + "&srlimit=5&format=json&origin=*";
  var sData = await fetchJsonSafe(searchUrl, 3800);
  var hits = (sData && sData.query && Array.isArray(sData.query.search)) ? sData.query.search : new Array();

  for (var i = 0; i < hits.length; i++) {
    var hit = hits[i];
    if (!hit || !hit.title) continue;
    var sumUrl = u(["en", "wikipedia", "org"], ["api", "rest_v1", "page", "summary", encodeURIComponent(hit.title.replace(/ /g, "_"))]);
    var sumData = await fetchJsonSafe(sumUrl, 3400);
    if (!sumData || sumData.type === "disambiguation") continue;
    var title = sumData.title || hit.title;
    var extract = sumData.extract || String(hit.snippet || "").replace(/<[^>]+>/g, "");
    if (!extract || !isRelevantEntityMatch(subject, title, extract)) continue;

    var desc = sumData.description || "Verified Topic";
    var sentences = extract.split(/(?<=[.!?])\s+/).filter(Boolean);
    var relatedTitles = hits.slice(1, 4).map(function(h) { return h.title; }).filter(Boolean);

    return {
      title: title,
      category: desc.charAt(0).toUpperCase() + desc.slice(1),
      overview: sentences[0] || extract,
      details: sentences[1] || sentences[0] || "—",
      background: sentences[2] || "Verified encyclopedia record.",
      extended: isDeep ? (sentences.slice(0, 4).join(" ")) : (sentences.slice(0, 2).join(" ")),
      related: relatedTitles,
      url: (sumData.content_urls && sumData.content_urls.desktop) ? sumData.content_urls.desktop.page : u(["en", "wikipedia", "org"], ["wiki", encodeURIComponent(title.replace(/ /g, "_"))])
    };
  }
  return null;
}

/* Strictly Neutral Comparison Engine — Never Declares a Winner */
async function buildComparisonCard(rawInput, effort) {
  var q = String(rawInput || "").trim().replace(/[?.]+$/g, "");
  if (!/\b(?:vs\.?|versus)\b/i.test(q)) return null;
  var parts = q.replace(/^compare\s+/i, "").split(/\s+(?:vs\.?|versus)\s+/i);
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return null;

  var pair = await Promise.all(new Array(fetchStrictEntity(parts[0], effort), fetchStrictEntity(parts[1], effort)));
  if (!pair[0] || !pair[1]) return null;
  var isDeep = effort === "high" || effort === "max";

  var rows = new Array(
    new Array("Overview", pair[0].overview, pair[1].overview),
    new Array("Classification", pair[0].category, pair[1].category),
    new Array("Key Context", pair[0].details, pair[1].details)
  );

  if (isDeep) {
    rows.push(new Array("Additional Background", pair[0].background, pair[1].background));
    rows.push(new Array("Related Topics", pair[0].related.join(", ") || "—", pair[1].related.join(", ") || "—"));
  }

  return {
    kind: "compare",
    badge: "Blue Engine 27.1.2 · Neutral Comparison (" + effort + ")",
    title: pair[0].title + " vs. " + pair[1].title,
    body: "Objective, balanced side-by-side comparison of " + pair[0].title + " and " + pair[1].title + " without declaring a preference or winner.",
    steps: effort === "max" ? new Array(
      "Resolved primary subject A: " + pair[0].title + " (" + pair[0].category + ")",
      "Resolved primary subject B: " + pair[1].title + " (" + pair[1].category + ")",
      "Aligned factual attributes neutrally across both entities"
    ) : null,
    table: { headers: new Array("Attribute", pair[0].title, pair[1].title), rows: rows },
    sources: new Array(
      { title: pair[0].title + " — Wikipedia", url: pair[0].url },
      { title: pair[1].title + " — Wikipedia", url: pair[1].url }
    )
  };
}

async function tryBookOrPaperOrWeather(rawInput) {
  var raw = String(rawInput || "").trim();

  var bMatch = raw.match(/^\/?book\s+(.+)$/i);
  if (bMatch) {
    var bData = await fetchJsonSafe(u(["openlibrary", "org"], ["search.json"]) + "?q=" + encodeURIComponent(bMatch[1].trim()) + "&limit=4", 4000);
    if (bData && Array.isArray(bData.docs) && bData.docs.length) {
      return {
        kind: "compare",
        badge: "Blue Engine 27.1.2 · OpenLibrary",
        title: "Books: “" + bMatch[1].trim() + "”",
        body: "Matched records from OpenLibrary.",
        table: {
          headers: new Array("Title", "Author", "First Published"),
          rows: bData.docs.map(function(d) {
            return new Array(d.title || "Untitled", Array.isArray(d.author_name) ? d.author_name[0] : "—", String(d.first_publish_year || "—"));
          })
        }
      };
    }
  }

  var pMatch = raw.match(/^\/?paper\s+(.+)$/i);
  if (pMatch) {
    var xmlText = await fetchTextSafe(u(["export", "arxiv", "org"], ["api", "query"]) + "?search_query=all:" + encodeURIComponent(pMatch[1].trim()) + "&start=0&max_results=4", 4200);
    if (xmlText && typeof DOMParser !== "undefined") {
      var doc = new DOMParser().parseFromString(xmlText, "text/xml");
      var entries = Array.from(doc.querySelectorAll("entry"));
      if (entries.length) {
        return {
          kind: "compare",
          badge: "Blue Engine 27.1.2 · arXiv",
          title: "Papers: “" + pMatch[1].trim() + "”",
          body: "Research preprints from arXiv.",
          table: {
            headers: new Array("Title", "Authors", "Year"),
            rows: entries.map(function(ent) {
              var tEl = ent.querySelector("title"), pEl = ent.querySelector("published"), aEls = Array.from(ent.querySelectorAll("author name"));
              return new Array(tEl ? tEl.textContent.replace(/\s+/g, " ").trim() : "Paper", aEls.slice(0, 2).map(function(a) { return a.textContent.trim(); }).join(", ") || "arXiv", pEl ? pEl.textContent.slice(0, 4) : "—");
            })
          }
        };
      }
    }
  }

  var wMatch = raw.match(/^(?:weather|forecast)\s+(?:in|for|at)\s+(.+?)\??$/i);
  if (wMatch) {
    var geo = await fetchJsonSafe(u(["geocoding-api", "open-meteo", "com"], ["v1", "search"]) + "?name=" + encodeURIComponent(wMatch[1].trim()) + "&count=1&language=en&format=json", 3500);
    if (geo && geo.results && geo.results.length) {
      var loc = geo.results[0];
      var w = await fetchJsonSafe(u(["api", "open-meteo", "com"], ["v1", "forecast"]) + "?latitude=" + loc.latitude + "&longitude=" + loc.longitude + "&current=temperature_2m,relative_humidity_2m,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph", 3500);
      if (w && w.current) {
        return {
          kind: "fact",
          badge: "Blue Engine 27.1.2 · Weather",
          title: loc.name + (loc.country ? " (" + loc.country + ")" : "") + ": " + Math.round(w.current.temperature_2m) + "°F",
          body: "Humidity: " + w.current.relative_humidity_2m + "% · Wind: " + Math.round(w.current.wind_speed_10m) + " mph."
        };
      }
    }
  }

  return null;
}

async function tryByokCloudApi(promptText, effort) {
  var apiKey = "";
  try { apiKey = (sessionStorage.getItem(BYOK_SESSION_27) || "").trim(); } catch (e) {}
  if (!apiKey) return null;

  var depthDirective = appState.ultraCode
    ? "ULTRA-CODE MODE ENABLED: Write a complete, self-contained, multi-hundred-line HTML5 + CSS3 + Vanilla JS single-file application with full interactivity, styling, and zero TODO placeholders."
    : (effort === "max"
      ? "MAX EFFORT MODE: Provide an exhaustive, deeply structured, balanced analysis with step-by-step reasoning, edge cases, and concrete examples. When comparing entities, stay strictly objective and never declare a winner."
      : (effort === "high"
        ? "HIGH EFFORT MODE: Provide a thorough, multi-step explanation with clear structure."
        : (effort === "low" ? "LOW EFFORT MODE: Answer concisely in 1–2 direct sentences." : "Provide a clear, balanced response.")));

  var fullPrompt = "You are 180 AI (Release 27.1.2, Blue Engine) by 180 Digital, Co.\n" + depthDirective + "\n\nUser: " + promptText;

  try {
    if (apiKey.startsWith("AIza")) {
      var gRes = await fetch("https://googleapis.com" + encodeURIComponent(apiKey), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: new Array({ parts: new Array({ text: fullPrompt }) }) })
      });
      if (gRes.ok) {
        var gJson = await gRes.json();
        var gText = gJson && gJson.candidates && gJson.candidates[0] && gJson.candidates[0].content && gJson.candidates[0].content.parts && gJson.candidates[0].content.parts[0] && gJson.candidates[0].content.parts[0].text;
        if (gText) return { kind: "byok", badge: "Blue Engine 27.1.2 · Gemini (" + effort + ")", title: "180 AI Response", body: gText.trim() };
      }
    }
    if (apiKey.startsWith("sk-") || apiKey.startsWith("gsk_")) {
      var isGroq = apiKey.startsWith("gsk_");
      var oRes = await fetch(isGroq ? "https://groq.com" : "https://openai.com", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + apiKey },
        body: JSON.stringify({
          model: isGroq ? "llama-3.3-70b-versatile" : "gpt-4o-mini",
          max_tokens: (appState.ultraCode || effort === "max") ? 4096 : (effort === "high" ? 2048 : 1024),
          messages: new Array({ role: "user", content: fullPrompt })
        })
      });
      if (oRes.ok) {
        var oJson = await oRes.json();
        var oText = oJson && oJson.choices && oJson.choices[0] && oJson.choices[0].message && oJson.choices[0].message.content;
        if (oText) return { kind: "byok", badge: (isGroq ? "Groq" : "OpenAI") + " · 27.1.2 (" + effort + ")", title: "180 AI Response", body: oText.trim() };
      }
    }
  } catch (e) {}
  return null;
}

async function generateResponse27(rawPrompt) {
  var prompt = String(rawPrompt || "").trim();
  var effort = appState.effort || "medium";
  var activeT = getActiveThread();
  var lastTurn = (activeT && activeT.messages.length) ? activeT.messages[activeT.messages.length - 1] : null;

  var ultraHit = buildUltraCodeApp(prompt);
  if (ultraHit) return ultraHit;

  var devHit = tryDeveloperInspector(prompt);
  if (devHit) return devHit;

  var studioHit = tryWritingStudio(prompt, lastTurn, effort);
  if (studioHit) return studioHit;

  var chatHit = tryConversation(prompt, lastTurn, effort);
  if (chatHit) return chatHit;

  var quizHit = await buildQuizCard(prompt, effort);
  if (quizHit) return quizHit;

  var plotHit = buildPlotCard(prompt);
  if (plotHit) return plotHit;

  var mathHit = solveMathAndUnits(prompt, effort);
  if (mathHit) return mathHit;

  var fxHit = await tryCurrencyConversion(prompt);
  if (fxHit) return fxHit;

  var byokHit = await tryByokCloudApi(prompt, effort);
  if (byokHit) return byokHit;

  var domainHit = await tryBookOrPaperOrWeather(prompt);
  if (domainHit) return domainHit;

  if (/\b(?:vs\.?|versus)\b/i.test(prompt)) {
    var cmpHit = await buildComparisonCard(prompt, effort);
    if (cmpHit) return cmpHit;
  }

  var strictEntity = await fetchStrictEntity(prompt, effort);
  if (strictEntity) {
    return {
      kind: "fact",
      badge: "Blue Engine 27.1.2 · Verified (" + effort + ")",
      title: strictEntity.title,
      body: effort === "low" ? strictEntity.overview : strictEntity.extended,
      steps: effort === "max" ? new Array(
        "Matched entity: " + strictEntity.title + " (" + strictEntity.category + ")",
        "Verified against primary encyclopedia summary",
        strictEntity.related.length ? ("Related topics: " + strictEntity.related.join(", ")) : "No secondary branches required"
      ) : null,
      sources: new Array({ title: strictEntity.title + " — Wikipedia", url: strictEntity.url }),
      chips: new Array("Summarize in 3 bullets", "Explain that simpler", "/quiz " + strictEntity.title)
    };
  }

  return {
    kind: "unavailable",
    badge: "Blue Engine 27.1.2 · No Match",
    title: "No response is available to that prompt. Sorry!",
    body: "Could not verify a match or calculation for “" + prompt + "”. Try a math/calculus expression, a neutral comparison (X vs Y), /quiz Marvel, UltraCode, or add an API key.",
    chips: new Array("What can you do?", "solve 2x + y = 10, x - y = 2", "derivative of 3x^3 - 4x + 5")
  };
}

/* =========================================================
   6. THREADS, PINNED ITEMS, CUSTOM FAVORITES, FILE ANALYZER & RENDERER
   ========================================================= */
function getActiveThread() {
  return appState.threads.find(function(t) { return t.id === appState.activeThreadId; }) || null;
}

function createThread(title) {
  var id = "t_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
  var t = { id: id, title: title || "New Thread", messages: new Array() };
  appState.threads.unshift(t);
  appState.activeThreadId = id;
  saveAppState();
  return t;
}

function renderSidebarThreadsAndPinned() {
  var listEl = document.getElementById("threadsList");
  if (listEl) {
    if (!appState.threads.length) {
      listEl.className = "sidebar-empty";
      listEl.textContent = "No saved threads";
    } else {
      listEl.className = "";
      listEl.innerHTML = appState.threads.map(function(t) {
        var active = t.id === appState.activeThreadId;
        return '<div class="thread-row' + (active ? ' active' : '') + '">' +
          '<button type="button" class="thread-title-btn" data-tid="' + t.id + '">' + escapeHtml(t.title) + '</button>' +
          '<button type="button" class="thread-del-btn" data-del="' + t.id + '">&times;</button>' +
        '</div>';
      }).join("");

      listEl.querySelectorAll(".thread-title-btn").forEach(function(btn) {
        btn.onclick = function() {
          appState.activeThreadId = btn.getAttribute("data-tid");
          saveAppState();
          renderWorkspace();
          closeMobileDrawer();
        };
      });
      listEl.querySelectorAll(".thread-del-btn").forEach(function(btn) {
        btn.onclick = function(e) {
          e.stopPropagation();
          var delId = btn.getAttribute("data-del");
          appState.threads = appState.threads.filter(function(t) { return t.id !== delId; });
          if (appState.activeThreadId === delId) {
            appState.activeThreadId = appState.threads.length ? appState.threads[0].id : null;
          }
          saveAppState();
          renderWorkspace();
        };
      });
    }
  }

  var pinEl = document.getElementById("pinnedList");
  if (pinEl) {
    if (!Array.isArray(appState.pinned) || !appState.pinned.length) {
      pinEl.className = "sidebar-empty";
      pinEl.textContent = "No pinned items";
    } else {
      pinEl.className = "";
      pinEl.innerHTML = appState.pinned.map(function(p, idx) {
        return '<div class="thread-row">' +
          '<button type="button" class="thread-title-btn pin-run-btn" data-q="' + escapeHtml(p) + '">★ ' + escapeHtml(p) + '</button>' +
          '<button type="button" class="thread-del-btn pin-del-btn" data-idx="' + idx + '">&times;</button>' +
        '</div>';
      }).join("");

      pinEl.querySelectorAll(".pin-run-btn").forEach(function(btn) {
        btn.onclick = function() { submitUserPrompt(btn.getAttribute("data-q")); };
      });
      pinEl.querySelectorAll(".pin-del-btn").forEach(function(btn) {
        btn.onclick = function() {
          appState.pinned.splice(parseInt(btn.getAttribute("data-idx"), 10), 1);
          saveAppState();
          renderSidebarThreadsAndPinned();
        };
      });
    }
  }
}

function renderCustomFavorites() {
  var grid = document.getElementById("favoritesGrid");
  if (!grid) return;
  grid.querySelectorAll(".custom-fav-tile").forEach(function(el) { el.remove(); });
  (appState.customFavs || new Array()).forEach(function(fav) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fav-tile custom-fav-tile";
    btn.innerHTML = '<span class="fav-badge">★</span><span class="fav-label">' + escapeHtml(fav.label) + '</span>';
    btn.onclick = function() { submitUserPrompt(fav.prompt); };
    grid.appendChild(btn);
  });
}

function renderWorkspace() {
  renderSidebarThreadsAndPinned();
  renderCustomFavorites();
  var active = getActiveThread();
  var titleBar = document.getElementById("threadTitleBar");
  var messagesCol = document.getElementById("messagesCol");
  var feedScroll = document.getElementById("feedScroll");

  if (!active || !active.messages.length) {
    document.body.classList.add("is-empty");
    if (titleBar) titleBar.textContent = "180 AI";
    if (messagesCol) messagesCol.innerHTML = "";
    return;
  }

  document.body.classList.remove("is-empty");
  if (titleBar) titleBar.textContent = active.title;

  var pendingPlots = new Array();

  messagesCol.innerHTML = active.messages.map(function(turn, idx) {
    var ai = turn.ai || {};

    var stepsHtml = (Array.isArray(ai.steps) && ai.steps.length)
      ? '<div class="reasoning-box">' +
          '<strong style="font-size:11px;color:var(--kintsugi-seam-bright);">STEP-BY-STEP TRACE</strong>' +
          ai.steps.map(function(s) { return '<div>• ' + escapeHtml(s) + '</div>'; }).join("") +
        '</div>'
      : "";

    var tableHtml = "";
    if (ai.table && Array.isArray(ai.table.headers) && Array.isArray(ai.table.rows)) {
      var ths = ai.table.headers.map(function(h) { return '<th>' + escapeHtml(h) + '</th>'; }).join("");
      var trs = ai.table.rows.map(function(r) {
        return '<tr>' + r.map(function(c) { return '<td>' + escapeHtml(c) + '</td>'; }).join("") + '</tr>';
      }).join("");
      tableHtml = '<table class="helix-table"><thead><tr>' + ths + '</tr></thead><tbody>' + trs + '</tbody></table>';
    }

    var extraHtml = ai.extraHtml || "";
    if (ai.plotSpec) pendingPlots.push(ai.plotSpec);

    var codeHtml = "";
    if (ai.codeSnippet) {
      if (ai.kind === "ultracode") {
        codeHtml =
          '<div class="ultracode-shell">' +
            '<div class="ultracode-toolbar">' +
              '<span style="font-family:\'JetBrains Mono\',monospace;font-size:11px;font-weight:700;color:var(--kintsugi-seam-bright);">' + escapeHtml(ai.title || "UltraCode App") + ' (' + (ai.lineCount || 0) + ' lines)</span>' +
              '<div style="display:flex;gap:6px;">' +
                '<button type="button" class="chip-btn uc-toggle-code-btn">View Code</button>' +
                '<button type="button" class="chip-btn uc-copy-btn" data-idx="' + idx + '">Copy</button>' +
                '<button type="button" class="btn-gold uc-dl-btn" data-idx="' + idx + '">Download .html</button>' +
              '</div>' +
            '</div>' +
            '<iframe class="sandbox-frame uc-preview-frame" sandbox="allow-scripts" srcdoc="' + escapeHtml(ai.codeSnippet) + '"></iframe>' +
            '<pre class="ultracode-pre uc-code-pre" hidden>' + escapeHtml(ai.codeSnippet) + '</pre>' +
          '</div>';
      } else {
        codeHtml = '<pre class="ultracode-pre">' + escapeHtml(ai.codeSnippet) + '</pre>';
      }
    }

    var quizHtml = "";
    if (ai.quizItems && Array.isArray(ai.quizItems)) {
      quizHtml = '<div style="display:flex;flex-direction:column;gap:9px;">' +
        ai.quizItems.map(function(qObj, qIdx) {
          var opts = qObj.opts.map(function(opt, oIdx) {
            return '<button type="button" class="quiz-option-btn" data-correct="' + (oIdx === qObj.ans ? "1" : "0") + '">' + escapeHtml(opt) + '</button>';
          }).join("");
          return '<div style="padding:9px 11px;border-radius:8px;background:var(--surface-input);border:1px solid var(--kintsugi-seam);display:flex;flex-direction:column;gap:5px;">' +
            '<div style="font-weight:600;font-size:12.5px;">' + (qIdx + 1) + '. ' + escapeHtml(qObj.q) + '</div>' +
            opts +
          '</div>';
        }).join("") +
      '</div>';
    }

    var sourcesHtml = (Array.isArray(ai.sources) && ai.sources.length)
      ? '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          ai.sources.map(function(s) {
            return '<a href="' + escapeHtml(s.url) + '" target="_blank" rel="noopener" class="chip-btn" style="text-decoration:none;color:var(--kintsugi-seam-bright);">↗ ' + escapeHtml(s.title) + '</a>';
          }).join("") +
        '</div>'
      : "";

    var chipsHtml = (Array.isArray(ai.chips) && ai.chips.length)
      ? '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          ai.chips.map(function(c) {
            return '<button type="button" class="chip-btn followup-chip" data-q="' + escapeHtml(c) + '">' + escapeHtml(c) + '</button>';
          }).join("") +
        '</div>'
      : "";

    return '<div class="user-bubble">' + escapeHtml(turn.user) + '</div>' +
      '<div class="ai-card">' +
        '<div class="card-meta-row">' +
          '<span>' + escapeHtml(ai.badge || "Blue Engine 27.1.2") + '</span>' +
          '<button type="button" class="chip-btn pin-turn-btn" data-q="' + escapeHtml(turn.user) + '" style="padding:2px 7px;font-size:10px;">★ Pin</button>' +
        '</div>' +
        '<strong style="font-size:15.5px;">' + escapeHtml(ai.title || "Response") + '</strong>' +
        '<div style="font-size:13.5px;color:var(--text-secondary);white-space:pre-wrap;">' + escapeHtml(ai.body || "") + '</div>' +
        stepsHtml + tableHtml + extraHtml + codeHtml + quizHtml + sourcesHtml + chipsHtml +
      '</div>';
  }).join("");

  pendingPlots.forEach(function(spec) { drawPlotCanvas(spec); });

  messagesCol.querySelectorAll(".uc-toggle-code-btn").forEach(function(btn) {
    btn.onclick = function() {
      var shell = btn.closest(".ultracode-shell");
      if (!shell) return;
      var frame = shell.querySelector(".uc-preview-frame");
      var pre = shell.querySelector(".uc-code-pre");
      var showingCode = !pre.hidden;
      pre.hidden = showingCode;
      frame.hidden = !showingCode;
      btn.textContent = showingCode ? "View Code" : "Live Preview";
    };
  });

  messagesCol.querySelectorAll(".uc-copy-btn").forEach(function(btn) {
    btn.onclick = function() {
      var m = active.messages[parseInt(btn.getAttribute("data-idx"), 10)];
      if (m && m.ai && m.ai.codeSnippet) {
        navigator.clipboard.writeText(m.ai.codeSnippet);
        btn.textContent = "Copied";
        setTimeout(function() { btn.textContent = "Copy"; }, 1200);
      }
    };
  });

  messagesCol.querySelectorAll(".uc-dl-btn").forEach(function(btn) {
    btn.onclick = function() {
      var m = active.messages[parseInt(btn.getAttribute("data-idx"), 10)];
      if (m && m.ai && m.ai.codeSnippet) {
        var blob = new Blob([m.ai.codeSnippet], { type: "text/html;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "180-ultracode-27.1.2.html";
        a.click();
      }
    };
  });

  messagesCol.querySelectorAll(".pin-turn-btn").forEach(function(btn) {
    btn.onclick = function() {
      var qStr = btn.getAttribute("data-q");
      if (qStr && appState.pinned.indexOf(qStr) === -1) {
        appState.pinned.unshift(qStr);
        saveAppState();
        renderSidebarThreadsAndPinned();
      }
    };
  });

  messagesCol.querySelectorAll(".quiz-option-btn").forEach(function(btn) {
    btn.onclick = function() {
      var parent = btn.parentElement;
      if (!parent) return;
      parent.querySelectorAll(".quiz-option-btn").forEach(function(sib) {
        sib.disabled = true;
        if (sib.getAttribute("data-correct") === "1") sib.classList.add("correct");
      });
      if (btn.getAttribute("data-correct") !== "1") btn.classList.add("wrong");
    };
  });

  messagesCol.querySelectorAll(".followup-chip").forEach(function(btn) {
    btn.onclick = function() { submitUserPrompt(btn.getAttribute("data-q")); };
  });

  if (feedScroll) feedScroll.scrollTop = feedScroll.scrollHeight;
}

async function submitUserPrompt(rawText) {
  var q = String(rawText || "").trim();
  if (!q) return;
  var active = getActiveThread();
  if (!active) active = createThread(q.slice(0, 34));
  else if (!active.messages.length) active.title = q.slice(0, 34);

  var turn = { user: q, ai: { badge: "Blue Engine 27.1.2", title: q, body: "Running..." } };
  active.messages.push(turn);
  saveAppState();
  renderWorkspace();

  turn.ai = await generateResponse27(q);
  saveAppState();
  renderWorkspace();
}

/* =========================================================
   7. FORM, FAVORITES, FILE ANALYZER, EXPORT .MD & MODALS
   ========================================================= */
var composerForm = document.getElementById("composerForm");
var promptInput = document.getElementById("promptInput");

if (composerForm && promptInput) {
  composerForm.onsubmit = function(e) {
    e.preventDefault();
    var val = promptInput.value.trim();
    if (!val) return;
    promptInput.value = "";
    promptInput.style.height = "auto";
    submitUserPrompt(val);
  };
  promptInput.onkeydown = function(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      composerForm.requestSubmit();
    }
  };
  promptInput.oninput = function() {
    this.style.height = "auto";
    this.style.height = Math.min(this.scrollHeight, 130) + "px";
  };
}

document.querySelectorAll("[data-quick-prompt]").forEach(function(btn) {
  btn.onclick = function() {
    var cmdM = document.getElementById("cmdModal");
    if (cmdM) cmdM.classList.remove("open");
    var eff = btn.getAttribute("data-effort-prompt");
    if (eff) {
      appState.effort = eff;
      syncEffortAndUltraCodeUI();
    }
    submitUserPrompt(btn.getAttribute("data-quick-prompt"));
  };
});

document.querySelectorAll("[data-ultracode-prompt]").forEach(function(btn) {
  btn.onclick = function() {
    var cmdM = document.getElementById("cmdModal");
    if (cmdM) cmdM.classList.remove("open");
    appState.ultraCode = true;
    appState.effort = "max";
    syncEffortAndUltraCodeUI();
    submitUserPrompt(btn.getAttribute("data-ultracode-prompt"));
  };
});

var addFavBtn = document.getElementById("addFavBtn");
if (addFavBtn) {
  addFavBtn.onclick = function() {
    var label = prompt("Favorite shortcut label (e.g. Stocks, Physics):");
    if (!label || !label.trim()) return;
    var p = prompt("Prompt to run when clicked:");
    if (!p || !p.trim()) return;
    if (!Array.isArray(appState.customFavs)) appState.customFavs = new Array();
    appState.customFavs.push({ label: label.trim().slice(0, 14), prompt: p.trim() });
    saveAppState();
    renderCustomFavorites();
  };
}

var analyzeFileTileBtn = document.getElementById("analyzeFileTileBtn");
var attachFooterBtn = document.getElementById("attachFooterBtn");
var analyzeFileInput = document.getElementById("analyzeFileInput");

if (analyzeFileTileBtn && analyzeFileInput) analyzeFileTileBtn.onclick = function() { analyzeFileInput.click(); };
if (attachFooterBtn && analyzeFileInput) attachFooterBtn.onclick = function() { analyzeFileInput.click(); };

if (analyzeFileInput) {
  analyzeFileInput.onchange = function(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(ev) {
      var content = String(ev.target.result || "");
      var lines = content.split(/\r?\n/).filter(Boolean);
      var active = getActiveThread() || createThread("File: " + file.name);
      active.messages.push({
        user: "Analyze file: " + file.name,
        ai: {
          badge: "Blue Engine 27.1.2 · File Inspector",
          title: file.name + " (" + lines.length + " lines · " + content.length.toLocaleString("en-US") + " chars)",
          body: "Preview of first 12 lines:",
          codeSnippet: lines.slice(0, 12).join("\n")
        }
      });
      saveAppState();
      renderWorkspace();
    };
    reader.readAsText(file);
    analyzeFileInput.value = "";
  };
}

var exportMdBtn = document.getElementById("exportMdBtn");
if (exportMdBtn) {
  exportMdBtn.onclick = function() {
    var active = getActiveThread();
    if (!active || !active.messages.length) return;
    var md = "# " + active.title + " (180 AI · 27.1.2)\n\n" +
      active.messages.map(function(m) {
        return "## User\n" + m.user + "\n\n### " + (m.ai.title || "180 AI") + "\n" + (m.ai.body || "");
      }).join("\n\n---\n\n");
    var blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "180-ai-27.1.2-thread.md";
    a.click();
  };
}

var newChatBtn = document.getElementById("newChatBtn");
var brandHomeLink = document.getElementById("brandHomeLink");
if (newChatBtn) newChatBtn.onclick = function() { createThread("New Thread"); renderWorkspace(); closeMobileDrawer(); };
if (brandHomeLink) brandHomeLink.onclick = function(e) { e.preventDefault(); appState.activeThreadId = null; renderWorkspace(); };

var clearAllThreadsBtn = document.getElementById("clearAllThreadsBtn");
if (clearAllThreadsBtn) {
  clearAllThreadsBtn.onclick = function() {
    appState.threads = new Array();
    appState.activeThreadId = null;
    saveAppState();
    renderWorkspace();
  };
}

var themeBtn = document.getElementById("themeBtn");
if (themeBtn) {
  themeBtn.onclick = function() {
    appState.theme = appState.theme === "theme-dark" ? "theme-light" : "theme-dark";
    applyTheme();
    saveAppState();
  };
}

var byokBtn = document.getElementById("byokBtn");
var byokModal = document.getElementById("byokModal");
var closeByokBtn = document.getElementById("closeByokBtn");
var saveByokBtn = document.getElementById("saveByokBtn");
var byokInput = document.getElementById("byokInput");

if (byokBtn && byokModal) {
  byokBtn.onclick = function() {
    try { if (byokInput) byokInput.value = sessionStorage.getItem(BYOK_SESSION_27) || ""; } catch (e) {}
    byokModal.classList.add("open");
  };
}
if (closeByokBtn && byokModal) closeByokBtn.onclick = function() { byokModal.classList.remove("open"); };
if (saveByokBtn && byokModal) {
  saveByokBtn.onclick = function() {
    try { if (byokInput) sessionStorage.setItem(BYOK_SESSION_27, byokInput.value.trim()); } catch (e) {}
    byokModal.classList.remove("open");
  };
}

var openCmdBtn = document.getElementById("openCmdBtn");
var cmdModal = document.getElementById("cmdModal");
var closeCmdBtn = document.getElementById("closeCmdBtn");
if (openCmdBtn && cmdModal) openCmdBtn.onclick = function() { cmdModal.classList.add("open"); };
if (closeCmdBtn && cmdModal) closeCmdBtn.onclick = function() { cmdModal.classList.remove("open"); };

var exportBtn = document.getElementById("exportBtn");
var importBtn = document.getElementById("importBtn");
var importFileInput = document.getElementById("importFileInput");

if (exportBtn) {
  exportBtn.onclick = function() {
    var blob = new Blob([JSON.stringify(appState, null, 2)], { type: "application/json;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "180-ai-27.1.2-backup.180";
    a.click();
  };
}
if (importBtn && importFileInput) importBtn.onclick = function() { importFileInput.click(); };
if (importFileInput) {
  importFileInput.onchange = function(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(ev) {
      try {
        var loaded = JSON.parse(String(ev.target.result || "{}"));
        if (loaded && typeof loaded === "object") {
          Object.assign(appState, loaded);
          saveAppState();
          applyTheme();
          syncEffortAndUltraCodeUI();
          renderWorkspace();
        }
      } catch (err) {}
    };
    reader.readAsText(file);
    importFileInput.value = "";
  };
}

document.addEventListener("keydown", function(e) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (cmdModal) cmdModal.classList.toggle("open");
  }
  if (e.key === "Escape") {
    if (byokModal) byokModal.classList.remove("open");
    if (cmdModal) cmdModal.classList.remove("open");
    closeMobileDrawer();
  }
});

renderWorkspace();
