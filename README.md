# Now Citizens organisation profile

`profile/README.md` is the page shown at https://github.com/Now-Citizens.

- Cards, tagline, tech strip and buttons: edit `scripts/build.mjs`, then run `node scripts/build.mjs`
  (needs python3 with fonttools and brotli; the Fraunces and Poppins subsets are embedded in each SVG).
- Banner and portal picture: `scripts/banner.html` and `scripts/showcase.html`, rendered to dated JPEGs by
  `scripts/render.cjs` (Puppeteer). Update the file names in `profile/README.md` after a re-render.
- The portal screenshots use the invented sample family from nowcitizens.com/genealogy/. Never use a real client's portal.
- Brand: teal `#75C5DB` / `#4AABCA`, navy `#2C3E50`, burgundy `#A64058`; Fraunces + Poppins; coolicons bulk-round icons.

Credits: Fraunces and Poppins (SIL Open Font License), coolicons (MIT), Simple Icons (CC0).
