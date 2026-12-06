const T = require('./lib.js');
const a = require('assert');
const close = (x, y, e) => a.ok(Math.abs(x - y) < (e || 1e-6), x + ' != ' + y);

// right triangle 3-4-5
let s = T.solve({ a: 3, b: 4, c: 5 })[0];
close(s.C, 90); close(s.A, 36.86989764584402); close(s.area, 6); close(s.circumR, 2.5); close(s.inradius, 1);

// equilateral
s = T.solve({ a: 5, b: 5, c: 5 })[0];
close(s.A, 60); close(s.B, 60); close(s.C, 60);
close(s.area, 25 * Math.sqrt(3) / 4);

// impossible sides
a.throws(() => T.solve({ a: 1, b: 2, c: 10 }));

// SAS: two sides and the included angle, checked against law of cosines
s = T.solve({ a: 7, b: 9, C: 40 })[0];
close(s.c, Math.sqrt(49 + 81 - 2 * 7 * 9 * Math.cos(40 * Math.PI / 180)));
close(s.A + s.B + s.C, 180, 1e-9);

// ASA and AAS
s = T.solve({ A: 40, B: 60, c: 10 })[0];
close(s.C, 80);
close(s.a, 10 * Math.sin(40 * Math.PI / 180) / Math.sin(80 * Math.PI / 180));
s = T.solve({ A: 35, C: 65, b: 12 })[0];
close(s.B, 80);

// SSA with two solutions
let two = T.solve({ a: 10, b: 15, A: 30 });
a.strictEqual(two.length, 2);
two.forEach(t => { close(t.A, 30); close(t.a, 10); close(t.b, 15); close(t.A + t.B + t.C, 180, 1e-9); });

// SSA with one solution (obtuse partner rejected)
let one = T.solve({ a: 10, b: 5, A: 60 });
a.strictEqual(one.length, 1);
close(one[0].B, Math.asin(5 * Math.sin(60 * Math.PI / 180) / 10) * 180 / Math.PI);

// SSA with no solution
a.throws(() => T.solve({ a: 4, b: 10, A: 30 }));

// three angles are not enough
a.throws(() => T.solve({ A: 50, B: 60, C: 70 }));
// two data are not enough
a.throws(() => T.solve({ a: 5, b: 6 }));
// bad values
a.throws(() => T.solve({ a: -3, b: 4, c: 5 }));
a.throws(() => T.solve({ a: 3, b: 4, c: 5, A: 200 }));
a.throws(() => T.solve({ a: 3, b: 4, c: 5, A: 40, B: 50, C: 100 }));

// random triangles: build from random sides, then solve from different subsets
let seed = 991;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
let checked = 0;
for (let i = 0; i < 400; i++) {
  // random valid triangle from two sides and the angle between them
  const p = 1 + rnd() * 50, q = 1 + rnd() * 50, ang = 5 + rnd() * 170;
  const truth = T.solve({ a: p, b: q, C: ang })[0];
  // now solve from the three sides
  const fromSides = T.solve({ a: truth.a, b: truth.b, c: truth.c })[0];
  close(fromSides.A, truth.A, 1e-6);
  close(fromSides.B, truth.B, 1e-6);
  close(fromSides.C, truth.C, 1e-6);
  close(fromSides.area, truth.area, 1e-6);
  // and from two angles plus one side
  const fromAngles = T.solve({ A: truth.A, B: truth.B, c: truth.c })[0];
  close(fromAngles.a, truth.a, 1e-6);
  close(fromAngles.b, truth.b, 1e-6);
  // angles always add to 180 and the biggest angle faces the biggest side
  close(truth.A + truth.B + truth.C, 180, 1e-9);
  const sides = [truth.a, truth.b, truth.c], angs = [truth.A, truth.B, truth.C];
  const bigSide = sides.indexOf(Math.max(...sides)), bigAng = angs.indexOf(Math.max(...angs));
  a.strictEqual(bigSide, bigAng);
  checked++;
}
console.log('triangle tests passed (' + checked + ' random triangles)');
