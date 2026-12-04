# ReBear web PWA

Choose a fabric photo, trim the edges, and enter the width and height of the cropped fabric in centimeters. Arrange six bear pattern outlines and adjust their positions, sizes and angles. ReBear uses the Mini Program's mask contours and physical 1 cm seam allowance to catch overlapping cut lines and pieces that cross the edge. Save a valid layout, reopen it from **My designs**, or use its illustrated sewing guide.

Take photos directly above rectangular, flat fabric. The saved placement is a 2D cutting plan. The guide explains making the matching reverse pieces. This web flow uses manual measurements and covers one fabric photo per bear design.

The original photo, cropped photo and layout live in IndexedDB on this device, for this browser profile and site origin. Preview and production origins have separate libraries. Clearing site data removes the saves and the offline shell. Open the app online once so the service worker can finish caching it. The app works offline after installation of the shell. Photos stay in the browser.

## Build and preview

Use Node 22 (22.12 or newer) and pnpm 10.34.3. From this directory:

```sh
pnpm install --frozen-lockfile
pnpm exec tsc --noEmit
pnpm build
pnpm preview
```

Open the local URL printed by Vite. Test offline behavior against the production preview. The service worker is registered on production builds over HTTPS or localhost. It caches the shell under its own scope and leaves saved photos in IndexedDB.

The wave illustration, icons, and sewing illustrations are optimized from existing Mini Program artwork. The web build uses regular Git blobs and can run with Git LFS downloads disabled. The geometry imports the sibling `wechat-app/utils` files from the same repository checkout.

## Cloudflare Pages settings

| Setting | Value |
| --- | --- |
| Build system | v3 |
| Framework preset | None |
| Root directory | `html presentation 2` |
| Build command | `pnpm install --frozen-lockfile && pnpm build` |
| Build output directory | `dist` |
| Build environment variables | `NODE_VERSION=22`, `PNPM_VERSION=10.34.3`, `SKIP_DEPENDENCY_INSTALL=true` |

The Pages project needs the full checkout so the web app can bundle the shared geometry. Serve `dist` as static files. The manifest, assets and worker use paths relative to the app. The PR workflow validates the TypeScript, builds with LFS disabled, and attaches the static output as an artifact.
