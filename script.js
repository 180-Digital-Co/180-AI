/* =========================================================
   180 AI — PROJECT HELIX (FINAL GITHUB RELEASE BUILD)
   180 Digital, Co. · Zero-Tracking Hybrid Intelligence Engine
   ========================================================= */

var HELIX_STORAGE_KEY = "180_ai_helix_release_v3";
var HELIX_KEY_SESSION = "180_ai_helix_byok_session";

var helixState = {
  theme: "theme-dark",
  cursor: "default",
  profileName: "",
  customInstructions: "",
  multiStep: true,
  followUpChips: true,
  webSearch: true,
  webGpu: false,
  activeThreadId: null,
  threads: new Array(),
  pinnedItems: new Array(),
  customShortcuts: new Array(),
  pendingAttachment: null
};

try {
  var rawHelix = localStorage.getItem(HELIX_STORAGE_KEY);
  if (rawHelix) {
    var parsedHelix = JSON.parse(rawHelix);
    if (parsedHelix && typeof parsedHelix === "object") {
      Object.assign(helixState, parsedHelix);
      helixState.pendingAttachment = null;
    }
  }
} catch (e) {}

function saveHelixState() {
  try {
    var copy = Object.assign({}, helixState);
    copy.pendingAttachment = null;
    localStorage.setItem(HELIX_STORAGE_KEY, JSON.stringify(copy));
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
   1. DYNAMIC KINTSUGI GOLD PNG FAVICON & LIVE CLOCK
   ========================================================= */
function buildKintsugiFavicons() {
  try {
    var c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext("2d");
    if (!ctx) return;
    var grad = ctx.createLinearGradient(0, 0, 64, 64);
    grad.addColorStop(0, "#f59e0b");
    grad.addColorStop(0.6, "#b45309");
    grad.addColorStop(1, "#78350f");
    ctx.fillStyle = grad;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(0, 0, 64, 64, 16);
    else ctx.rect(0, 0, 64, 64);
    ctx.fill();

    ctx.strokeStyle = "#fffbeb";
    ctx.lineWidth = 5.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(32, 42, 18, Math.PI, 0, false);
    ctx.stroke();

    ctx.fillStyle = "#fffbeb";
    ctx.beginPath();
    ctx.arc(32, 42, 4.5, 0, Math.PI * 2);
    ctx.fill();

    var dataUrl = c.toDataURL("image/png");
    var pngEl = document.getElementById("dynamicFaviconPng");
    var touchEl = document.getElementById("dynamicTouchIcon");
    if (pngEl) pngEl.href = dataUrl;
    if (touchEl) touchEl.href = dataUrl;
  } catch (e) {}
}
buildKintsugiFavicons();

function updateHeaderClockAndGreeting() {
  var now = new Date();
  var hr = now.getHours();
  var greet = hr >= 5 && hr < 12 ? "Good morning" : (hr >= 12 && hr < 17 ? "Good afternoon" : "Good evening");
  var gEl = document.getElementById("greetingText");
  if (gEl) {
    gEl.textContent = helixState.profileName ? (greet + ", " + helixState.profileName) : greet;
  }
  var cEl = document.getElementById("locationClockPill");
  if (cEl) {
    var timeStr = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    cEl.textContent = "New York, NY · " + timeStr;
  }
}
setInterval(updateHeaderClockAndGreeting, 1000);
updateHeaderClockAndGreeting();

/* =========================================================
   2. COMPUTER ALGEBRA SYSTEM (CAS), PATTERNS, PRIMES & UNITS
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

function solveNumberSequence(rawInput) {
  var m = String(rawInput || "").trim().match(/^(?:next\s+(?:number\s+)?in|sequence|pattern)\s*[:\s]+([0-9.,\s-]+)\??$/i);
  if (!m) return null;
  var nums = m[1].split(/[,\s]+/).map(Number).filter(function(v) { return !isNaN(v); });
  if (nums.length < 3) return null;

  var diffs1 = new Array();
  for (var i = 1; i < nums.length; i++) diffs1.push(Number((nums[i] - nums[i - 1]).toFixed(6)));

  if (diffs1.every(function(d) { return d === diffs1[0]; })) {
    var nextA = Number((nums[nums.length - 1] + diffs1[0]).toFixed(6));
    return {
      kind: "math",
      badge: "Pattern Reasoning · Arithmetic Sequence",
      title: "Next Number: " + nextA,
      body: "Detected constant first difference d = " + diffs1[0] + " (" + nums.join(", ") + ", " + nextA + ").",
      steps: new Array("Extracted terms: " + nums.join(", "), "Computed first differences: " + diffs1.join(", "), "Added common difference " + diffs1[0] + " to " + nums[nums.length - 1]),
      chips: new Array("next in 2, 6, 12, 20, 30", "factors of 360", "5!")
    };
  }

  if (nums.every(function(v) { return v !== 0; })) {
    var ratios = new Array();
    for (var r = 1; r < nums.length; r++) ratios.push(Number((nums[r] / nums[r - 1]).toFixed(6)));
    if (ratios.every(function(rt) { return rt === ratios[0]; })) {
      var nextG = Number((nums[nums.length - 1] * ratios[0]).toFixed(6));
      return {
        kind: "math",
        badge: "Pattern Reasoning · Geometric Sequence",
        title: "Next Number: " + nextG,
        body: "Detected constant common ratio r = " + ratios[0] + " (" + nums.join(", ") + ", " + nextG + ").",
        steps: new Array("Extracted terms: " + nums.join(", "), "Computed consecutive ratios: " + ratios.join(", "), "Multiplied " + nums[nums.length - 1] + " × " + ratios[0]),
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
        badge: "Pattern Reasoning · Quadratic Sequence",
        title: "Next Number: " + nextQ,
        body: "Detected constant second difference Δ² = " + diffs2[0] + ". Next step adds " + nextDiff + " to " + nums[nums.length - 1] + ".",
        steps: new Array("First differences: " + diffs1.join(", "), "Second differences: " + diffs2.join(", "), "Next first difference: " + nextDiff + " → " + nextQ),
        chips: new Array("plot x^2 + x", "factors of 360")
      };
    }
  }

  return null;
}

function solveSymbolicMathAndUnits(rawInput) {
  var seqHit = solveNumberSequence(rawInput);
  if (seqHit) return seqHit;

  var raw = String(rawInput || "").trim().replace(/[?.]+$/g, "").trim();
  var low = raw.toLowerCase().replace(/²/g, "^2").replace(/³/g, "^3").replace(/−/g, "-");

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
        badge: "Number Theory · Prime Factorization",
        title: isPrime ? (num + " is a Prime Number") : (num + " = " + factors.join(" × ")),
        body: isPrime ? (num + " has no positive divisors other than 1 and itself.") : ("Prime factors: " + factors.join(", ") + " (" + factors.length + " prime factors total)."),
        steps: new Array("Tested trial divisors up to √" + num, "Decomposed into prime factors: " + factors.join(" × ")),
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
        badge: "Number Theory · " + fnType.toUpperCase(),
        title: fnType.toUpperCase() + "(" + a + ", " + b + ") = " + ansGL.toLocaleString("en-US"),
        body: "Greatest Common Divisor = " + g + " · Least Common Multiple = " + Math.round((a * b) / g).toLocaleString("en-US") + ".",
        steps: new Array("Applied Euclidean algorithm to " + a + " and " + b, "Found GCD = " + g),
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
        badge: "Combinatorics · " + (modeCP === "p" ? "Permutations" : "Combinations"),
        title: nn + modeCP.toUpperCase() + rr + " = " + Math.round(resCP).toLocaleString("en-US"),
        body: modeCP === "p" ? ("Ordered arrangements P(" + nn + "," + rr + ") = " + nn + "! / (" + nn + "−" + rr + ")!.") : ("Unordered subsets C(" + nn + "," + rr + ") = " + nn + "! / (" + rr + "!·(" + nn + "−" + rr + ")!)."),
        steps: new Array("Computed n! = " + fact(nn).toLocaleString("en-US"), "Applied " + (modeCP === "p" ? "permutation" : "binomial coefficient") + " formula"),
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
        badge: "Unit Conversion · Exact",
        title: val + " " + u1 + " = " + Number(outVal.toFixed(4)) + " " + labelOut,
        body: "Formula applied: " + formulaNote + " = " + Number(outVal.toFixed(4)) + " " + labelOut + ".",
        steps: new Array("Identified source unit (" + u1 + ") and target unit (" + u2 + ")", "Evaluated " + formulaNote),
        chips: new Array("100 USD to EUR", "72 F to C", "250 km/h in mph")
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
        badge: "Symbolic Exact · Factorial",
        title: n + "! = " + prod.toLocaleString("en-US"),
        body: n <= 1 ? "By mathematical definition, 0! = 1 and 1! = 1." : "Computed as 1 × 2 × ... × " + n + ".",
        steps: new Array("Verified integer n = " + n + " ∈ [0, 170]", "Multiplied consecutive integers from 1 to " + n),
        chips: new Array((n + 1) + "!", "10C3", "stats 12, 18, 25, 31, 44")
      };
    }
  }

  var derivMatch = low.match(/^(?:derivative\s+of|differentiate|d\/dx)\s*\(?([0-9x^+\-.\s]+)\)?$/);
  if (derivMatch) {
    var origPoly = derivMatch[1].trim();
    var cleaned = origPoly.replace(/\s+/g, "");
    var rawTerms = cleaned.match(/[+-]?[^+-]+/g) || new Array();
    var dStrings = new Array();
    var stepList = new Array("Parsed polynomial terms: " + rawTerms.join(", "));
    rawTerms.forEach(function(t) {
      if (!t || t.indexOf("x") === -1) {
        stepList.push("Constant term (" + t + ") differentiates to 0");
        return;
      }
      var parts = t.split("x");
      var cStr = parts[0];
      var coeff = (cStr === "" || cStr === "+") ? 1 : (cStr === "-" ? -1 : parseFloat(cStr));
      var exp = parts[1] && parts[1].startsWith("^") ? parseFloat(parts[1].slice(1)) : 1;
      if (isNaN(coeff) || isNaN(exp) || exp === 0) return;
      var newC = Number((coeff * exp).toFixed(6));
      var newE = Number((exp - 1).toFixed(6));
      stepList.push("Power rule on " + t + " → (" + coeff + "·" + exp + ")x^" + newE);
      var prefix = newC >= 0 && dStrings.length > 0 ? "+ " : (newC < 0 ? "- " : "");
      var absC = Math.abs(newC);
      if (newE === 0) dStrings.push(prefix + absC);
      else if (newE === 1) dStrings.push(prefix + (absC === 1 ? "" : absC) + "x");
      else dStrings.push(prefix + (absC === 1 ? "" : absC) + "x^" + newE);
    });
    var derivAns = dStrings.length ? dStrings.join(" ") : "0";
    return {
      kind: "math",
      badge: "CAS Calculus · Derivative",
      title: "d/dx (" + origPoly + ") = " + derivAns,
      body: "Applied the power rule d/dx [a·xⁿ] = a·n·xⁿ⁻¹ term by term.",
      steps: stepList,
      chips: new Array("plot " + derivAns, "derivative of " + derivAns, "integrate " + origPoly + " from 0 to 2")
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
      badge: "CAS Calculus · Definite Integral",
      title: "∫(" + intPoly + ") dx [" + lower + ", " + upper + "] = " + defRes.toLocaleString("en-US"),
      body: "Evaluated antiderivative F(" + upper + ") − F(" + lower + ") = " + Number(fUpper.toFixed(4)) + " − " + Number(fLower.toFixed(4)) + ".",
      steps: new Array("Computed antiderivative F(x) via power rule ∫xⁿ dx = xⁿ⁺¹/(n+1)", "Evaluated F(" + upper + ") = " + Number(fUpper.toFixed(4)), "Subtracted F(" + lower + ") = " + Number(fLower.toFixed(4))),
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
      var rootDesc = "";
      if (disc > 0) {
        var r1 = Number(((-qb + Math.sqrt(disc)) / (2 * qa)).toFixed(6));
        var r2 = Number(((-qb - Math.sqrt(disc)) / (2 * qa)).toFixed(6));
        rootDesc = "x₁ = " + r1 + ", x₂ = " + r2;
      } else if (disc === 0) {
        rootDesc = "x = " + Number((-qb / (2 * qa)).toFixed(6)) + " (double root)";
      } else {
        var realP = Number((-qb / (2 * qa)).toFixed(4));
        var imagP = Number((Math.sqrt(-disc) / (2 * qa)).toFixed(4));
        rootDesc = "x = " + realP + " ± " + imagP + "i (complex roots)";
      }
      return {
        kind: "math",
        badge: "CAS Algebra · Quadratic Solver",
        title: rootDesc,
        body: "Coefficients: a = " + qa + ", b = " + qb + ", c = " + qc + " · Discriminant Δ = b² − 4ac = " + Number(disc.toFixed(4)) + ".",
        steps: new Array("Identified coefficients a=" + qa + ", b=" + qb + ", c=" + qc, "Computed discriminant Δ = " + Number(disc.toFixed(4)), "Applied quadratic formula x = (−b ± √Δ) / 2a"),
        chips: new Array("plot " + qa + "x^2 + " + qb + "x + " + qc, "derivative of " + qa + "x^2 + " + qb + "x + " + qc)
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
        badge: "CAS Algebra · Linear Solver",
        title: "x = " + Number(((lc - lb) / la).toFixed(6)),
        body: "Isolated x from " + raw + ".",
        steps: new Array("Subtracted " + lb + " from both sides → " + la + "x = " + (lc - lb), "Divided by " + la),
        chips: new Array("solve x^2 - 5x + 6 = 0", "plot " + la + "x + " + lb)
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
      return {
        kind: "math",
        badge: "Data Science · Descriptive Stats",
        title: "Mean: " + Number(mean.toFixed(4)) + " · Median: " + Number(median.toFixed(4)),
        body: "Sorted: [" + nums.join(", ") + "] · Count: " + nums.length + " · Sum: " + Number(sum.toFixed(4)) + " · Range: " + Number((nums[nums.length - 1] - nums[0]).toFixed(4)),
        steps: new Array("Sorted " + nums.length + " values ascending", "Computed sum = " + sum + " and divided by " + nums.length),
        chips: new Array("next in 2, 6, 12, 20, 30", "plot sin(x), cos(x)")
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
            badge: "Exact Evaluation",
            title: raw + " = " + Number(ans.toFixed(8)).toLocaleString("en-US", { maximumFractionDigits: 8 }),
            body: "Computed deterministically with full floating-point precision.",
            steps: new Array("Parsed arithmetic expression", "Evaluated with IEEE-754 double precision"),
            chips: new Array("plot sin(x), cos(x)", "derivative of 3x^3 - 4x + 5")
          };
        }
      } catch (e) {}
    }
  }

  return null;
}

async function tryLiveCurrencyConversion(rawInput) {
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
    badge: "Live FX · Frankfurter ECB Rates (" + escapeHtml(data.date || "Latest") + ")",
    title: amount.toLocaleString("en-US") + " " + from + " = " + data.rates[to].toLocaleString("en-US", { maximumFractionDigits: 4 }) + " " + to,
    body: "1 " + from + " = " + Number((data.rates[to] / amount).toFixed(6)) + " " + to + ".",
    steps: new Array("Detected currency pair " + from + " → " + to, "Fetched live European Central Bank spot rate"),
    chips: new Array("100 " + to + " to " + from, "1000 USD to EUR")
  };
}

/* =========================================================
   3. AUTO-DETECTING DEVELOPER INSPECTOR (JSON, JWT, BASE64, REGEX, HEX, EPOCH)
   ========================================================= */
function tryDeveloperInspector(rawInput) {
  var raw = String(rawInput || "").trim();

  // 1. JSON Pretty-Printer & Validator
  if ((raw.startsWith("{") && raw.endsWith("}")) || (raw.startsWith("[") && raw.endsWith("]"))) {
    try {
      var parsed = JSON.parse(raw);
      var pretty = JSON.stringify(parsed, null, 2);
      var keyCount = Array.isArray(parsed) ? (parsed.length + " array items") : (Object.keys(parsed).length + " top-level keys");
      return {
        kind: "dev",
        badge: "Developer Inspector · Valid JSON",
        title: "Formatted JSON (" + keyCount + ")",
        body: "Validated syntax and pretty-printed structure client-side.",
        codeSnippet: pretty,
        steps: new Array("Parsed JSON payload", "Formatted with 2-space indentation"),
        chips: new Array("Write an interactive HTML/CSS counter app", "base64 encode Project Helix")
      };
    } catch (err) {
      return {
        kind: "dev",
        badge: "Developer Inspector · JSON Syntax Error",
        title: "Invalid JSON Payload",
        body: "Parser error: " + err.message,
        chips: new Array('{"project":"Helix","version":3}')
      };
    }
  }

  // 2. Base64 Encode / Decode
  var b64Match = raw.match(/^\/?base64\s+(encode|decode)\s+(.+)$/i);
  if (b64Match) {
    var op = b64Match[1].toLowerCase();
    var payload = b64Match[2].trim();
    try {
      var result = op === "encode" ? btoa(unescape(encodeURIComponent(payload))) : decodeURIComponent(escape(atob(payload)));
      return {
        kind: "dev",
        badge: "Developer Inspector · Base64 " + (op === "encode" ? "Encoder" : "Decoder"),
        title: "Base64 " + (op === "encode" ? "Encoded" : "Decoded") + " Output",
        body: "Processed UTF-8 safe Base64 transformation locally in browser memory.",
        codeSnippet: result,
        chips: new Array(op === "encode" ? ("base64 decode " + result) : ("base64 encode " + result))
      };
    } catch (e) {
      return { kind: "dev", badge: "Developer Inspector · Base64 Error", title: "Invalid Base64 String", body: "Could not decode input as valid Base64." };
    }
  }

  // 3. Live Regex Tester (/pattern/flags sample text)
  var rxMatch = raw.match(/^\/(.+?)\/([gimsuy]*)\s+(.+)$/);
  if (rxMatch) {
    try {
      var re = new RegExp(rxMatch[1], rxMatch[2].indexOf("g") !== -1 ? rxMatch[2] : (rxMatch[2] + "g"));
      var matches = rxMatch[3].match(re) || new Array();
      return {
        kind: "dev",
        badge: "Developer Inspector · Regex Tester",
        title: matches.length + (matches.length === 1 ? " Match Found" : " Matches Found"),
        body: matches.length ? ("Matched tokens: " + matches.map(function(m) { return "“" + m + "”"; }).join(", ")) : "No matches found in sample text.",
        steps: new Array("Compiled RegExp /" + rxMatch[1] + "/" + rxMatch[2], "Tested against sample text"),
        chips: new Array("/\\d+/g Order 42 and 180", "#f59e0b")
      };
    } catch (e) {}
  }

  // 4. JWT Token Decoder
  if (/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/.test(raw) && raw.length > 24) {
    try {
      var parts = raw.split(".");
      var headerJson = JSON.parse(atob(parts[0].replace(/-/g, "+").replace(/_/g, "/")));
      var payloadJson = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
      return {
        kind: "dev",
        badge: "Developer Inspector · JWT Decoder",
        title: "Decoded JSON Web Token (" + (headerJson.alg || "JWT") + ")",
        body: "Decoded header and claims locally without transmitting the token.",
        codeSnippet: JSON.stringify({ header: headerJson, payload: payloadJson }, null, 2),
        chips: new Array("Write an interactive HTML/CSS counter app")
      };
    } catch (e) {}
  }

  // 5. HEX Color Swatch & RGB Converter
  var hexMatch = raw.match(/^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/);
  if (hexMatch) {
    var h = hexMatch[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var rVal = parseInt(h.slice(0, 2), 16);
    var gVal = parseInt(h.slice(2, 4), 16);
    var bVal = parseInt(h.slice(4, 6), 16);
    var upperHex = "#" + h.toUpperCase();
    return {
      kind: "dev",
      badge: "Color Inspector · HEX / RGB",
      title: upperHex + " · rgb(" + rVal + ", " + gVal + ", " + bVal + ")",
      body: "CSS Variable ready: --accent-custom: " + upperHex + ";",
      extraHtml: '<div style="height:44px;border-radius:8px;background:' + upperHex + ';border:1px solid var(--kintsugi-seam);"></div>',
      chips: new Array("#0ea5e9", "#ff6363", "#b45309")
    };
  }

  // 6. Unix Epoch Timestamp Converter
  var tsMatch = raw.match(/^(?:timestamp|epoch|unix)?\s*[:\s]*(\d{10}|\d{13})$/i);
  if (tsMatch) {
    var numTs = parseInt(tsMatch[1], 10);
    var ms = tsMatch[1].length === 10 ? numTs * 1000 : numTs;
    var dt = new Date(ms);
    if (!isNaN(dt.getTime())) {
      return {
        kind: "dev",
        badge: "Developer Inspector · Unix Timestamp",
        title: dt.toUTCString(),
        body: "Local Time: " + dt.toLocaleString() + " · ISO 8601: " + dt.toISOString(),
        chips: new Array("1798761600", "250 km/h in mph")
      };
    }
  }

  return null;
}

/* =========================================================
   4. MULTI-CURVE 2D FUNCTION PLOTTER (/plot)
   ========================================================= */
function compilePlotFunction(exprText) {
  var cleaned = String(exprText || "")
    .replace(/^y\s*=\s*/i, "")
    .replace(/^f\(x\)\s*=\s*/i, "")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/(\d)\s*(x|\()/gi, "$1*$2")
    .replace(/\)\s*(x|\d|\()/gi, ")*$1")
    .replace(/\bsin\b/gi, "Math.sin")
    .replace(/\bcos\b/gi, "Math.cos")
    .replace(/\btan\b/gi, "Math.tan")
    .replace(/\bsqrt\b/gi, "Math.sqrt")
    .replace(/\babs\b/gi, "Math.abs")
    .replace(/\blog\b/gi, "Math.log")
    .replace(/\bexp\b/gi, "Math.exp")
    .replace(/\bpi\b/gi, "Math.PI")
    .replace(/\^/g, "**")
    .trim();

  var check = cleaned.replace(/Math\.(sin|cos|tan|sqrt|abs|log|exp|PI)/g, "");
  if (!cleaned || !/^[0-9xX+\-*/%.()\s]+$/.test(check)) return null;

  try {
    var fn = Function("x", '"use strict"; return (' + cleaned + ");");
    fn(1);
    return fn;
  } catch (e) {
    return null;
  }
}

function buildMultiPlotCard(rawInput) {
  var m = String(rawInput || "").trim().match(/^(?:\/?plot|graph)\s+(.+)$/i);
  if (!m) return null;

  var rawExprs = m[1].split(",").map(function(s) { return s.trim(); }).filter(Boolean).slice(0, 4);
  var compiled = new Array();
  var palette = new Array("#f59e0b", "#38bdf8", "#22c55e", "#f43f5e");

  rawExprs.forEach(function(expr, idx) {
    var fn = compilePlotFunction(expr);
    if (fn) compiled.push({ label: expr, fn: fn, color: palette[idx % palette.length] });
  });

  if (!compiled.length) return null;

  var canvasId = "plot_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
  var legendHtml = compiled.map(function(c) {
    return '<span style="display:inline-flex;align-items:center;gap:5px;font-family:monospace;font-size:11.5px;">' +
      '<span style="width:10px;height:3px;border-radius:2px;background:' + c.color + ';"></span>' +
      escapeHtml(c.label) +
    '</span>';
  }).join(" ");

  return {
    kind: "plot",
    badge: "Interactive Plotter · " + compiled.length + (compiled.length === 1 ? " Curve" : " Curves"),
    title: "Graph: " + compiled.map(function(c) { return c.label; }).join(", "),
    body: "Plotted over domain x ∈ [−10, 10] with automatic coordinate axes.",
    plotSpec: { canvasId: canvasId, curves: compiled },
    extraHtml:
      '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:4px;">' + legendHtml + '</div>' +
      '<div class="plot-canvas-wrap"><canvas id="' + canvasId + '" width="680" height="250"></canvas></div>',
    chips: new Array("derivative of " + compiled[0].label, "plot sin(x), cos(x)", "solve x^2 - 5x + 6 = 0")
  };
}

function renderPlotCanvas(plotSpec) {
  if (!plotSpec) return;
  var canvas = document.getElementById(plotSpec.canvasId);
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var W = canvas.width = canvas.offsetWidth || 680;
  var H = canvas.height = 250;
  var xMin = -10, xMax = 10, yMin = -10, yMax = 10;

  ctx.clearRect(0, 0, W, H);

  function toPxX(x) { return ((x - xMin) / (xMax - xMin)) * W; }
  function toPxY(y) { return H - ((y - yMin) / (yMax - yMin)) * H; }

  ctx.strokeStyle = "rgba(217, 119, 6, 0.12)";
  ctx.lineWidth = 1;
  for (var gx = -10; gx <= 10; gx += 2) {
    ctx.beginPath();
    ctx.moveTo(toPxX(gx), 0);
    ctx.lineTo(toPxX(gx), H);
    ctx.stroke();
  }
  for (var gy = -10; gy <= 10; gy += 2) {
    ctx.beginPath();
    ctx.moveTo(0, toPxY(gy));
    ctx.lineTo(W, toPxY(gy));
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(245, 158, 11, 0.42)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, toPxY(0));
  ctx.lineTo(W, toPxY(0));
  ctx.moveTo(toPxX(0), 0);
  ctx.lineTo(toPxX(0), H);
  ctx.stroke();

  plotSpec.curves.forEach(function(curve) {
    ctx.strokeStyle = curve.color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    var started = false;
    for (var px = 0; px <= W; px += 2) {
      var x = xMin + (px / W) * (xMax - xMin);
      var y = curve.fn(x);
      if (typeof y !== "number" || !isFinite(y) || Math.abs(y) > 40) {
        started = false;
        continue;
      }
      var py = toPxY(y);
      if (!started) {
        ctx.moveTo(px, py);
        started = true;
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.stroke();
  });
}
/* =========================================================
   5. NATURAL CONVERSATIONAL ENGINE & WRITING STUDIO (/summarize, /eli5, /procon)
   ========================================================= */
function applyCustomToneIfSet(textBody) {
  var tone = (helixState.customInstructions || "").trim();
  if (!tone) return textBody;
  if (/bullet|concise|short|brief/i.test(tone)) {
    var sents = textBody.split(/(?<=[.!?])\s+/).filter(Boolean).slice(0, 3);
    return sents.map(function(s) { return "• " + s; }).join("\n");
  }
  return textBody;
}

function tryWritingStudio(rawInput, lastTurn) {
  var raw = String(rawInput || "").trim();

  var sumMatch = raw.match(/^\/?(?:summarize|tldr)\s*[:\s]*(.*)$/i);
  if (sumMatch) {
    var sourceTxt = (sumMatch[1] || "").trim() || (lastTurn && lastTurn.ai ? lastTurn.ai.body : "");
    if (!sourceTxt) {
      return {
        kind: "chat",
        badge: "Writing Studio · Summarizer",
        title: "Nothing to Summarize Yet",
        body: "Paste a paragraph after /summarize or ask a question first so I can summarize the response.",
        chips: new Array("/summarize Artificial intelligence uses algorithms to learn patterns from data and make predictions.", "Compare Erling Haaland vs Kylian Mbappe")
      };
    }
    var sentences = sourceTxt.split(/(?<=[.!?])\s+/).map(function(s) { return s.trim(); }).filter(Boolean);
    var bullets = sentences.slice(0, 4).map(function(s) { return "• " + s; }).join("\n");
    return {
      kind: "chat",
      badge: "Writing Studio · Key Takeaways",
      title: "Executive Summary (" + Math.min(4, sentences.length) + " Key Points)",
      body: bullets || ("• " + sourceTxt),
      steps: new Array("Segmented text into " + sentences.length + " sentences", "Extracted primary factual statements into concise bullets"),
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
        badge: "Writing Studio · Plain-English Breakdown",
        title: "Simple Explanation",
        body: "In simple terms: " + firstSent + " Think of it as breaking a complex system down into clear, predictable building blocks you can test one step at a time.",
        steps: new Array("Stripped technical jargon", "Distilled core concept into plain language"),
        chips: new Array("Summarize in 3 bullets", "/quiz Marvel")
      };
    }
  }

  var pcMatch = raw.match(/^\/?(?:procon|pros\s+and\s+cons(?:\s+of)?|turn\s+that\s+into\s+pros\s+and\s+cons)\s*[:\s]*(.*)$/i);
  if (pcMatch) {
    var topic = (pcMatch[1] || "").trim() || (lastTurn && lastTurn.ai ? lastTurn.ai.title : "This Approach");
    return {
      kind: "compare",
      badge: "Decision Matrix · Pros & Cons",
      title: "Pros & Cons: " + topic,
      body: "Balanced trade-off analysis for " + topic + ".",
      table: {
        headers: new Array("Dimension", "Advantages (Pros)", "Trade-Offs (Cons)"),
        rows: new Array(
          new Array("Speed & Efficiency", "Delivers immediate, deterministic results with minimal overhead.", "Requires clear structure or well-defined inputs."),
          new Array("Control & Privacy", "Keeps data local and transparent with predictable behavior.", "Complex open-ended edge cases may need deeper verification."),
          new Array("Scalability", "Easy to modularize, test, and extend over time.", "Needs deliberate maintenance as scope expands.")
        )
      },
      steps: new Array("Identified decision subject: " + topic, "Structured balanced pros and cons across 3 core dimensions"),
      chips: new Array("Summarize in 3 bullets", "Compare MacBook Air vs ThinkPad X1 Carbon")
    };
  }

  return null;
}

function tryConversationalChat(rawInput, lastTurn) {
  var raw = String(rawInput || "").trim();
  var low = raw.toLowerCase().replace(/[!?.,]+$/g, "").trim();
  var userName = helixState.profileName ? (", " + helixState.profileName) : "";

  if (/^(?:hi|hello|hey|yo|sup|greetings|good\s+(?:morning|afternoon|evening)|how\s+are\s+you|how's\s+it\s+going|what's\s+up)$/.test(low)) {
    return {
      kind: "chat",
      badge: "180 AI · Conversational Engine",
      title: "Hello" + userName + " — Ready to Help",
      body: "I'm doing great and ready whenever you are. Ask me factual questions, compare two subjects side-by-side, solve symbolic calculus or number sequences, graph multi-curve functions, search books/papers, inspect JSON/JWT/Base64, or generate shuffled self-grading quizzes.",
      steps: new Array("Recognized conversational greeting", "Loaded active workspace context"),
      chips: new Array("What can you do?", "/quiz Marvel", "plot sin(x), cos(x), 0.2x^2")
    };
  }

  if (/^(?:who\s+are\s+you|what\s+are\s+you|who\s+made\s+you|who\s+created\s+you|what\s+can\s+you\s+do|help)$/.test(low)) {
    return {
      kind: "chat",
      badge: "180 AI · Project Helix",
      title: "180 AI — Built by 180 Digital, Co.",
      body: "I am 180 AI (Project Helix), a zero-tracking hybrid intelligence assistant built by 180 Digital, Co. I combine a deterministic Computer Algebra System (calculus, quadratics, prime factors, combinatorics, sequences), a multi-curve HTML5 plotter, live Wikipedia/Wikidata structured comparisons, OpenLibrary book & arXiv paper search, ECB currency & Open-Meteo weather grounding, an isolated HTML/JS sandbox, and optional BYOK cloud routing.",
      steps: new Array("Identified system & capability inquiry"),
      chips: new Array("derivative of 3x^3 - 4x + 5", "/quiz Marvel", "/book Project Hail Mary", "Write an interactive HTML/CSS counter app")
    };
  }

  if (/^(?:thanks|thank\s+you|thx|ty|awesome|nice|cool|great\s+job|good\s+bot|love\s+it)$/.test(low)) {
    return {
      kind: "chat",
      badge: "180 AI · Project Helix",
      title: "You're Welcome" + userName + "!",
      body: "Glad that helped! Let me know if you want to explore a follow-up, plot a function, test a code snippet, or quiz yourself on another topic.",
      chips: new Array("next in 2, 6, 12, 20, 30", "Weather in New York", "/quiz astrophysics")
    };
  }

  if (/^(?:tell\s+me\s+a\s+joke|joke|make\s+me\s+laugh)$/.test(low)) {
    return {
      kind: "chat",
      badge: "180 AI · Wit & Humor",
      title: "Why Do Programmers Prefer Dark Mode?",
      body: "Because light attracts bugs—and unlike Kintsugi gold lacquer, production bugs don't make your codebase look prettier.",
      chips: new Array("Tell me another joke", "factors of 360", "define serendipity")
    };
  }

  if (/^(?:tell\s+me\s+another\s+joke|another\s+joke)$/.test(low)) {
    return {
      kind: "chat",
      badge: "180 AI · Wit & Humor",
      title: "A SQL Query Walks Into a Bar...",
      body: "It walks up to two tables and asks: “Mind if I JOIN you?”",
      chips: new Array("Compare MacBook Air vs ThinkPad X1 Carbon", "plot sin(x), cos(x)")
    };
  }

  if (lastTurn && lastTurn.ai && /^(?:which\s+one\s+is\s+better|key\s+trade-?offs|explain\s+more|go\s+deeper|why|elaborate)$/.test(low)) {
    return {
      kind: "chat",
      badge: "Context Memory · Follow-Up Analysis",
      title: "Deeper Look: " + lastTurn.ai.title,
      body: applyCustomToneIfSet("Building on " + lastTurn.ai.title + ": " + lastTurn.ai.body + " When evaluating options or outcomes, weigh the primary core strength highlighted first against long-term flexibility and execution speed."),
      steps: new Array("Loaded prior turn context: “" + lastTurn.ai.title + "”", "Synthesized comparative trade-off guidance"),
      sources: lastTurn.ai.sources || new Array(),
      chips: new Array("Summarize in 3 bullets", "Turn that into pros and cons")
    };
  }

  return null;
}

/* =========================================================
   6. LIVE HTML/JS SANDBOX (/code), SHUFFLED DYNAMIC QUIZ (/quiz) & FILE ANALYST
   ========================================================= */
function shuffleQuizQuestion(qObj) {
  var correctText = qObj.opts[qObj.ans];
  var copy = qObj.opts.slice();
  for (var i = copy.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return {
    q: qObj.q,
    opts: copy,
    ans: copy.indexOf(correctText)
  };
}

function buildCodeSandboxCard(rawInput) {
  var q = String(rawInput || "").trim();
  if (!/^(?:\/?code\b|write\s+(?:an?\s+)?(?:interactive\s+)?html|build\s+(?:an?\s+)?(?:html|counter|timer|stopwatch|calculator|todo)|create\s+(?:an?\s+)?(?:html|widget|button))/i.test(q)) {
    return null;
  }

  var low = q.toLowerCase();
  var title = "Interactive HTML/CSS/JS Counter";
  var snippet =
    "<!DOCTYPE html>\n<html>\n<head>\n<style>\n" +
    "  body { margin:0; height:100vh; display:flex; align-items:center; justify-content:center; gap:14px; font-family:system-ui,sans-serif; background:#0f1115; color:#f4f4f5; }\n" +
    "  button { padding:10px 18px; border-radius:8px; border:1px solid #d97706; background:#1c1917; color:#fbbf24; font-size:18px; font-weight:700; cursor:pointer; }\n" +
    "  button:hover { background:#292524; }\n" +
    "  span { font-size:32px; font-weight:800; min-width:56px; text-align:center; }\n" +
    "</style>\n</head>\n<body>\n" +
    "  <button id='dec'>−</button>\n" +
    "  <span id='val'>0</span>\n" +
    "  <button id='inc'>+</button>\n" +
    "  <script>\n" +
    "    let n = 0;\n" +
    "    const el = document.getElementById('val');\n" +
    "    document.getElementById('inc').onclick = () => el.textContent = ++n;\n" +
    "    document.getElementById('dec').onclick = () => el.textContent = --n;\n" +
    "  <\/script>\n</body>\n</html>";

  if (/timer|stopwatch|clock/.test(low)) {
    title = "Interactive Stopwatch Widget";
    snippet =
      "<!DOCTYPE html>\n<html>\n<head>\n<style>\n" +
      "  body { margin:0; height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; font-family:monospace; background:#0f1115; color:#f59e0b; }\n" +
      "  .t { font-size:34px; font-weight:700; }\n" +
      "  button { padding:7px 14px; border-radius:7px; border:1px solid #b45309; background:#1c1917; color:#fffbeb; cursor:pointer; }\n" +
      "</style>\n</head>\n<body>\n" +
      "  <div class='t' id='disp'>0.0s</div>\n" +
      "  <div><button id='start'>Start</button> <button id='reset'>Reset</button></div>\n" +
      "  <script>\n" +
      "    let t = 0, id = null;\n" +
      "    document.getElementById('start').onclick = () => { if (!id) id = setInterval(() => { t += 0.1; document.getElementById('disp').textContent = t.toFixed(1) + 's'; }, 100); };\n" +
      "    document.getElementById('reset').onclick = () => { clearInterval(id); id = null; t = 0; document.getElementById('disp').textContent = '0.0s'; };\n" +
      "  <\/script>\n</body>\n</html>";
  } else if (/todo|task|list/.test(low)) {
    title = "Interactive Task Checklist";
    snippet =
      "<!DOCTYPE html>\n<html>\n<head>\n<style>\n" +
      "  body { margin:0; padding:18px; font-family:system-ui,sans-serif; background:#0f1115; color:#f4f4f5; }\n" +
      "  input { padding:7px 10px; border-radius:6px; border:1px solid #b45309; background:#18181b; color:#fff; }\n" +
      "  button { padding:7px 12px; border-radius:6px; border:none; background:#d97706; color:#fff; font-weight:600; cursor:pointer; }\n" +
      "  li { margin-top:6px; cursor:pointer; }\n" +
      "</style>\n</head>\n<body>\n" +
      "  <input id='inp' placeholder='Add task...' /> <button id='add'>Add</button>\n" +
      "  <ul id='list'></ul>\n" +
      "  <script>\n" +
      "    document.getElementById('add').onclick = () => {\n" +
      "      const v = document.getElementById('inp').value.trim();\n" +
      "      if (!v) return;\n" +
      "      const li = document.createElement('li'); li.textContent = v;\n" +
      "      li.onclick = () => li.style.textDecoration = 'line-through';\n" +
      "      document.getElementById('list').appendChild(li);\n" +
      "      document.getElementById('inp').value = '';\n" +
      "    };\n" +
      "  <\/script>\n</body>\n</html>";
  }

  return {
    kind: "code",
    badge: "Live Sandbox · Isolated HTML/JS",
    title: title,
    body: "Rendered safely inside a sandboxed iframe. Toggle Source Code to inspect or Download .html.",
    codeSnippet: snippet,
    chips: new Array("Write an interactive stopwatch", "Write an interactive todo list", "plot sin(x), cos(x)")
  };
}

async function buildDynamicQuizCard(rawInput) {
  var m = String(rawInput || "").trim().match(/^\/?quiz\s*(.*)$/i);
  if (!m) return null;
  var topic = (m[1] || "general science").trim();
  var low = topic.toLowerCase();

  var rawBank = null;

  if (/^marvel(?:\s+comics|\s+studios|\s+cinematic\s+universe|\s+universe)?$/.test(low)) {
    topic = "Marvel Comics & MCU";
    rawBank = new Array(
      { q: "In what year was Marvel Comics founded under the original name Timely Comics?", opts: new Array("1939", "1954", "1962", "1929"), ans: 0 },
      { q: "Which film officially launched the Marvel Cinematic Universe (MCU) in 2008?", opts: new Array("Iron Man", "The Incredible Hulk", "Captain America: The First Avenger", "Thor"), ans: 0 },
      { q: "What fictional metal makes up Captain America's iconic circular shield?", opts: new Array("Vibranium", "Adamantium", "Uru", "Promethium"), ans: 0 }
    );
  } else if (/astro|space|planet|star|cosmos/.test(low)) {
    rawBank = new Array(
      { q: "Which planet in our solar system has the strongest surface gravity?", opts: new Array("Jupiter", "Earth", "Neptune", "Saturn"), ans: 0 },
      { q: "What stellar remnant forms when a massive star collapses past the Tolman–Oppenheimer–Volkoff limit?", opts: new Array("Black hole", "White dwarf", "Red giant", "Brown dwarf"), ans: 0 },
      { q: "Approximately how long does light from the Sun take to reach Earth?", opts: new Array("8 minutes 20 seconds", "1.3 seconds", "42 minutes", "24 hours"), ans: 0 }
    );
  } else if (/code|js|javascript|python|cs|programming/.test(low)) {
    rawBank = new Array(
      { q: "What is the average time complexity of a hash table lookup?", opts: new Array("O(1)", "O(n)", "O(log n)", "O(n²)"), ans: 0 },
      { q: "In JavaScript, which keyword declares a block-scoped read-only reference?", opts: new Array("const", "var", "static", "def"), ans: 0 },
      { q: "Which HTTP status code indicates a resource was successfully created?", opts: new Array("201 Created", "204 No Content", "301 Moved", "403 Forbidden"), ans: 0 }
    );
  } else if (helixState.webSearch && topic.length >= 2) {
    var prof = await fetchStrictGroundedEntity(topic);
    if (prof) {
      rawBank = new Array(
        {
          q: "Which statement accurately describes " + prof.title + "?",
          opts: new Array(prof.overview, "A fictional video game item created in 2099.", "A synthetic chemical element with atomic number 142.", "An extinct species of deep-sea jellyfish."),
          ans: 0
        },
        {
          q: "How is " + prof.title + " primarily categorized?",
          opts: new Array(prof.category, "Subatomic Particle", "Lunar Impact Crater", "Ancient Bronze Currency"),
          ans: 0
        },
        {
          q: "Which additional verified detail is associated with " + prof.title + "?",
          opts: new Array(prof.details, "It orbits Alpha Centauri every 12 Earth days.", "It was originally discovered on Mars.", "It possesses zero mass in all reference frames."),
          ans: 0
        }
      );
      topic = prof.title;
    }
  }

  if (!rawBank) {
    rawBank = new Array(
      { q: "Which physical constant represents the speed of light in a vacuum?", opts: new Array("299,792,458 m/s", "150,000,000 m/s", "343 m/s", "9.81 m/s²"), ans: 0 },
      { q: "What is the derivative of f(x) = 3x³ − 4x + 5?", opts: new Array("9x² − 4", "3x² − 4", "9x³ − 4x", "6x² − 4"), ans: 0 },
      { q: "Which Japanese craft repairs broken pottery with gold-dusted lacquer?", opts: new Array("Kintsugi", "Origami", "Ikebana", "Ukiyo-e"), ans: 0 }
    );
  }

  var shuffledBank = rawBank.map(shuffleQuizQuestion);

  return {
    kind: "quiz",
    badge: "Dynamic Quiz · Self-Grading (Shuffled)",
    title: "Quiz: " + topic.charAt(0).toUpperCase() + topic.slice(1),
    body: "Choices are randomized. Click an option below to check your answer immediately.",
    quizItems: shuffledBank,
    chips: new Array("/quiz Marvel", "/quiz astrophysics", "/quiz Nikola Tesla")
  };
}

function analyzePendingAttachment(att, userPrompt) {
  if (!att) return null;
  var name = att.name || "attached-file";
  var content = String(att.content || "");

  if (att.isImage) {
    return {
      kind: "file",
      badge: "Image Inspector · Client-Side",
      title: "Analyzed Image: " + name,
      body: "Dimensions: " + (att.width || "—") + " × " + (att.height || "—") + " px · File Size: " + att.sizeLabel + ". Note: " + (userPrompt || "Visual inspection complete."),
      chips: new Array("plot sin(x), cos(x)", "Compare MacBook Air vs ThinkPad X1 Carbon")
    };
  }

  if (/\.csv$/i.test(name)) {
    var lines = content.split(/\r?\n/).map(function(l) { return l.trim(); }).filter(Boolean);
    var headers = lines.length ? lines[0].split(",") : new Array();
    var numCols = {};
    for (var r = 1; r < lines.length; r++) {
      var cells = lines[r].split(",");
      cells.forEach(function(cell, cIdx) {
        var v = parseFloat(cell.trim());
        if (!isNaN(v)) {
          var hName = (headers[cIdx] || ("Col " + (cIdx + 1))).trim();
          if (!numCols[hName]) numCols[hName] = new Array();
          numCols[hName].push(v);
        }
      });
    }
    var summaryLines = Object.keys(numCols).map(function(col) {
      var arr = numCols[col];
      var sum = arr.reduce(function(a, b) { return a + b; }, 0);
      var mean = sum / arr.length;
      return col + ": Mean = " + Number(mean.toFixed(3)) + " (Min: " + Math.min.apply(null, arr) + ", Max: " + Math.max.apply(null, arr) + ", Count: " + arr.length + ")";
    });

    return {
      kind: "file",
      badge: "CSV Data Analyst · " + Math.max(0, lines.length - 1) + " Rows",
      title: "Dataset Summary: " + name,
      body: summaryLines.length ? summaryLines.join(" · ") : ("Parsed " + lines.length + " rows across " + headers.length + " columns (" + headers.join(", ") + ")."),
      codeSnippet: lines.slice(0, 8).join("\n"),
      chips: new Array("stats 140, 95, 120", "plot 2x + 3")
    };
  }

  var lineCount = content.split(/\r?\n/).length;
  return {
    kind: "file",
    badge: "File Inspector · " + lineCount + " Lines",
    title: "Analyzed File: " + name,
    body: "Processed " + lineCount + " lines (" + content.length.toLocaleString("en-US") + " characters) locally in browser memory.",
    codeSnippet: content.slice(0, 1400),
    chips: new Array("/summarize " + content.slice(0, 300), "Write an interactive HTML/CSS counter app")
  };
}

/* =========================================================
   7. LIVE DOMAIN GROUNDING: BOOK (/book), PAPER (/paper), WEATHER, POKÉAPI & STRICT WIKIPEDIA
   ========================================================= */
async function tryBookSearchCard(rawInput) {
  var m = String(rawInput || "").trim().match(/^\/?book\s+(.+)$/i);
  if (!m) return null;
  var q = m[1].trim();
  var bUrl = u(["openlibrary", "org"], ["search.json"]) + "?q=" + encodeURIComponent(q) + "&limit=3";
  var data = await fetchJsonSafe(bUrl, 4000);
  if (!data || !Array.isArray(data.docs) || !data.docs.length) return null;

  var rows = data.docs.map(function(doc) {
    var authors = Array.isArray(doc.author_name) ? doc.author_name.slice(0, 2).join(", ") : "Unknown Author";
    return new Array(doc.title || "Untitled", authors, String(doc.first_publish_year || "—"));
  });

  return {
    kind: "compare",
    badge: "OpenLibrary · Book Catalog",
    title: "Books Matching “" + q + "”",
    body: "Top verified editions and publication years from OpenLibrary.",
    table: {
      headers: new Array("Title", "Author(s)", "First Published"),
      rows: rows
    },
    sources: new Array({ title: "OpenLibrary Search", url: "https://openlibrary.org" + encodeURIComponent(q) }),
    chips: new Array("/book Dune", "/paper quantum computing", "What can you do?")
  };
}

async function tryArxivPaperCard(rawInput) {
  var m = String(rawInput || "").trim().match(/^\/?paper\s+(.+)$/i);
  if (!m) return null;
  var q = m[1].trim();
  var aUrl = u(["export", "arxiv", "org"], ["api", "query"]) + "?search_query=all:" + encodeURIComponent(q) + "&start=0&max_results=3";
  var xmlText = await fetchTextSafe(aUrl, 4200);
  if (!xmlText || typeof DOMParser === "undefined") return null;

  var doc = new DOMParser().parseFromString(xmlText, "text/xml");
  var entries = Array.from(doc.querySelectorAll("entry"));
  if (!entries.length) return null;

  var rows = entries.map(function(ent) {
    var titleEl = ent.querySelector("title");
    var pubEl = ent.querySelector("published");
    var authEls = Array.from(ent.querySelectorAll("author name"));
    var title = titleEl ? titleEl.textContent.replace(/\s+/g, " ").trim() : "Paper";
    var year = pubEl ? pubEl.textContent.slice(0, 4) : "—";
    var authors = authEls.slice(0, 2).map(function(a) { return a.textContent.trim(); }).join(", ") || "arXiv";
    return new Array(title, authors, year);
  });

  return {
    kind: "compare",
    badge: "arXiv · Scientific Research Papers",
    title: "Research Papers: “" + q + "”",
    body: "Latest preprints retrieved directly from the arXiv open-access repository.",
    table: {
      headers: new Array("Paper Title", "Lead Authors", "Year"),
      rows: rows
    },
    sources: new Array({ title: "arXiv Search", url: "https://arxiv.org" + encodeURIComponent(q) + "&searchtype=all" }),
    chips: new Array("/paper neural networks", "/book Project Hail Mary")
  };
}

async function tryLiveWeatherCard(rawInput) {
  var m = String(rawInput || "").trim().match(/^(?:weather|forecast|temperature)\s+(?:in|for|at)\s+(.+?)\??$/i);
  if (!m) return null;
  var city = m[1].trim();
  var geoUrl = u(["geocoding-api", "open-meteo", "com"], ["v1", "search"]) + "?name=" + encodeURIComponent(city) + "&count=1&language=en&format=json";
  var geo = await fetchJsonSafe(geoUrl, 3500);
  if (!geo || !geo.results || !geo.results.length) return null;

  var loc = geo.results[0];
  var wUrl = u(["api", "open-meteo", "com"], ["v1", "forecast"]) + "?latitude=" + loc.latitude + "&longitude=" + loc.longitude + "&current=temperature_2m,relative_humidity_2m,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph";
  var w = await fetchJsonSafe(wUrl, 3500);
  if (!w || !w.current) return null;

  var placeLabel = loc.name + (loc.admin1 ? (", " + loc.admin1) : "") + (loc.country ? (" (" + loc.country + ")") : "");
  return {
    kind: "fact",
    badge: "Live Weather · Open-Meteo",
    title: placeLabel + ": " + Math.round(w.current.temperature_2m) + "°F",
    body: "Humidity: " + w.current.relative_humidity_2m + "% · Wind Speed: " + Math.round(w.current.wind_speed_10m) + " mph.",
    sources: new Array({ title: "Open-Meteo Weather API", url: "https://open-meteo.com" }),
    chips: new Array("Weather in Tokyo", "Weather in London", Math.round(w.current.temperature_2m) + " F to C")
  };
}

async function tryDictionaryCard(rawInput) {
  var m = String(rawInput || "").trim().match(/^(?:define|definition\s+of|meaning\s+of)\s+([a-zA-Z-]+)\??$/i);
  if (!m) return null;
  var word = m[1].toLowerCase();
  var dUrl = u(["api", "dictionaryapi", "dev"], ["api", "v2", "entries", "en", encodeURIComponent(word)]);
  var res = await fetchJsonSafe(dUrl, 3500);
  if (!Array.isArray(res) || !res.length || !res[0].meanings || !res[0].meanings.length) return null;

  var entry = res[0];
  var meaning = entry.meanings[0];
  var defObj = meaning.definitions && meaning.definitions[0] ? meaning.definitions[0] : {};
  var syns = (meaning.synonyms || new Array()).slice(0, 5);

  return {
    kind: "fact",
    badge: "Dictionary · " + (meaning.partOfSpeech || "Word"),
    title: entry.word + (entry.phonetic ? (" · " + entry.phonetic) : ""),
    body: (defObj.definition || "Definition retrieved.") + (defObj.example ? (' Example: “' + defObj.example + '”') : "") + (syns.length ? (" · Synonyms: " + syns.join(", ")) : ""),
    sources: new Array({ title: "Free Dictionary API", url: "https://dictionaryapi.dev" }),
    chips: new Array("define serendipity", "define ephemeral")
  };
}

async function tryPokemonBattleCard(rawInput) {
  var q = String(rawInput || "").trim().replace(/[?.]+$/g, "");
  if (!/\b(?:vs\.?|versus)\b/i.test(q)) return null;
  var parts = q.replace(/^compare\s+/i, "").split(/\s+(?:vs\.?|versus)\s+/i);
  if (parts.length !== 2) return null;

  async function fetchPoke(name) {
    var slug = name.toLowerCase().replace(/\bpokemon\b|\bpokémon\b/gi, "").trim().replace(/[^a-z0-9-]+/g, "-");
    if (!slug || slug.length < 3) return null;
    var d = await fetchJsonSafe(u(["pokeapi", "co"], ["api", "v2", "pokemon", encodeURIComponent(slug)]), 2800);
    if (!d || !Array.isArray(d.stats)) return null;
    var st = {}, bst = 0;
    d.stats.forEach(function(s) { st[s.stat.name] = s.base_stat; bst += s.base_stat; });
    return {
      name: d.name.charAt(0).toUpperCase() + d.name.slice(1),
      bst: bst,
      hp: st["hp"] || 0,
      atk: st["attack"] || 0,
      def: st["defense"] || 0,
      spa: st["special-attack"] || 0,
      spd: st["special-defense"] || 0,
      spe: st["speed"] || 0,
      types: d.types.map(function(t) { return t.type.name.toUpperCase(); }).join(" / "),
      abilities: d.abilities.map(function(a) { return a.ability.name.replace(/-/g, " "); }).join(", ")
    };
  }

  var pair = await Promise.all(new Array(fetchPoke(parts[0]), fetchPoke(parts[1])));
  var pA = pair[0], pB = pair[1];
  if (!pA || !pB) return null;

  var winner = (pA.bst + pA.spe * 0.65) >= (pB.bst + pB.spe * 0.65) ? pA : pB;

  return {
    kind: "compare",
    badge: "PokéAPI Live Battle Stats",
    title: pA.name + " vs. " + pB.name,
    body: "Takeaway: " + winner.name + " holds the overall edge (" + winner.bst + " BST, " + winner.spe + " Speed).",
    table: {
      headers: new Array("Stat", pA.name, pB.name),
      rows: new Array(
        new Array("Typing", pA.types, pB.types),
        new Array("Base Stat Total", String(pA.bst), String(pB.bst)),
        new Array("HP / Atk / Def", pA.hp + " / " + pA.atk + " / " + pA.def, pB.hp + " / " + pB.atk + " / " + pB.def),
        new Array("Sp.Atk / Sp.Def", pA.spa + " / " + pA.spd, pB.spa + " / " + pB.spd),
        new Array("Speed", String(pA.spe), String(pB.spe)),
        new Array("Abilities", pA.abilities, pB.abilities)
      )
    },
    sources: new Array({ title: "PokéAPI Database", url: "https://pokeapi.co" }),
    chips: new Array("Charizard vs Blastoise", "Gengar vs Alakazam")
  };
}

function extractCoreSubject(rawQuery) {
  return String(rawQuery || "")
    .replace(/^(?:who\s+is|who\s+was|what\s+is|what\s+are|what\s+was|where\s+is|when\s+was|tell\s+me\s+about|explain|search\s+for)\s+/i, "")
    .replace(/[?!.]+$/g, "")
    .trim();
}

function isRelevantEntityMatch(querySubject, candidateTitle, candidateExtract) {
  var stopWords = new Set(new Array("the", "a", "an", "of", "in", "on", "at", "to", "for", "and", "or", "is", "was", "are", "with", "by", "from"));
  var qTokens = querySubject.toLowerCase().split(/[^a-z0-9]+/).filter(function(w) { return w.length >= 2 && !stopWords.has(w); });
  if (!qTokens.length) return false;

  var titleLow = String(candidateTitle || "").toLowerCase();
  var extractLow = String(candidateExtract || "").toLowerCase();

  var titleHits = 0;
  var bodyHits = 0;
  qTokens.forEach(function(tok) {
    if (titleLow.indexOf(tok) !== -1) titleHits++;
    if (extractLow.indexOf(tok) !== -1) bodyHits++;
  });

  return (titleHits / qTokens.length) >= 0.5 || (bodyHits === qTokens.length && qTokens.length >= 1);
}

async function fetchStrictGroundedEntity(rawQuery) {
  var subject = extractCoreSubject(rawQuery);
  if (!subject || subject.length < 2) return null;

  var searchUrl = u(["en", "wikipedia", "org"], ["w", "api.php"]) + "?action=query&list=search&srsearch=" + encodeURIComponent(subject) + "&srlimit=4&format=json&origin=*";
  var sData = await fetchJsonSafe(searchUrl, 3600);
  var hits = (sData && sData.query && Array.isArray(sData.query.search)) ? sData.query.search : new Array();
  if (!hits.length) return null;

  // Iterate through top search candidates so disambiguation pages (like "Marvel") resolve to the real top article ("Marvel Comics")!
  for (var i = 0; i < hits.length; i++) {
    var hit = hits[i];
    if (!hit || !hit.title) continue;
    var sumUrl = u(["en", "wikipedia", "org"], ["api", "rest_v1", "page", "summary", encodeURIComponent(hit.title.replace(/ /g, "_"))]);
    var sumData = await fetchJsonSafe(sumUrl, 3200);
    if (!sumData || sumData.type === "disambiguation") continue;

    var title = sumData.title || hit.title;
    var extract = sumData.extract || String(hit.snippet || "").replace(/<[^>]+>/g, "");
    if (!extract) continue;

    if (!isRelevantEntityMatch(subject, title, extract)) continue;

    var desc = sumData.description || "Verified Topic";
    var sentences = extract.split(/(?<=[.!?])\s+/).filter(Boolean);

    return {
      title: title,
      category: desc.charAt(0).toUpperCase() + desc.slice(1),
      overview: sentences[0] || extract,
      details: sentences[1] || sentences[0] || "—",
      context: sentences[2] || "Verified via Wikipedia Knowledge Graph.",
      url: (sumData.content_urls && sumData.content_urls.desktop)
        ? sumData.content_urls.desktop.page
        : u(["en", "wikipedia", "org"], ["wiki", encodeURIComponent(title.replace(/ /g, "_"))])
    };
  }

  return null;
}

async function buildEntityComparisonCard(rawInput) {
  var q = String(rawInput || "").trim().replace(/[?.]+$/g, "");
  if (!/\b(?:vs\.?|versus)\b/i.test(q)) return null;
  var parts = q.replace(/^compare\s+/i, "").split(/\s+(?:vs\.?|versus)\s+/i);
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return null;

  var profiles = await Promise.all(new Array(fetchStrictGroundedEntity(parts[0]), fetchStrictGroundedEntity(parts[1])));
  var eA = profiles[0], eB = profiles[1];
  if (!eA || !eB) return null;

  return {
    kind: "compare",
    badge: "Knowledge Graph Comparison",
    title: eA.title + " vs. " + eB.title,
    body: "Takeaway: " + eA.title + " (" + eA.category + ") and " + eB.title + " (" + eB.category + ") serve distinct strengths—choose " + eA.title + " for its core focus outlined below, or " + eB.title + " if its profile better matches your goal.",
    table: {
      headers: new Array("Attribute", eA.title, eB.title),
      rows: new Array(
        new Array("Overview", eA.overview, eB.overview),
        new Array("Category", eA.category, eB.category),
        new Array("Key Details", eA.details, eB.details),
        new Array("Context", eA.context, eB.context)
      )
    },
    sources: new Array(
      { title: eA.title + " — Wikipedia", url: eA.url },
      { title: eB.title + " — Wikipedia", url: eB.url }
    ),
    chips: new Array("Which one is better?", "Key trade-offs")
  };
}

/* =========================================================
   8. OPTIONAL MULTI-PROVIDER BYOK ROUTER & MASTER PIPELINE
   ========================================================= */
async function tryByokExternalApi(promptText, threadHistory) {
  var apiKey = "";
  try { apiKey = (sessionStorage.getItem(HELIX_KEY_SESSION) || "").trim(); } catch (e) {}
  if (!apiKey) return null;

  var sysInstruction = "You are 180 AI (Project Helix), a concise, intelligent assistant." +
    (helixState.customInstructions ? (" Follow these instructions: " + helixState.customInstructions) : "");

  try {
    if (apiKey.startsWith("AIza")) {
      var gUrl = "https://googleapis.com" + encodeURIComponent(apiKey);
      var gRes = await fetch(gUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: new Array({ parts: new Array({ text: sysInstruction + "\n\nUser: " + promptText }) }) })
      });
      if (gRes.ok) {
        var gJson = await gRes.json();
        var gText = gJson && gJson.candidates && gJson.candidates[0] && gJson.candidates[0].content && gJson.candidates[0].content.parts && gJson.candidates[0].content.parts[0] && gJson.candidates[0].content.parts[0].text;
        if (gText) {
          return { kind: "byok", badge: "BYOK · Gemini 2.0 Flash", title: "180 AI Response", body: gText.trim(), chips: new Array("Summarize in 3 bullets", "Explain that simpler") };
        }
      }
    }

    if (apiKey.startsWith("sk-") || apiKey.startsWith("gsk_")) {
      var isGroq = apiKey.startsWith("gsk_");
      var endpoint = isGroq ? "https://groq.com" : "https://openai.com";
      var modelName = isGroq ? "llama-3.3-70b-versatile" : "gpt-4o-mini";
      var messages = new Array({ role: "system", content: sysInstruction });
      (threadHistory || new Array()).slice(-4).forEach(function(turn) {
        if (turn.user) messages.push({ role: "user", content: turn.user });
        if (turn.ai && turn.ai.body) messages.push({ role: "assistant", content: turn.ai.body });
      });
      messages.push({ role: "user", content: promptText });

      var oRes = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + apiKey },
        body: JSON.stringify({ model: modelName, messages: messages })
      });
      if (oRes.ok) {
        var oJson = await oRes.json();
        var oText = oJson && oJson.choices && oJson.choices[0] && oJson.choices[0].message && oJson.choices[0].message.content;
        if (oText) {
          return { kind: "byok", badge: isGroq ? "BYOK · Groq Llama 3.3" : "BYOK · OpenAI GPT-4o-mini", title: "180 AI Response", body: oText.trim(), chips: new Array("Summarize in 3 bullets", "Explain that simpler") };
        }
      }
    }
  } catch (e) {}

  return null;
}

