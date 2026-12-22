# mikedegregory.com

Mike DeGregory's personal website, in English and German. Plain HTML, CSS and JavaScript,
with nothing to install or build. It loads nothing from other companies' servers.

- `index.html` holds all the text.
- `styles.css` holds the colours, glass effect and layout.
- `script.js` runs the language toggle, the phone menu, switching between pages, the CV timeline
  and the hidden email address.
- `images/` holds the photos.
- `video/` holds the lake video behind the home page, a phone version, and a still picture of each.
- `favicon.svg`, `favicon.ico` and `apple-touch-icon.png` are the browser and phone icons.
- `CNAME` connects the domain. Keep it.

Every text appears twice in `index.html`, once in `<span lang="en">` and once in
`<span lang="de">`. After changing `styles.css` or `script.js`, raise the `?v=` number
in `index.html` so returning visitors get the new version.

The `main` branch is the live site, so anything merged there goes online.
