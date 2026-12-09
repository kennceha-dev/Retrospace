# Retrospace
A self-hosted hobby project built around everyday household needs

## Home Portal

Use Node.js 24 and its bundled npm. From the repository root, start the local development server with

```sh
cd home-portal
npm ci
npm run dev
```

From the same directory, run `npm run typecheck` to check TypeScript or `npm run build` to type-check and generate the static site in `dist/`. Use `npm run preview` to view that build on localhost. Both local servers work without Docker or server credentials.

The dashboard links to the same-origin File Browser at `/files/`. That path returns 404 in the standalone preview. Account details and sign-out await gateway integration.

From `home-portal/`, run `npm run lint` to validate the dashboard HTML. To run the browser checks, install the test browser once with `npx playwright install chromium --only-shell`, then run `npm test`. The suite builds and serves the portal on loopback. It covers four viewport widths, keyboard navigation, automated accessibility checks and browser storage.

### Install on a phone

Once the portal is served over private HTTPS, open its home page and expand **Add to home screen** for Android Chrome and iPhone Safari instructions. Launching from the icon requires a connection to the portal. The app includes no service worker or offline file storage. [Google Chrome installation guide](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en) · [Apple Safari installation guide](https://support.apple.com/guide/iphone/iphea86e5236/ios)

The browser suite checks the built manifest, icon dimensions and mobile guide on loopback. Installation from the device menu, home-screen icon appearance and standalone launch through the gateway require physical-device checks.

### CI build artifact

Home Portal CI checks pull requests that change `home-portal/` or its workflow. On matching pushes to `main` or `staging`, a successful run also uploads the tested static build. Each artifact name includes the full commit SHA, run ID and attempt number.

Download the artifact from the matching GitHub Actions run and unzip it. From the extracted directory, run `sha256sum --check SHA256SUMS`. The expected result is `home-portal-<commit-sha>.tar.gz: OK`. The tarball contains the contents of the portal's `dist/` directory.