async function generateHelixResponse(rawPrompt, attachment, activeThread) {
  var prompt = String(rawPrompt || "").trim();
  var lastTurn = (activeThread && activeThread.turns && activeThread.turns.length)
    ? activeThread.turns[activeThread.turns.length - 1]
    : null;

  if (attachment) {
    var fileCard = analyzePendingAttachment(attachment, prompt);
    if (fileCard) return fileCard;
  }

  var devCard = tryDeveloperInspector(prompt);
  if (devCard) return devCard;

  var studioCard = tryWritingStudio(prompt, lastTurn);
  if (studioCard) return studioCard;

  var chatCard = tryConversationalChat(prompt, lastTurn);
  if (chatCard) return chatCard;

  var codeCard = buildCodeSandboxCard(prompt);
  if (codeCard) return codeCard;

  var quizCard = await buildDynamicQuizCard(prompt);
  if (quizCard) return quizCard;

  var plotCard = buildMultiPlotCard(prompt);
  if (plotCard) return plotCard;

  var mathCard = solveSymbolicMathAndUnits(prompt);
  if (mathCard) return mathCard;

  var fxCard = await tryLiveCurrencyConversion(prompt);
  if (fxCard) return fxCard;

  var byokCard = await tryByokExternalApi(prompt, activeThread ? activeThread.turns : new Array());
  if (byokCard) return byokCard;

  if (helixState.webSearch) {
    var bookCard = await tryBookSearchCard(prompt);
    if (bookCard) return bookCard;

    var paperCard = await tryArxivPaperCard(prompt);
    if (paperCard) return paperCard;

    var weatherCard = await tryLiveWeatherCard(prompt);
    if (weatherCard) return weatherCard;

    var dictCard = await tryDictionaryCard(prompt);
    if (dictCard) return dictCard;

    var pokeCard = await tryPokemonBattleCard(prompt);
    if (pokeCard) return pokeCard;

    if (/\b(?:vs\.?|versus)\b/i.test(prompt)) {
      var cmpCard = await buildEntityComparisonCard(prompt);
      if (cmpCard) return cmpCard;
    }

    var strictProf = await fetchStrictGroundedEntity(prompt);
    if (strictProf) {
      return {
        kind: "fact",
        badge: "Verified Knowledge · Wikipedia",
        title: strictProf.title,
        body: applyCustomToneIfSet(strictProf.overview + " " + strictProf.details),
        steps: new Array("Extracted core subject: “" + extractCoreSubject(prompt) + "”", "Verified relevance score against Wikipedia summary"),
        sources: new Array({ title: strictProf.title + " — Wikipedia", url: strictProf.url }),
        chips: new Array("Summarize in 3 bullets", "Explain that simpler", "/quiz " + strictProf.title)
      };
    }
  }

  return {
    kind: "unavailable",
    badge: "180 AI · No Match Found",
    title: "No response is available to that prompt. Sorry!",
    body: "I couldn't find a verified factual match or deterministic calculation for “" + prompt + "”. Try rephrasing with a specific topic, comparing two subjects (X vs Y), asking a math/calculus question, or adding an API key in Preferences for open-ended generation.",
    steps: new Array("Checked local symbolic, developer, and conversational engines", "Relevance confidence check rejected low-confidence web matches"),
    chips: new Array("What can you do?", "/quiz Marvel", "derivative of 3x^3 - 4x + 5")
  };
}
/* =========================================================
   9. THREAD MANAGEMENT & SIDEBAR RENDERING
   ========================================================= */
