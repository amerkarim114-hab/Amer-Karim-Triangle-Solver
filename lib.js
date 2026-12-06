// Amer Karim Triangle Solver - core math (degrees in, degrees out; no DOM)
(function (root) {
  'use strict';
  var RAD = Math.PI / 180, DEG = 180 / Math.PI;
  var SIDES = ['a', 'b', 'c'], ANGLES = ['A', 'B', 'C'];

  function read(inp) {
    var v = {};
    SIDES.concat(ANGLES).forEach(function (k) {
      var raw = inp ? inp[k] : undefined;
      if (raw === undefined || raw === null || String(raw).trim() === '') return;
      var n = Number(String(raw).replace(',', '.'));
      if (!isFinite(n)) throw new Error('القيمة ' + k + ' مش رقم');
      v[k] = n;
    });
    SIDES.forEach(function (k) {
      if (v[k] !== undefined && v[k] <= 0) throw new Error('الضلع ' + k + ' لازم يكون أكبر من صفر');
    });
    ANGLES.forEach(function (k) {
      if (v[k] !== undefined && (v[k] <= 0 || v[k] >= 180)) throw new Error('الزاوية ' + k + ' لازم تكون بين 0 و 180');
    });
    var knownAngles = ANGLES.filter(function (k) { return v[k] !== undefined; });
    if (knownAngles.length === 2 && v[knownAngles[0]] + v[knownAngles[1]] >= 180) {
      throw new Error('مجموع الزاويتين لازم يكون أقل من 180');
    }
    if (knownAngles.length === 3 && Math.abs(v.A + v.B + v.C - 180) > 1e-6) {
      throw new Error('مجموع الزوايا لازم يساوي 180، عندك ' + (v.A + v.B + v.C).toFixed(3));
    }
    return v;
  }

  function finish(t, steps) {
    var a = t.a, b = t.b, c = t.c, A = t.A, B = t.B, C = t.C;
    var s = (a + b + c) / 2;
    var area = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
    var out = {
      a: a, b: b, c: c, A: A, B: B, C: C,
      perimeter: a + b + c, area: area,
      circumR: area > 0 ? (a * b * c) / (4 * area) : NaN,
      inradius: s > 0 ? area / s : NaN,
      steps: steps.slice()
    };
    out.steps.push('المحيط = a + b + c = ' + out.perimeter.toFixed(4));
    out.steps.push('المساحة (هيرون) = ' + area.toFixed(4));
    return out;
  }

  function sss(a, b, c) {
    if (a + b <= c || a + c <= b || b + c <= a) {
      throw new Error('الأضلاع دي مش بتكوّن مثلث (شرط المثلث: مجموع أي ضلعين > الضلع الثالث)');
    }
    var A = Math.acos((b * b + c * c - a * a) / (2 * b * c)) * DEG;
    var B = Math.acos((a * a + c * c - b * b) / (2 * a * c)) * DEG;
    var C = 180 - A - B;
    return [finish({ a: a, b: b, c: c, A: A, B: B, C: C },
      ['قانون جيب التمام: cos A = (b² + c² − a²) / (2bc)',
       'قانون جيب التمام: cos B = (a² + c² − b²) / (2ac)',
       'C = 180 − A − B'])];
  }

  function sas(p, q, incAngle, incName) {
    // p and q are the two sides around the known angle
    var t = {};
    var third;
    if (incName === 'C') { t.a = p; t.b = q; third = 'c'; }
    else if (incName === 'A') { t.b = p; t.c = q; third = 'a'; }
    else { t.a = p; t.c = q; third = 'b'; }
    t[incName] = incAngle;
    var rad = incAngle * RAD;
    var c2 = p * p + q * q - 2 * p * q * Math.cos(rad);
    var side = Math.sqrt(c2);
    t[third] = side;
    var steps = ['قانون جيب التمام: ' + third + '² = ' + p + '² + ' + q + '² − 2·' + p + '·' + q + '·cos ' + incName];
    // remaining angles with law of sines, choosing the safe side
    var other = (incName === 'C') ? ['a', 'b'] : (incName === 'A' ? ['b', 'c'] : ['a', 'c']);
    var res = sss(t.a, t.b, t.c);
    res[0].steps = steps.concat(res[0].steps);
    res[0].steps.push('باقي الزوايا بقانون الجيب: sin ' + other[0].toUpperCase() + ' / ' + other[0] + ' = sin ' + incName + ' / ' + third);
    return res;
  }

  function aas(v) {
    var known = ANGLES.filter(function (k) { return v[k] !== undefined; });
    var missing = ANGLES.filter(function (k) { return v[k] === undefined; })[0];
    var A = v.A, B = v.B, C = v.C;
    if (known.length === 2) {
      var sum = v[known[0]] + v[known[1]];
      if (missing === 'A') A = 180 - sum;
      if (missing === 'B') B = 180 - sum;
      if (missing === 'C') C = 180 - sum;
    }
    var givenSide = SIDES.filter(function (k) { return v[k] !== undefined; })[0];
    var givenAngleName = givenSide.toUpperCase();
    var all = { A: A, B: B, C: C };
    var givenAngle = all[givenAngleName];
    var k = v[givenSide] / Math.sin(givenAngle * RAD);
    var a = k * Math.sin(A * RAD), b = k * Math.sin(B * RAD), c = k * Math.sin(C * RAD);
    var steps = ['الزاوية الثالثة = 180 − مجموع الزاويتين',
       'قانون الجيب: a/sin A = b/sin B = c/sin C',
       'الضلع ' + givenSide + ' = ' + v[givenSide] + ' والزاوية المقابلة له ' + givenAngleName + ' = ' + givenAngle.toFixed(4) + '°'];
    return [finish({ a: a, b: b, c: c, A: A, B: B, C: C }, steps)];
  }

  function ssa(sideA, sideB, angleA) {
    // known: side a, side b, angle A (angle opposite side a)
    var rad = angleA * RAD;
    var sinB = sideB * Math.sin(rad) / sideA;
    if (sinB > 1 + 1e-12) {
      throw new Error('مفيش حل: ' + sideB + '·sin ' + angleA + ' أكبر من ' + sideA + ' (الضلع قصير جدًا)');
    }
    if (sinB < -1 - 1e-12) throw new Error('مفيش حل');
    var B1 = Math.asin(Math.min(1, Math.max(-1, sinB))) * DEG;
    var cands = [B1];
    if (Math.abs(180 - B1 - B1) > 1e-9) cands.push(180 - B1);
    var out = [];
    for (var i = 0; i < cands.length; i++) {
      var B = cands[i];
      var C = 180 - angleA - B;
      if (C <= 1e-9) continue;
      var c = sideA * Math.sin(C * RAD) / Math.sin(rad);
      out.push(finish({ a: sideA, b: sideB, c: c, A: angleA, B: B, C: C },
        ['قانون الجيب: sin B = b·sin A / a = ' + sinB.toFixed(6),
         'B = ' + B.toFixed(4) + '° (حالة ' + (i + 1) + ')',
         'C = 180 − A − B = ' + C.toFixed(4) + '°',
         'c = a·sin C / sin A']));
    }
    if (!out.length) throw new Error('مفيش حل بالمعطيات دي');
    return out;
  }

  function solve(inp) {
    var v = read(inp);
    var nS = SIDES.filter(function (k) { return v[k] !== undefined; });
    var nA = ANGLES.filter(function (k) { return v[k] !== undefined; });
    if (nS.length + nA.length < 3) throw new Error('محتاج 3 معطيات على الأقل (ضلع/زاوية)');
    if (nS.length === 3) return sss(v.a, v.b, v.c);
    if (nA.length === 3) throw new Error('3 زوايا مش كفاية، محتاج ضلع واحد على الأقل');

    if (nS.length === 2 && nA.length >= 1) {
      var pair = nS.join(''), inc = null;
      if (pair === 'ab') inc = 'C'; else if (pair === 'ac') inc = 'B'; else inc = 'A';
      if (v[inc] !== undefined) return sas(v[nS[0]], v[nS[1]], v[inc], inc);
      // two sides and a non-included angle -> SSA
      var other = nA.filter(function (k) { return k !== inc; })[0];
      var opposite;
      if (other === 'A') opposite = 'a';
      if (other === 'B') opposite = 'b';
      if (other === 'C') opposite = 'c';
      if (!opposite || v[opposite] === undefined) {
        throw new Error('الزاوية المعطاة مش مقابلة لأي ضلع معروف');
      }
      var second = SIDES.filter(function (k) { return k !== opposite; })[0];
      return ssa(v[opposite], v[second], v[other]);
    }

    if (nA.length >= 2 && nS.length === 1) return aas(v);
    throw new Error('تركيبة المعطيات دي مش مدعومة');
  }

  var api = { solve: solve, read: read };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.TriCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
