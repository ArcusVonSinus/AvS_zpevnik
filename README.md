# Zpěvník on Cloudflare Pages

**GNU Affero General Public License v3** · [Full license](license.txt) · [Original project](https://github.com/JRadl/zpevnik) · [Fork](https://github.com/ArcusVonSinus/AvS_zpevnik)

Originally by Jakub Rádl and contributors. Modified by Ondřej Bouchala on 2026-12-30 for Cloudflare Pages, R2 storage and offline editing. You may modify and redistribute this program under GNU AGPL v3. It is provided without warranty to the extent permitted by law.

Every production build uses the system tar utility to publish the application and Pages Function source at `/source.tar.gz` and the license at `/license.txt`. Keep both files accessible without sign-in. Use the **Zdrojový kód** toolbar link to verify the download after deployment. Keep credentials outside the packaged source directories.

The app starts empty. It uses a private R2 Standard bucket with one JSON object named `songs.json`. The Pages Function at `/api/songs` serves the entire collection. **Anyone with the URL can read and download all songs.** Only people with the shared password can publish edits. Use material you can share publicly. There is no PocketBase connection, SQL setup, user registration or live session broadcasting.

## Deploy

1. Push this version to a repository you control. In Cloudflare, go to Workers & Pages → Create application → Continue to Pages (or Get started) → Import an existing Git repository. If the form asks for a deploy command such as `npx wrangler deploy`, switch to Pages. Use the directory containing `package.json` and `functions/` as the root. Use Node 22.16 or later, build command `npm run build` and output directory `build`.
2. In Storage & databases → R2, enable R2 and create a Standard bucket. Leave public bucket access disabled. There is no initial upload.
3. In the Pages project under Settings → Bindings, add an R2 bucket binding named **SONGBOOK** pointing to this bucket.
4. Under Settings → Variables and Secrets add **EDIT_PASSWORD** as an encrypted secret for production. Use a long unique passphrase shared only with your editors. Never prefix it with REACT_APP_ or commit it to Git.
5. Redeploy after setting the binding and secret. Use separate storage and a different secret for previews, or leave previews unbound. Opening `/api/songs` should return `[]` initially. A 503 indicates missing configuration or a temporary storage failure. Dragging only the build folder into the dashboard omits the function.

## Use

- Tap **+** for a new song or the pencil to edit. Enter chords in square brackets. A final size suffix applies to the whole group. For example, `[Dm|0.9]` displays Dm at 90% size and `[Dm A7 Dm|0.7]` displays all three chords at 70% size. The editor supports individual verses and full text with verse headings such as `<1.>` on their own line.
- **Uložit** saves to this device first. Enter the shared password under **Synchronizace** and tap **Odeslat** to publish. The password stays in memory until reload or an authentication failure. If offline, reopen the app when connected and supply the password again if requested. Check that the pending count clears before clearing site data.
- The book refreshes on launch, on returning to the app, on reconnection or via **Synchronizovat**. If another device has changed the same song, save a copy or discard your local change. The app does not silently overwrite the remote song.
- For a backup, download `songs.json` from R2. Keep unsent changes on the original device until published.

## iPad

Open the production HTTPS address in Safari. Choose Share → Add to Home Screen and enable Open as Web App if offered. **Open the new icon while still online.** In the sidebar choose **Synchronizace**. Check the song count, **Synchronizováno** and **Připraveno pro offline použití**. Test by closing the app, enabling airplane mode and reopening it from the icon. Try searching, changing songs and editing. Reconnect and verify the edit on another device.

The production service worker caches the app shell and navigation routes. The full songbook and pending edits live in local storage. Persistent storage is requested where available. iPadOS can still clear website data, so refresh before a trip. A storage error means the local copy could not be updated. YouTube requires internet access.

## Local verification

Use Node 22.16 or newer. Run `node --test tests/songbook.mjs` for the simulated R2 and sync tests. Run `npm ci` followed by `npm run build` to compile and check the service worker entries. Create an ignored `.dev.vars` file containing `EDIT_PASSWORD="your local password"`. Run `npx wrangler pages dev build --r2=SONGBOOK` from the repository root and use its localhost URL. Wrangler uses local storage for this binding. The ordinary React development server has no Pages API or production offline cache.