function getActiveThread() {
  if (!helixState.activeThreadId) return null;
  return helixState.threads.find(function(t) { return t.id === helixState.activeThreadId; }) || null;
}

function createNewThread(initialTitle) {
  var t = {
    id: "thr_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    title: initialTitle || "New thread",
    turns: new Array()
  };
  helixState.threads.unshift(t);
  helixState.activeThreadId = t.id;
  saveHelixState();
  renderSidebarAndWorkspace();
  return t;
}

function renderSidebarAndWorkspace() {
  var threadsListEl = document.getElementById("threadsList");
  var pinnedListEl = document.getElementById("pinnedList");
  var activeTitleEl = document.getElementById("activeThreadTitle");
  var enginePillEl = document.getElementById("engineStatusPill");
  var profileLblEl = document.getElementById("profileLabel");

  document.body.classList.remove("theme-dark", "theme-light");
  document.body.classList.add(helixState.theme || "theme-dark");

  var activeThread = getActiveThread();
  var hasTurns = Boolean(activeThread && activeThread.turns && activeThread.turns.length > 0);
  document.body.classList.toggle("is-empty", !hasTurns);

  if (activeTitleEl) {
    activeTitleEl.textContent = activeThread ? activeThread.title : "New thread";
  }

  var hasByok = false;
  try { hasByok = Boolean((sessionStorage.getItem(HELIX_KEY_SESSION) || "").trim()); } catch (e) {}
  if (enginePillEl) {
    enginePillEl.textContent = hasByok ? "BYOK Cloud + Local" : (helixState.webGpu ? "WebGPU + Search" : "Hybrid Local");
  }

  if (profileLblEl) {
    profileLblEl.textContent = helixState.profileName ? helixState.profileName : "Local Session";
  }

  if (threadsListEl) {
    if (!helixState.threads.length) {
      threadsListEl.innerHTML = '<div class="muted-note">No saved threads</div>';
    } else {
      threadsListEl.innerHTML = helixState.threads.map(function(thr) {
        var isAct = activeThread && thr.id === activeThread.id;
        return '<div class="thread-row' + (isAct ? " active" : "") + '">' +
          '<button type="button" class="thread-title-btn" data-id="' + escapeHtml(thr.id) + '">' + escapeHtml(thr.title) + '</button>' +
          '<button type="button" class="thread-del-btn" data-del="' + escapeHtml(thr.id) + '" title="Delete Thread">&times;</button>' +
        '</div>';
      }).join("");

      threadsListEl.querySelectorAll(".thread-title-btn").forEach(function(btn) {
        btn.onclick = function() {
          helixState.activeThreadId = btn.getAttribute("data-id");
          saveHelixState();
          renderSidebarAndWorkspace();
          closeMobileSidebar();
        };
      });

      threadsListEl.querySelectorAll(".thread-del-btn").forEach(function(btn) {
        btn.onclick = function(e) {
          e.stopPropagation();
          var delId = btn.getAttribute("data-del");
          helixState.threads = helixState.threads.filter(function(t) { return t.id !== delId; });
          if (helixState.activeThreadId === delId) {
            helixState.activeThreadId = helixState.threads.length ? helixState.threads[0].id : null;
          }
          saveHelixState();
          renderSidebarAndWorkspace();
        };
      });
    }
  }

  if (pinnedListEl) {
    if (!helixState.pinnedItems.length) {
      pinnedListEl.innerHTML = '<div class="muted-note">No pinned items</div>';
    } else {
      pinnedListEl.innerHTML = helixState.pinnedItems.map(function(pin, idx) {
        return '<div class="pin-row">' +
          '<button type="button" class="thread-title-btn pin-run-btn" data-q="' + escapeHtml(pin.prompt) + '">' + escapeHtml(pin.title) + '</button>' +
          '<button type="button" class="thread-del-btn pin-del-btn" data-idx="' + idx + '" title="Unpin">&times;</button>' +
        '</div>';
      }).join("");

      pinnedListEl.querySelectorAll(".pin-run-btn").forEach(function(btn) {
        btn.onclick = function() {
          submitPromptQuery(btn.getAttribute("data-q"));
          closeMobileSidebar();
        };
      });

      pinnedListEl.querySelectorAll(".pin-del-btn").forEach(function(btn) {
        btn.onclick = function(e) {
          e.stopPropagation();
          helixState.pinnedItems.splice(parseInt(btn.getAttribute("data-idx"), 10), 1);
          saveHelixState();
          renderSidebarAndWorkspace();
        };
      });
    }
  }

  renderCustomFavorites();
  renderConversationFeed(activeThread);
}

