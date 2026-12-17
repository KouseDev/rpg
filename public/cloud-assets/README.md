# Browser character resources / Modelos para navegador

This directory contains the lightweight runtime representation of the original Aetherion adventurer (generated for this project, with publication authorized by the project owner); and adapted male/female Peasant and Ranger outfits and Universal Animation Library clips by **Quaternius**, under CC0 1.0. The MCO clip and unverified third-party assets are excluded. The original full-resolution personal collection stays outside the cloud repository.

The two GLBs retain skins, joint weights, and base-color textures; images are limited to 768 px. Files are gzip-compressed and divided into sequential byte parts. `web-assets.js` serves the reconstructed GLBs/JSON, transparently on the same URL used by desktop. `scripts/prepare-web-assets.py` documents the conversion from the original local runtime assets. If the source collection is updated, regenerate the files and adjust the expected part counts in `web-assets.js`.

License for Quaternius items: CC0 1.0 Universal (Public Domain Dedication)
https://creativecommons.org/publicdomain/zero/1.0/
https://quaternius.com/
