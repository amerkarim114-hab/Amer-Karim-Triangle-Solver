<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim Triangle Solver

Solves a triangle from any usable set of three given parts, using the sine rule and the cosine rule, and shows the working.

## What it does

- **SSS** three sides: both unknown angles by the cosine rule.
- **SAS** two sides and the angle between them: the third side by the cosine rule, then the remaining angles.
- **ASA / AAS** two angles and one side: the third angle, then the sine rule.
- **SSA** two sides and an angle not between them: reports **no solution**, **one solution**, or **both solutions** (the ambiguous case) with the reason.
- For every solution: all three sides, all three angles, perimeter, area (Heron), circumradius `R = abc/4A`, inradius `r = A/s`, the steps used, and a drawing of the triangle to scale.

## Files

| File | Purpose |
|---|---|
| `index.html` | the page (Arabic interface, right to left) |
| `lib.js` | the solver: validation, the four cases, area and radii |
| `test.js` | Node tests: worked examples, the ambiguous case, and 400 random triangles |

## Tests

```
node test.js
```

Covers the 3-4-5 right triangle, the equilateral case, an impossible triangle, SAS and ASA, the two-solution and one-solution and no-solution SSA cases, and 400 random triangles solved again from their sides and from two angles plus a side.

## Live

https://amerkarim114-hab.github.io/Amer-Karim-Triangle-Solver/

## Author

Amer Karim. Unofficial student tool.