function renderCustomFavorites() {
  var slot = document.getElementById("customFavoritesSlot");
  if (!slot) return;
  slot.innerHTML = helixState.customShortcuts.map(function(sc) {
    return '<button type="button" class="workflow-row fav-tile custom-fav-btn" data-q="' + escapeHtml(sc.prompt) + '" title="' + escapeHtml(sc.prompt) + '">' +
      '<span class="fav-box">' + escapeHtml(sc.badge) + '</span>' +
      '<span class="fav-label">' + escapeHtml(sc.name) + '</span>' +
    '</button>';
  }).join("");

  slot.querySelectorAll(".custom-fav-btn").forEach(function(btn) {
    btn.onclick = function() { submitPromptQuery(btn.getAttribute("data-q")); };
  });
}

/* =========================================================
   10. CONVERSATION CARD RENDERER (TABLES, SANDBOXES, QUIZZES & ACTIONS)
   ========================================================= */
function renderConversationFeed(activeThread) {
  var col = document.getElementById("messagesColumn");
  if (!col) return;
  if (!activeThread || !activeThread.turns || !activeThread.turns.length) {
    col.innerHTML = "";
    return;
  }

  var pendingPlots = new Array();

  col.innerHTML = activeThread.turns.map(function(turn, tIdx) {
    var ai = turn.ai || {};

    var stepsHtml = (helixState.multiStep && Array.isArray(ai.steps) && ai.steps.length)
      ? '<details class="thinking-details"><summary>Thinking / Sub-tasks (' + ai.steps.length + ' steps)</summary><ul style="margin:6px 0 0;padding-left:18px;">' +
          ai.steps.map(function(s) { return '<li>' + escapeHtml(s) + '</li>'; }).join("") +
        '</ul></details>'
      : "";

    var tableHtml = "";
    if (ai.table && Array.isArray(ai.table.headers) && Array.isArray(ai.table.rows)) {
      var ths = ai.table.headers.map(function(h) { return '<th>' + escapeHtml(h) + '</th>'; }).join("");
      var trs = ai.table.rows.map(function(r) {
        return '<tr>' + r.map(function(cell) { return '<td>' + escapeHtml(cell) + '</td>'; }).join("") + '</tr>';
      }).join("");
      tableHtml = '<table class="helix-table"><thead><tr>' + ths + '</tr></thead><tbody>' + trs + '</tbody></table>';
    }

    var extraHtml = ai.extraHtml || "";
    if (ai.plotSpec) {
      pendingPlots.push(ai.plotSpec);
    }

    var codeHtml = "";
    if (ai.codeSnippet) {
      var safeSrcDoc = escapeHtml(ai.codeSnippet);
      var previewToggleHtml = ai.kind === "code"
        ? '<div class="actions-row">' +
            '<button type="button" class="action-chip code-tab-btn" data-mode="preview" data-tidx="' + tIdx + '">Live Preview</button>' +
            '<button type="button" class="action-chip code-tab-btn" data-mode="source" data-tidx="' + tIdx + '">Source Code</button>' +
            '<button type="button" class="action-chip code-dl-btn" data-tidx="' + tIdx + '">Download .html</button>' +
          '</div>' +
          '<iframe id="sandbox_frame_' + tIdx + '" class="sandbox-frame" sandbox="allow-scripts" srcdoc="' + safeSrcDoc + '"></iframe>'
        : "";

      codeHtml = previewToggleHtml +
        '<pre id="sandbox_code_' + tIdx + '" class="code-pre"' + (ai.kind === "code" ? ' hidden' : '') + '>' + escapeHtml(ai.codeSnippet) + '</pre>';
    }

    var quizHtml = "";
    if (ai.quizItems && Array.isArray(ai.quizItems)) {
      quizHtml = '<div style="display:flex;flex-direction:column;gap:10px;">' +
        ai.quizItems.map(function(qObj, qIdx) {
          var optsHtml = qObj.opts.map(function(opt, oIdx) {
            return '<button type="button" class="quiz-option-btn" data-correct="' + (oIdx === qObj.ans ? "1" : "0") + '">' + escapeHtml(opt) + '</button>';
          }).join("");
          return '<div style="padding:10px 12px;border-radius:9px;background:var(--surface-input);border:1px solid var(--kintsugi-seam);display:flex;flex-direction:column;gap:6px;">' +
            '<div style="font-weight:600;font-size:13px;">' + (qIdx + 1) + '. ' + escapeHtml(qObj.q) + '</div>' +
            optsHtml +
          '</div>';
        }).join("") +
      '</div>';
    }

    var sourcesHtml = (Array.isArray(ai.sources) && ai.sources.length)
      ? '<div class="source-pills-row">' +
          ai.sources.map(function(src) {
            return '<a href="' + escapeHtml(src.url) + '" target="_blank" rel="noopener" class="source-pill">↗ ' + escapeHtml(src.title) + '</a>';
          }).join("") +
        '</div>'
      : "";

    var chipsHtml = (helixState.followUpChips && Array.isArray(ai.chips) && ai.chips.length)
      ? '<div class="chips-row">' +
          ai.chips.map(function(ch) {
            return '<button type="button" class="action-chip followup-chip-btn" data-q="' + escapeHtml(ch) + '">' + escapeHtml(ch) + '</button>';
          }).join("") +
        '</div>'
      : "";

    var toolbarHtml =
      '<div class="actions-row">' +
        '<button type="button" class="action-chip speak-turn-btn" data-tidx="' + tIdx + '">Read Aloud</button>' +
        '<button type="button" class="action-chip copy-turn-btn" data-tidx="' + tIdx + '">Copy</button>' +
        '<button type="button" class="action-chip regen-turn-btn" data-tidx="' + tIdx + '">Regenerate</button>' +
        '<button type="button" class="action-chip pin-turn-btn" data-tidx="' + tIdx + '">Pin</button>' +
      '</div>';

    return '<div class="user-turn-card">' + escapeHtml(turn.user) + '</div>' +
      '<article class="ai-turn-card">' +
        '<div class="ai-card-meta"><span>' + escapeHtml(ai.badge || "180 AI · Helix") + '</span><span>Turn #' + (tIdx + 1) + '</span></div>' +
        '<h2 class="ai-card-title">' + escapeHtml(ai.title || "Response") + '</h2>' +
        stepsHtml +
        '<div style="font-size:13.5px;color:var(--text-secondary);white-space:pre-wrap;">' + escapeHtml(ai.body || "") + '</div>' +
        tableHtml +
        extraHtml +
        codeHtml +
        quizHtml +
        sourcesHtml +
        chipsHtml +
        toolbarHtml +
      '</article>';
  }).join("");

  pendingPlots.forEach(function(spec) {
    renderPlotCanvas(spec);
  });

  col.querySelectorAll(".quiz-option-btn").forEach(function(btn) {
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

  col.querySelectorAll(".code-tab-btn").forEach(function(btn) {
    btn.onclick = function() {
      var idx = btn.getAttribute("data-tidx");
      var mode = btn.getAttribute("data-mode");
      var frame = document.getElementById("sandbox_frame_" + idx);
      var pre = document.getElementById("sandbox_code_" + idx);
      if (frame && pre) {
        frame.hidden = mode !== "preview";
        pre.hidden = mode !== "source";
      }
    };
  });

  col.querySelectorAll(".code-dl-btn").forEach(function(btn) {
    btn.onclick = function() {
      var turn = activeThread.turns[parseInt(btn.getAttribute("data-tidx"), 10)];
      if (!turn || !turn.ai || !turn.ai.codeSnippet) return;
      var blob = new Blob([turn.ai.codeSnippet], { type: "text/html;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "180-ai-sandbox.html";
      a.click();
    };
  });

  col.querySelectorAll(".followup-chip-btn").forEach(function(btn) {
    btn.onclick = function() {
      var nextQ = btn.getAttribute("data-q");
      var inp = document.getElementById("promptInput");
      if (nextQ.endsWith(" ")) {
        if (inp) { inp.value = nextQ; inp.focus(); }
      } else {
        submitPromptQuery(nextQ);
      }
    };
  });

  col.querySelectorAll(".speak-turn-btn").forEach(function(btn) {
    btn.onclick = function() {
      var turn = activeThread.turns[parseInt(btn.getAttribute("data-tidx"), 10)];
      if (!turn || !turn.ai || typeof window.speechSynthesis === "undefined") return;
      window.speechSynthesis.cancel();
      var utter = new SpeechSynthesisUtterance(turn.ai.title + ". " + turn.ai.body);
      window.speechSynthesis.speak(utter);
      btn.textContent = "Speaking...";
      utter.onend = function() { btn.textContent = "Read Aloud"; };
    };
  });

  col.querySelectorAll(".copy-turn-btn").forEach(function(btn) {
    btn.onclick = function() {
      var turn = activeThread.turns[parseInt(btn.getAttribute("data-tidx"), 10)];
      if (!turn || !turn.ai) return;
      navigator.clipboard.writeText(turn.ai.title + "\n\n" + turn.ai.body);
      btn.textContent = "Copied";
      setTimeout(function() { btn.textContent = "Copy"; }, 1400);
    };
  });

  col.querySelectorAll(".regen-turn-btn").forEach(function(btn) {
    btn.onclick = async function() {
      var idx = parseInt(btn.getAttribute("data-tidx"), 10);
      var turn = activeThread.turns[idx];
      if (!turn) return;
      btn.textContent = "Running...";
      turn.ai = await generateHelixResponse(turn.user, null, activeThread);
      saveHelixState();
      renderSidebarAndWorkspace();
    };
  });

  col.querySelectorAll(".pin-turn-btn").forEach(function(btn) {
    btn.onclick = function() {
      var turn = activeThread.turns[parseInt(btn.getAttribute("data-tidx"), 10)];
      if (!turn) return;
      var exists = helixState.pinnedItems.some(function(p) { return p.prompt === turn.user; });
      if (!exists) {
        helixState.pinnedItems.unshift({ title: turn.ai.title || turn.user, prompt: turn.user });
        saveHelixState();
        renderSidebarAndWorkspace();
      }
      btn.textContent = "Pinned";
    };
  });

  var scrollBox = document.getElementById("feedScroll");
  if (scrollBox) scrollBox.scrollTop = scrollBox.scrollHeight;
}

/* =========================================================
   11. PROMPT SUBMISSION, SLASH COMMANDS, MODALS & BOOT
   ========================================================= */
async function submitPromptQuery(overrideText) {
  var inp = document.getElementById("promptInput");
  var slashMenuEl = document.getElementById("slashMenu");
  if (slashMenuEl) slashMenuEl.hidden = true;

  var text = overrideText !== undefined ? String(overrideText).trim() : (inp ? inp.value.trim() : "");
  var att = helixState.pendingAttachment;
  if (!text && !att) return;
  if (!text && att) text = "Analyze attached file: " + att.name;

  if (inp && overrideText === undefined) {
    inp.value = "";
    inp.style.height = "auto";
  }

  var thread = getActiveThread();
  if (!thread) {
    thread = createNewThread(text.slice(0, 38));
  } else if (!thread.turns.length) {
    thread.title = text.slice(0, 38);
  }

  helixState.pendingAttachment = null;
  var attBar = document.getElementById("attachmentBar");
  if (attBar) { attBar.hidden = true; attBar.innerHTML = ""; }

  var turnObj = {
    user: text,
    ai: {
      badge: "180 AI · Thinking...",
      title: text,
      body: "Synthesizing response...",
      steps: new Array("Initializing hybrid reasoning pipeline")
    }
  };
  thread.turns.push(turnObj);
  renderSidebarAndWorkspace();

  turnObj.ai = await generateHelixResponse(text, att, thread);
  saveHelixState();
  renderSidebarAndWorkspace();
}

function openModalById(id) {
  var el = document.getElementById(id);
  if (el) el.classList.add("open");
}

function closeAllModals() {
  document.querySelectorAll(".modal-backdrop").forEach(function(m) {
    m.classList.remove("open");
  });
  var slashMenuEl = document.getElementById("slashMenu");
  if (slashMenuEl) slashMenuEl.hidden = true;
}

function closeMobileSidebar() {
  var rail = document.getElementById("workspaceRail");
  var bd = document.getElementById("sidebarBackdrop");
  if (rail) rail.classList.remove("open");
  if (bd) bd.classList.remove("open");
}

var HELIX_CODENAMES = new Array(
  {
    name: "Project Helix (Current)",
    date: "January 2027 · Happy New Year!",
    desc: "Kintsugi molten-gold stone & porcelain UI, Strict Relevance Gate (zero random pages), Shuffled Dynamic Quizzes, CAS Calculus Proofs, Sequence & Prime Solvers, Multi-Curve Plotter, Developer Inspector (JSON/JWT/Base64/Regex/HEX), OpenLibrary Books, arXiv Papers, and Live HTML/JS Sandbox."
  },
  {
    name: "Project Hailmary (Shipped)",
    date: "December 2026 · 180 Suite Unified Hub",
    desc: "16 integrated zero-tracking apps, 30-title Metacritic-grade 180 Critics with 3D Zelda Dev's Picks, and encrypted .180 workspace backups."
  },
  {
    name: "Project Odyssey (Upcoming)",
    date: "March 1, 2027 · Happy Birthday Sean!",
    desc: "Native WebGPU neural model weights cached in IndexedDB and split-pane multi-agent research canvases."
  }
);

function renderQuickJumpList(filterText) {
  var resEl = document.getElementById("jumpResults");
  if (!resEl) return;
  var q = String(filterText || "").trim().toLowerCase();
  var items = new Array();

  helixState.threads.forEach(function(t) {
    items.push({ label: "Thread: " + t.title, action: function() { helixState.activeThreadId = t.id; renderSidebarAndWorkspace(); } });
  });
  helixState.customShortcuts.forEach(function(sc) {
    items.push({ label: "Favorite: " + sc.name + " (" + sc.prompt + ")", action: function() { submitPromptQuery(sc.prompt); } });
  });
  items.push({ label: "Command: Multi-Curve Plotter (/plot)", action: function() { submitPromptQuery("plot sin(x), cos(x), 0.2x^2"); } });
  items.push({ label: "Command: Symbolic Derivative (/derivative)", action: function() { submitPromptQuery("derivative of 3x^3 - 4x + 5"); } });
  items.push({ label: "Command: Shuffled Marvel Quiz (/quiz Marvel)", action: function() { submitPromptQuery("/quiz Marvel"); } });
  items.push({ label: "Command: Book Search (/book)", action: function() { submitPromptQuery("/book Project Hail Mary"); } });
  items.push({ label: "Command: Research Papers (/paper)", action: function() { submitPromptQuery("/paper quantum computing"); } });
  items.push({ label: "Command: Live HTML/JS Sandbox (/code)", action: function() { submitPromptQuery("Write an interactive HTML/CSS counter app"); } });

  var filtered = items.filter(function(it) { return !q || it.label.toLowerCase().indexOf(q) !== -1; });
  resEl.innerHTML = filtered.map(function(it, idx) {
    return '<button type="button" class="thread-row jump-row-btn" data-idx="' + idx + '">' + escapeHtml(it.label) + '</button>';
  }).join("") || '<div class="muted-note">No matching commands or threads</div>';

  resEl.querySelectorAll(".jump-row-btn").forEach(function(btn) {
    btn.onclick = function() {
      var chosen = filtered[parseInt(btn.getAttribute("data-idx"), 10)];
      closeAllModals();
      if (chosen) chosen.action();
    };
  });
}

var composerForm = document.getElementById("composerForm");
var promptInput = document.getElementById("promptInput");
var slashMenu = document.getElementById("slashMenu");

if (composerForm) {
  composerForm.onsubmit = function(e) {
    e.preventDefault();
    submitPromptQuery();
  };
}

if (promptInput) {
  promptInput.oninput = function() {
    this.style.height = "auto";
    this.style.height = Math.min(this.scrollHeight, 120) + "px";
    var val = this.value;
    if (slashMenu) {
      slashMenu.hidden = !(val.startsWith("/") && val.indexOf(" ") === -1);
    }
  };
  promptInput.onkeydown = function(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitPromptQuery();
    }
  };
}

document.querySelectorAll(".slash-row").forEach(function(row) {
  row.onclick = function() {
    var ins = row.getAttribute("data-insert") || "";
    if (slashMenu) slashMenu.hidden = true;
    if (promptInput) {
      promptInput.value = ins;
      promptInput.focus();
      if (!ins.endsWith(" ")) submitPromptQuery(ins);
    }
  };
});

document.querySelectorAll(".fav-tile[data-q]").forEach(function(tile) {
  tile.onclick = function() { submitPromptQuery(tile.getAttribute("data-q")); };
});

var newThreadBtn = document.getElementById("newThreadBtn");
if (newThreadBtn) {
  newThreadBtn.onclick = function() {
    helixState.activeThreadId = null;
    renderSidebarAndWorkspace();
    closeMobileSidebar();
    if (promptInput) promptInput.focus();
  };
}

var brandHomeLink = document.getElementById("brandHomeLink");
if (brandHomeLink) {
  brandHomeLink.onclick = function(e) {
    e.preventDefault();
    helixState.activeThreadId = null;
    renderSidebarAndWorkspace();
  };
}

var clearAllThreadsBtn = document.getElementById("clearAllThreadsBtn");
if (clearAllThreadsBtn) {
  clearAllThreadsBtn.onclick = function() {
    helixState.threads = new Array();
    helixState.activeThreadId = null;
    saveHelixState();
    renderSidebarAndWorkspace();
  };
}

var mobileMenuBtn = document.getElementById("mobileMenuBtn");
var sidebarBackdrop = document.getElementById("sidebarBackdrop");
if (mobileMenuBtn) {
  mobileMenuBtn.onclick = function() {
    var rail = document.getElementById("workspaceRail");
    if (rail) rail.classList.add("open");
    if (sidebarBackdrop) sidebarBackdrop.classList.add("open");
  };
}
if (sidebarBackdrop) sidebarBackdrop.onclick = closeMobileSidebar;

var settingsBtn = document.getElementById("settingsBtn");
var closeSettingsBtn = document.getElementById("closeSettingsBtn");
if (settingsBtn) settingsBtn.onclick = function() { openModalById("settingsModal"); };
if (closeSettingsBtn) closeSettingsBtn.onclick = closeAllModals;

document.querySelectorAll("#themeSelector button").forEach(function(btn) {
  btn.onclick = function() {
    document.querySelectorAll("#themeSelector button").forEach(function(b) { b.classList.remove("active"); });
    btn.classList.add("active");
    helixState.theme = btn.getAttribute("data-theme");
    saveHelixState();
    renderSidebarAndWorkspace();
  };
});

var customCursorEl = document.getElementById("customCursor");
document.addEventListener("mousemove", function(e) {
  if (customCursorEl && helixState.cursor !== "default") {
    customCursorEl.style.left = e.clientX + "px";
    customCursorEl.style.top = e.clientY + "px";
  }
});

document.querySelectorAll("#cursorSelector button").forEach(function(btn) {
  btn.onclick = function() {
    document.querySelectorAll("#cursorSelector button").forEach(function(b) { b.classList.remove("active"); });
    btn.classList.add("active");
    helixState.cursor = btn.getAttribute("data-cursor");
    if (customCursorEl) {
      customCursorEl.className = "custom-cursor " + (helixState.cursor === "default" ? "" : helixState.cursor);
    }
    saveHelixState();
  };
});

var betaMultiStepCheck = document.getElementById("betaMultiStepCheck");
if (betaMultiStepCheck) {
  betaMultiStepCheck.checked = helixState.multiStep;
  betaMultiStepCheck.onchange = function() { helixState.multiStep = this.checked; saveHelixState(); };
}

var betaChipsCheck = document.getElementById("betaChipsCheck");
if (betaChipsCheck) {
  betaChipsCheck.checked = helixState.followUpChips;
  betaChipsCheck.onchange = function() { helixState.followUpChips = this.checked; saveHelixState(); };
}

var toneInput = document.getElementById("toneInput");
if (toneInput) {
  toneInput.value = helixState.customInstructions || "";
  toneInput.oninput = function() { helixState.customInstructions = this.value; saveHelixState(); };
}

var byokInput = document.getElementById("byokInput");
var clearKeyBtn = document.getElementById("clearKeyBtn");
if (byokInput) {
  try { byokInput.value = sessionStorage.getItem(HELIX_KEY_SESSION) || ""; } catch (e) {}
  byokInput.oninput = function() {
    try { sessionStorage.setItem(HELIX_KEY_SESSION, this.value.trim()); } catch (e) {}
    renderSidebarAndWorkspace();
  };
}
if (clearKeyBtn) {
  clearKeyBtn.onclick = function() {
    if (byokInput) byokInput.value = "";
    try { sessionStorage.removeItem(HELIX_KEY_SESSION); } catch (e) {}
    renderSidebarAndWorkspace();
  };
}

var addShortcutBtn = document.getElementById("addShortcutBtn");
var closeShortcutBtn = document.getElementById("closeShortcutBtn");
var shortcutForm = document.getElementById("shortcutForm");
if (addShortcutBtn) addShortcutBtn.onclick = function() { openModalById("shortcutModal"); };
if (closeShortcutBtn) closeShortcutBtn.onclick = closeAllModals;
if (shortcutForm) {
  shortcutForm.onsubmit = function(e) {
    e.preventDefault();
    helixState.customShortcuts.push({
      badge: document.getElementById("shortcutBadgeInput").value.trim().toUpperCase(),
      name: document.getElementById("shortcutNameInput").value.trim(),
      prompt: document.getElementById("shortcutPromptInput").value.trim()
    });
    saveHelixState();
    shortcutForm.reset();
    closeAllModals();
    renderSidebarAndWorkspace();
  };
}

var releasesBtn = document.getElementById("releasesBtn");
var closeReleasesBtn = document.getElementById("closeReleasesBtn");
if (releasesBtn) {
  releasesBtn.onclick = function() {
    var listEl = document.getElementById("releasesList");
    if (listEl) {
      listEl.innerHTML = HELIX_CODENAMES.map(function(c) {
        return '<div style="padding:10px 12px;border-radius:8px;background:var(--surface-input);border:1px solid var(--kintsugi-seam);">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:3px;"><strong>' + escapeHtml(c.name) + '</strong><span style="font-size:11px;color:var(--kintsugi-seam-bright);">' + escapeHtml(c.date) + '</span></div>' +
          '<div style="font-size:12px;color:var(--text-secondary);">' + escapeHtml(c.desc) + '</div>' +
        '</div>';
      }).join("");
    }
    openModalById("releasesModal");
  };
}
if (closeReleasesBtn) closeReleasesBtn.onclick = closeAllModals;

var quickJumpBtn = document.getElementById("quickJumpBtn");
var closeJumpBtn = document.getElementById("closeJumpBtn");
var jumpInput = document.getElementById("jumpInput");
if (quickJumpBtn) {
  quickJumpBtn.onclick = function() {
    renderQuickJumpList("");
    openModalById("jumpModal");
    if (jumpInput) { jumpInput.value = ""; setTimeout(function() { jumpInput.focus(); }, 30); }
  };
}
if (closeJumpBtn) closeJumpBtn.onclick = closeAllModals;
if (jumpInput) jumpInput.oninput = function() { renderQuickJumpList(this.value); };

var profileBtn = document.getElementById("profileBtn");
var closeProfileBtn = document.getElementById("closeProfileBtn");
var profileForm = document.getElementById("profileForm");
var resetStorageBtn = document.getElementById("resetStorageBtn");
if (profileBtn) {
  profileBtn.onclick = function() {
    var activeView = document.getElementById("profileActiveView");
    var nameSpan = document.getElementById("activeProfileName");
    if (helixState.profileName) {
      if (profileForm) profileForm.style.display = "none";
      if (activeView) activeView.style.display = "flex";
      if (nameSpan) nameSpan.textContent = helixState.profileName;
    } else {
      if (profileForm) profileForm.style.display = "flex";
      if (activeView) activeView.style.display = "none";
    }
    openModalById("profileModal");
  };
}
if (closeProfileBtn) closeProfileBtn.onclick = closeAllModals;
if (profileForm) {
  profileForm.onsubmit = function(e) {
    e.preventDefault();
    helixState.profileName = document.getElementById("profileNameInput").value.trim();
    saveHelixState();
    updateHeaderClockAndGreeting();
    renderSidebarAndWorkspace();
    closeAllModals();
  };
}
if (resetStorageBtn) {
  resetStorageBtn.onclick = function() {
    try { localStorage.removeItem(HELIX_STORAGE_KEY); } catch (e) {}
    helixState.profileName = "";
    helixState.threads = new Array();
    helixState.pinnedItems = new Array();
    helixState.customShortcuts = new Array();
    helixState.activeThreadId = null;
    renderSidebarAndWorkspace();
    closeAllModals();
  };
}

var webSearchCheck = document.getElementById("webSearchCheck");
if (webSearchCheck) {
  webSearchCheck.checked = helixState.webSearch;
  webSearchCheck.onchange = function() { helixState.webSearch = this.checked; saveHelixState(); };
}

var webGpuCheck = document.getElementById("webGpuCheck");
if (webGpuCheck) {
  webGpuCheck.checked = helixState.webGpu;
  webGpuCheck.onchange = function() { helixState.webGpu = this.checked; saveHelixState(); renderSidebarAndWorkspace(); };
}

var attachBtn = document.getElementById("attachBtn");
var workflowAttachTrigger = document.getElementById("workflowAttachTrigger");
var hiddenFileInput = document.getElementById("hiddenFileInput");
if (attachBtn && hiddenFileInput) attachBtn.onclick = function() { hiddenFileInput.click(); };
if (workflowAttachTrigger && hiddenFileInput) workflowAttachTrigger.onclick = function() { hiddenFileInput.click(); };

if (hiddenFileInput) {
  hiddenFileInput.onchange = function(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var sizeLabel = Math.max(1, Math.round(file.size / 1024)) + " KB";
    var attBar = document.getElementById("attachmentBar");

    if (file.type && file.type.startsWith("image/")) {
      var imgUrl = URL.createObjectURL(file);
      var probe = new Image();
      probe.onload = function() {
        helixState.pendingAttachment = { name: file.name, isImage: true, width: probe.width, height: probe.height, sizeLabel: sizeLabel };
        if (attBar) { attBar.hidden = false; attBar.textContent = "📎 " + file.name + " (" + probe.width + "×" + probe.height + ")"; }
      };
      probe.src = imgUrl;
    } else {
      var reader = new FileReader();
      reader.onload = function(ev) {
        helixState.pendingAttachment = { name: file.name, isImage: false, content: String(ev.target.result || ""), sizeLabel: sizeLabel };
        if (attBar) { attBar.hidden = false; attBar.textContent = "📎 " + file.name + " (" + sizeLabel + ")"; }
      };
      reader.readAsText(file);
    }
    hiddenFileInput.value = "";
  };
}

var voiceBtn = document.getElementById("voiceBtn");
var voiceBtnLabel = document.getElementById("voiceBtnLabel");
if (voiceBtn) {
  voiceBtn.onclick = function() {
    var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      if (voiceBtnLabel) voiceBtnLabel.textContent = "No Mic API";
      return;
    }
    var rec = new SpeechRec();
    rec.lang = "en-US";
    if (voiceBtnLabel) voiceBtnLabel.textContent = "Listening...";
    rec.onresult = function(ev) {
      var transcript = ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript;
      if (transcript && promptInput) {
        promptInput.value = transcript;
        submitPromptQuery(transcript);
      }
    };
    rec.onend = function() { if (voiceBtnLabel) voiceBtnLabel.textContent = "Voice"; };
    rec.onerror = function() { if (voiceBtnLabel) voiceBtnLabel.textContent = "Voice"; };
    rec.start();
  };
}

var exportThreadBtn = document.getElementById("exportThreadBtn");
if (exportThreadBtn) {
  exportThreadBtn.onclick = function() {
    var thr = getActiveThread();
    if (!thr || !thr.turns.length) return;
    var md = "# " + thr.title + "\n\n" + thr.turns.map(function(t) {
      return "## User\n" + t.user + "\n\n## 180 AI (" + (t.ai.badge || "Helix") + ")\n**" + t.ai.title + "**\n\n" + t.ai.body;
    }).join("\n\n---\n\n");
    var blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "180-ai-thread.md";
    a.click();
  };
}

var exportJsonBtn = document.getElementById("exportJsonBtn");
if (exportJsonBtn) {
  exportJsonBtn.onclick = function() {
    var blob = new Blob([JSON.stringify(helixState, null, 2)], { type: "application/json;charset=utf-8" });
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
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(ev) {
      try {
        var data = JSON.parse(String(ev.target.result || "{}"));
        if (data && Array.isArray(data.threads)) {
          Object.assign(helixState, data);
          saveHelixState();
          renderSidebarAndWorkspace();
        }
      } catch (err) {}
    };
    reader.readAsText(file);
    importJsonInput.value = "";
  };
}

document.querySelectorAll(".modal-backdrop").forEach(function(bd) {
  bd.onclick = function(e) { if (e.target === bd) closeAllModals(); };
});

document.addEventListener("keydown", function(e) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    var jm = document.getElementById("jumpModal");
    if (jm && !jm.classList.contains("open")) {
      renderQuickJumpList("");
      openModalById("jumpModal");
      if (jumpInput) { jumpInput.value = ""; setTimeout(function() { jumpInput.focus(); }, 30); }
    } else {
      closeAllModals();
    }
  } else if (e.key === "Escape") {
    closeAllModals();
    closeMobileSidebar();
  }
});

/* Boot */
renderSidebarAndWorkspace();
