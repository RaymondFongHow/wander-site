# Project Wander · Rivermouth

A game website built around the view from the lake. The menu opens a 34-second trailer, a guide to the city, an interactive photo album, controls, release information and credits.

The static site lives in [docs](docs). It needs no build step, external services or package installation. Game code, installers and player profiles stay outside the website.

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

Until a build is available, **Release info** displays a development notice. To add downloads, attach the distributable game packages to a [GitHub Release](https://github.com/RaymondFongHow/wander-site/releases). Keep installers out of the Pages folder. Test the asset links signed out.

Replace `const release = null` at the top of [site.js](docs/site.js) with the actual version, notes, file sizes and public download links. The following values are illustrative. Include only platforms that have shipped.

```js
const release = {
  version: 'v1.0.0',
  notes: 'Extract the ZIP before starting the game.',
  files: [
    {
      platform: 'Windows x64',
      size: '45 MB',
      url: 'https://github.com/RaymondFongHow/wander-site/releases/download/v1.0.0/Wander-Windows.zip'
    }
  ]
};
```

Commit that change to main. The **Release info** menu item becomes **Downloads** at the same address. Update the fallback text in [index.html](docs/index.html) for visitors with scripting disabled.

## Media and type

- The lake loop, six daylight views, 12 photographs and trailer were rendered with the Project Wander engine. The trailer uses scripted in-engine camera paths, city sound effects and the original score *Glass Water*. The loop follows the title camera and blends its seam.
- The logo and sun mark adapt the game's own artwork for the web. The menu uses Barlow Light and Regular with Medium accents. The bundled Latin WOFF2 files come from [Fontsource Barlow 5.3.1](https://www.npmjs.com/package/@fontsource/barlow/v/5.3.1), under the [SIL Open Font License 1.1](docs/assets/Barlow-OFL.txt).
- FFmpeg encoded the video and audio, and libwebp compressed the stills. Visitors need no plugins.
