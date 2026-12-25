# All the Heavens

The site for *The Final Crusade*: wiki, chronicle, 3D armory and brand guide.
Plain static files, no build step needed to serve. `site/` is the whole website.

## Run it locally
    node tools/serve.mjs site 8080      # then open http://localhost:8080
Any static host works (Netlify, GitHub Pages, Cloudflare Pages, S3): upload `site/`.

## Where things live
- `site/content/wiki/*.md`  one Markdown file per article. Front matter sets title,
  category, summary, infobox, era and an optional `model` (an armory id).
  Link articles with `[[slug]]`, `[[Title]]` or `[[slug|text]]`.
- `site/models/manifest.json` + model files: the armory. `src` can be any .glb or .gltf on a normal host; the starter models are glTF saved as `.gltf.json` because the claude.ai preview only serves JSON, not .glb. Each entry: id, title, src,
  hotspots (position, label, text, wiki link). Thumbnails in `models/thumbs/`.
- `site/js/`  app.js (routes and views), viewer.js (three.js viewer), md.js, data.js.
- `site/css/site.css`  brand tokens at the top, then all styles.
- `site/assets/renders/`  still renders, each as `name.jpg` (2000px) and `name-900.jpg`. Put one in an article with
  `![caption](assets/renders/name.jpg)`; consecutive image lines form a gallery. `image:` in front matter sets the infobox picture.

## After editing articles
    node tools/build-index.mjs site/content   # rebuild search, outline and backlinks

## Rebuilding from the worldbuilding document (overwrites articles)
    node tools/seed-wiki.mjs <worldbuilding.txt> site/content/wiki
    node tools/autolink.mjs site/content/wiki
    node tools/build-index.mjs site/content

## Production ships (Rapier, Talon)
Baked from the .blend files with headless Blender 5.2, then compressed with gltfpack:

    blender -b Rapier_v139.blend --factory-startup --python tools/blender/export_ship.py -- tools/blender/rapier.py out/
    node tools/pack-ship.mjs out/rapier.glb out/rapier.rig.json rapier 0.5

Each config in `tools/blender/` lists the ship's control channels and how to set
them in Blender. The exporter samples every channel and records what changes:
moved objects become transform tracks, deformed meshes become morph targets, and
parts whose geometry changes (RCS firing, plumes, sliding doors) become variant
meshes. `site/js/rig.js` plays those back from the armory control panel and adds
the glow effects (engine, RCS, VTOL, guns, lights). Materials are simplified
stand-ins for the procedural Blender ones; edit their colours in the configs.

## Starter models (placeholders)
The armory now holds only the production ships (Rapier, Talon). The placeholder generators are kept in `tools/models/`
but their output was removed from the site on 24 Dec 2026; running the command below would add them back.
    node tools/build-models.mjs site/models   # keeps the production entries in manifest.json
    node tools/thumbs.mjs                     # needs the preview server and puppeteer

## Public site and writer's bible
Each article has `visibility: "public"` or `"private"`. `node tools/build-site.mjs`
writes `dist/`: public articles under `content/`. With `INCLUDE_PRIVATE=1` it also
writes every article under `private/`; leave it unset until Access protects `/private/*`.

## Hosting (Cloudflare Pages, free)
1. Push this folder to a private GitHub repository.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → connect the repo.
   Build command `node tools/build-site.mjs`, output directory `dist`, and add the
   environment variable `SKIP_DEPENDENCY_INSTALL=1` (the build needs no packages).
3. Zero Trust → Access → add a self-hosted application for `<site>/private/*`
   allowing only your email. Then add `INCLUDE_PRIVATE=1` to the Pages
   environment variables and redeploy. Signed in, the site shows the writer's bible and
   turns on editing.
4. Publishing from the browser: create a fine-grained GitHub token with
   Contents read/write on this repo only, and paste it in the editor's
   publishing settings. It is kept in that browser only. Each publish commits
   the article and Cloudflare rebuilds in about a minute.
5. Later, add your domain under the Pages project's Custom domains.

## Static capital ships and armament plans

Ships without a control rig (the Cathedral-class) are baked with `tools/blender/bake_static_ship.py`
(`blender -b ship.blend --python tools/blender/bake_static_ship.py -- out.glb materials.json`), then packed with
`tools/pack-ship.mjs`. A manifest entry may carry `toggles` (show one named part, hide another) and `plan`.
`tools/blender/gun_plan.py` renders hull-only orthographic views and projects every gun mount into them;
the page draws the mounts on a canvas from `site/models/<id>.plan.json`.
