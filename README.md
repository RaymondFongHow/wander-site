# Project Wander · Rivermouth

A game website built around the view from the lake. The menu opens [Project Wander — Arrival](https://wander.raymondfonghow.com/#trailer), a guide to the city, an interactive photo album, controls, game downloads, the developer log and credits.

The static site lives in [docs](docs). It needs no build step or package installation. GitHub Releases hosts the game downloads separately. The website repository contains no game source or player profiles.

## Publish on GitHub Pages

1. In [Settings → Pages](https://github.com/RaymondFongHow/wander-site/settings/pages), choose **Deploy from a branch**, then **main** and **/docs**. Save.
2. Set **Custom domain** to `wander.raymondfonghow.com` and confirm the DNS check. The source folder includes [CNAME](docs/CNAME). The DNS record for `wander` should point to `raymondfonghow.github.io`.
3. Enable **Enforce HTTPS** when GitHub has issued the certificate.

GitHub recommends [verifying the domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) to prevent unauthorized use. See [custom subdomains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site#configuring-a-subdomain) for details.

## Preview locally

From this repository, run `python3 -m http.server 8080 --bind 127.0.0.1 --directory docs` and open [the local site](http://127.0.0.1:8080/). For testing media seeking, use a server that supports HTTP byte ranges.

- Press ↑ or ↓ and Enter to choose a menu item. Escape or Back returns to the previous screen.
- In the album, select a photograph and use ← or → to turn the page. On touchscreens, swipe across the photograph.
- The title scene respects reduced motion. The score starts on request and pauses for the trailer.
- Test the site from a subpath as well as the domain root. The links use fragments such as `#album/3`, `#controls` and `#downloads` so that refreshing a panel works without server redirects.

## Publish a build

[Downloads](https://wander.raymondfonghow.com/#downloads) links directly to versioned assets on [GitHub Releases](https://github.com/RaymondFongHow/wander-site/releases). The 1.5.1 preview (build 151) includes a macOS 12+ Apple silicon disk image and a portable Windows x64 ZIP. The Windows executable requires the matching SDL3.dll. The ZIP includes both, plus instructions and notices. The two separate downloads match the files inside the ZIP.

1. Verify the game release against its checksums, version and build records. Check the archive inventory for permitted files and confirm the EXE matches the Windows test report. Prepare the distributable packages, license notices and a `SHA256SUMS.txt` file. Keep binaries out of the Pages folder. Use a new release tag for each build so older links stay valid.
2. Attach the files to a release in this repository. State which platforms were tested and whether the builds are signed or notarized.
3. In the `#downloads` section of [index.html](docs/index.html), update the version, links, sizes, accessibility labels, SHA-256 values and instructions. The same markup serves visitors with scripting disabled.
4. Add an entry to the developer log. Test the versioned links signed out. Compare the downloaded files with the original checksums and confirm that [the Mac instructions](https://support.apple.com/en-us/102445) still apply. Check the deployed page on desktop and mobile.

## Keep the developer log current

The [developer log](https://wander.raymondfonghow.com/#devlog) is a curated history of builds and experiments. Dates use Eastern time, following the release date where available and the development record for internal milestones.

For each new build, check the changes and test results since the previous entry. Write a short account of what changed for players and how it was checked. Leave out private links, local paths and spoilers.

Prepend an article in `#devlog` in [index.html](docs/index.html). Give it a permanent ID such as `devlog/1.3.1` and a matching link such as [#devlog/1.3.1](https://wander.raymondfonghow.com/#devlog/1.3.1). Use a dated slug for an unversioned entry. Include the date, a heading, a game capture with alt text and a caption. Keep the current download link on the newest playable entry. Check the direct link on a fresh load and test Back.

## Media and type

- The lake loop, six daylight views, 12 photographs and trailer were rendered with the Project Wander engine. The developer log pairs current game views with historical notes and includes four frames from the 1.3.1 runway test. The loop follows the title camera and blends its seam.
- *Project Wander — Arrival* runs 1:49.7. Pages serves the original 720p MP4 from Rivermouth 1.5.1 as `assets/trailer.mp4`. The player and social previews use the supplied `Project-Wander-Arrival.jpg`. The trailer and title screen both feature *Glass Water*.
- The logo and sun mark adapt the game's own artwork for the web. The menu uses Barlow Light and Regular with Medium accents. The bundled Latin WOFF2 files come from [Fontsource Barlow 5.3.1](https://www.npmjs.com/package/@fontsource/barlow/v/5.3.1), under the [SIL Open Font License 1.1](docs/assets/Barlow-OFL.txt).
- FFmpeg encoded the video and audio, and libwebp compressed the stills. Visitors need no plugins.
