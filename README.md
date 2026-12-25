**English** · [Українська](README.uk.md)

# gold-dust

Pictures made of gold dust: a WebGL2 particle effect in a single `index.html`. No libraries and no build step: Yarn is only used for the local dev server and for redrawing the pictures.

<p align="center">
  <a href="https://vakhula.github.io/gold-dust/">
    <picture>
      <source srcset="gold.avif" type="image/avif">
      <img src="gold.jpg" alt="Pictures made of gold dust: open the live version" width="100%">
    </picture>
  </a>
</p>

**Live:** https://vakhula.github.io/gold-dust/

**Inspired by:** [The 21st Century Gold Rush](https://highline.huffingtonpost.com/articles/en/the-21st-century-gold-rush-refugees) (HuffPost Highline)

```
index.html           the effect and the demo page
images/              pictures for the slides, ready to use
scripts/             Node.js scripts that make the pictures
sources/             drawings and photos the pictures are made from
originals/           originals: the photo and the map in full size, the SVG drawings, and their licenses
gold.avif, gold.jpg  looped animation for this README and its still picture
404.html             "page not found" page
package.json         dev server (five-server)
images.config.mjs    what yarn images makes
.fiveserverrc.json   dev server port
.nvmrc               Node.js version (26)
.nojekyll            tells GitHub to publish the files as they are
```

## Dev server

Requires Node.js 26 and Yarn. With nvm, switch to the right Node.js version in the project folder:

```sh
nvm use
```

Install once:

```sh
yarn install
```

Then start it:

```sh
yarn dev
```

It opens `http://localhost:5173` and reloads the page every time you save a file. Opening `index.html` directly from disk doesn't work: browsers don't let the page read the pixels of local files.

The slides change on their own. Move the pointer over a picture to blow the dust away.

## Publish

Once:

1. Create a public repository on github.com and push the files:
   ```sh
   git init -b main
   git add -A && git commit -m "First version"
   git remote add origin https://github.com/<username>/<repository>.git
   git push -u origin main
   ```
2. On GitHub, open Settings → Pages → *Deploy from a branch* → `main` → `/ (root)` → Save.

The site goes live at `https://<username>.github.io/<repository>/` in about a minute.

After that, publish every change with:

```sh
git add -A && git commit -m "Describe the change" && git push
```

The links in `404.html` point to `/gold-dust/`. If the repository has a different name, replace it with `/<repository>/`, or with `/` for a custom domain or a site at the root.

## Pictures

The page only shows ready-made files from `images/`. The order of the slides and their settings are in the `SLIDES` list in `index.html`.

### Making pictures

Three scripts in `scripts/` turn text, an SVG or a photo into a black and white picture for a slide. White becomes dense gold, grey becomes sparse dust, black stays empty. Run them from the project folder, after `yarn install`. An existing output file is overwritten.

Make all the pictures again, as listed in `images.config.mjs`:

```sh
yarn images          # everything
yarn images:text     # only the title
yarn images:svg      # only ☉ and the dunes
yarn images:photo    # only the bars and the map
```

**Text → picture.** `\n` starts a new line:

```sh
node scripts/text.mjs "GOLD\nRUSH" images/title.jpg
```

**SVG → picture.** The SVG needs `width` and `height`: they set the size of the picture. Draw in white and grey; the background becomes black by itself:

```sh
node scripts/svg.mjs sources/symbol.svg images/symbol.jpg
```

**Colour photo → picture.** Photos wider than 1400 px are made smaller:

```sh
node scripts/photo.mjs sources/map.jpg images/map.jpg --black 52 --white 88 --crop 3,18
```

| Option | Default | What it does |
|---|---|---|
| `--black 52` | 0 | this brightness (0–100) and anything darker becomes black; raise it to remove a dark background |
| `--white 88` | 100 | this brightness and anything lighter becomes white; lower it for more gold |
| `--gamma 1.3` | 1 | above 1 lifts the shadows, below 1 deepens them |
| `--detail 0.5` | 0 | from 0 to 1: evens out the light, so that dark parts show their details too |
| `--average` | off | for bright, yellow photos: without it gold turns into solid white |
| `--crop 3,18` | 0,0 | percent of the height to cut off at the top and at the bottom |
| `--overlay file.svg` | none | an SVG drawn on top, for example a black shape that hides the background; it is stretched to the cropped picture |

Start without options, look at the result, then adjust `--black` and `--white`. Large, simple shapes with strong contrast work best: small details get lost in the dust.

### Adding a slide

1. Put the drawing or photo into `sources/` and make a picture in `images/` with one of the scripts.
2. Add a line to the `SLIDES` list in `index.html`, in the place where the slide should appear:

   ```js
   { src: 'images/new.jpg', gamma: 2, fit: 0.9, maxSide: 1200 },
   ```

   `gamma`: higher keeps the dust to the brightest parts. `fit`: share of the screen. `maxSide`: how many pixels of the picture are used, more gives finer detail (720 if left out).
3. Add a line with the same arguments to `text`, `svg` or `photo` in `images.config.mjs`, so that `yarn images` makes the new picture too.
4. Run `yarn dev` and look at the slide.

### Sources

- the title uses the system font Georgia
- `symbol.svg`, `dunes.svg`: our own drawings
- `bars.jpg`: ["Gold bullion ap 001"](https://commons.wikimedia.org/wiki/File:Gold_bullion_ap_001.JPG), Slav4|Ariel Palmon, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Changed: black and white, more contrast, cropped, background hidden (`bars-overlay.svg`); `images/bars.jpg` is under the same license
- `map.jpg`: relief map, [Natural Earth](https://www.naturalearthdata.com/) ("Gray Earth", 1:50m), public domain; mountains become the densest gold
