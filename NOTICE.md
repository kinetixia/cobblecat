# Sources and licences

The code is MIT. The map data is not part of this repository and has its own terms.

- Buildings, streets and street objects: © OpenStreetMap contributors, Overture Maps Foundation, [ODbL](https://opendatacommons.org/licenses/odbl/).
- Places and addresses: several sources with their own credits, listed on [Overture's attribution page](https://docs.overturemaps.org/attribution).
- Ground heights: [© Mapterhorn](https://mapterhorn.com/attribution), which joins open height models of many countries. In Poland that is the 1 m terrain model of GUGiK, elsewhere the source differs.
- Satellite pictures: contains modified Copernicus Sentinel data, from the public copy on Amazon S3. Used for checking, not part of the model.
- Aerial photos of Poland: Główny Urząd Geodezji i Kartografii (geoportal.gov.pl). Roof colours can be read from them.
- Street pictures: [Panoramax](https://panoramax.xyz) and [Wikimedia Commons](https://commons.wikimedia.org), each with its own author and licence, saved in `photos/index.json`. They are looked at and never put into the model.
- Packed in `dist/`: [hyparquet](https://github.com/hyparam/hyparquet), [hyparquet-compressors](https://github.com/hyparam/hyparquet-compressors), [fzstd](https://github.com/101arrowz/fzstd) and [hysnappy](https://github.com/platypii/hysnappy) (MIT), [earcut](https://github.com/mapbox/earcut) (ISC), [polygon-clipping](https://github.com/mfogel/polygon-clipping), [splaytree](https://github.com/w8r/splay-tree) and [robust-predicates](https://github.com/mourner/robust-predicates) (MIT and public domain), [jSquash WebP](https://github.com/jamsinclair/jSquash) (Apache 2.0) with [libwebp](https://chromium.googlesource.com/webm/libwebp) (BSD). `dist/walk.js` contains [three.js](https://github.com/mrdoob/three.js) (MIT). The web files are packed by [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT). Textures are made by [jpeg-js](https://github.com/jpeg-js/jpeg-js) (BSD) from this project's own patterns. Letters on signs are outlines from PT Serif Bold by ParaType (SIL Open Font License). Full texts in [THIRD_PARTY.txt](THIRD_PARTY.txt).
