# Hero 3D source

`assets/js/hero3d.js` is built from this folder (three.js bundled with esbuild).

```
npm i three world-atlas topojson-client d3-geo esbuild
mkdir -p src && cp hero3d.js src/
node gen.mjs            # writes src/globe-data.js (land dots + Pakistan from Natural Earth)
npx esbuild src/hero3d.js --bundle --minify --format=esm --target=es2020 --outfile=../../assets/js/hero3d.js
```
