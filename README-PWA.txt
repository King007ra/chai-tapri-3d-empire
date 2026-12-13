========================================================================
Chai Tapri 3D Empire v6 — Installable PWA & Android Packaging Guide
========================================================================

WHAT IS INCLUDED IN THIS PACKAGE
--------------------------------
- index.html            Original Chai Tapri 3D Empire v6 game with PWA
                        manifest link, mobile metadata, and service
                        worker registration (all gameplay, graphics,
                        controls, saves, and UI are 100% preserved).
- manifest.json         Web App Manifest configured for standalone
                        portrait Android/mobile install & PWABuilder.
- service-worker.js     Versioned offline caching service worker for
                        core game files, manifest, icons, and Three.js.
- icons/icon-192.png    Original 192x192 3D-style steaming chai icon.
- icons/icon-512.png    Original 512x512 3D-style steaming chai icon.
- README-PWA.txt        This deployment and packaging guide.
- README.txt            Original v6 gameplay README preserved as-is.


STEP 1: DEPLOY TO GITHUB PAGES (ROOT DEPLOYMENT)
------------------------------------------------
GitHub Pages provides free HTTPS hosting, which is required for PWAs,
Service Workers, and PWABuilder.

1. Sign in to GitHub (https://github.com) and click "+" -> "New repository".
2. Repository name options:
   - Root site (recommended): <your-username>.github.io
     Live URL will be: https://<your-username>.github.io/
   - Project site (also supported via relative ./ paths): chai-tapri-3d-empire
     Live URL will be: https://<your-username>.github.io/chai-tapri-3d-empire/
3. Set repository visibility to "Public" and click "Create repository".
4. Extract this ZIP file on your computer.
5. In your GitHub repository, click "uploading an existing file"
   (or push via Git).
6. Upload ALL extracted files and the "icons" folder so the repository
   root looks exactly like this:
     index.html
     manifest.json
     service-worker.js
     README-PWA.txt
     README.txt
     icons/icon-192.png
     icons/icon-512.png
   IMPORTANT: Keep "icons/icon-192.png" and "icons/icon-512.png" inside
   the "icons" folder!
7. Click "Commit changes".
8. Go to repository "Settings" -> "Pages" (left sidebar).
9. Under "Build and deployment" -> "Source", select "Deploy from a branch".
10. Under "Branch", choose "main" and folder "/ (root)", then click "Save".
11. Wait 1-3 minutes, refresh the Settings -> Pages screen, and open
    your live HTTPS URL.


STEP 2: VERIFY PWA INSTALLATION IN CHROME
-----------------------------------------
1. Open your live GitHub Pages URL in Google Chrome (desktop or Android).
2. Play or let the page load once while online so the Service Worker
   caches the game and Three.js.
3. Verify in Chrome DevTools (F12 -> Application tab):
   - Manifest: Shows "Chai Tapri 3D Empire", icons 192x192 & 512x512,
     standalone display, portrait orientation.
   - Service Workers: Shows "./service-worker.js" as "activated and is running".
   - Cache Storage: Shows "chai-tapri-empire-static-v6-pwa-1" and
     "chai-tapri-empire-runtime-v6-pwa-1" (with Three.js cached).
4. Test Offline Mode: Turn on Airplane Mode (or check "Offline" in
   DevTools -> Network) and reload — the game loads and plays offline!
5. On Android Chrome, tap the menu (three dots) -> "Install app" or
   "Add to Home screen" to launch in full standalone portrait mode.


STEP 3: PACKAGE FOR ANDROID WITH PWABUILDER
-------------------------------------------
1. Go to https://www.pwabuilder.com/
2. Paste your live GitHub Pages URL (e.g., https://<user>.github.io/ or
   https://<user>.github.io/chai-tapri-3d-empire/) and click "Start".
3. Confirm PWABuilder detects:
   - Valid Web Manifest (name, short_name, icons, display, orientation)
   - Active Service Worker with offline support
   - HTTPS security
4. Click "Package For Stores" -> select "Android" -> click "Generate Package".
5. Configure your Android package details (Package ID such as
   com.chaitapri.empire, App Name, Version, Signing Key) and download
   the generated Android package (APK / Google Play AAB).
6. Optional (remove Android browser address bar for Trusted Web Activity):
   PWABuilder includes an "assetlinks.json" file in the Android download.
   Upload it to ".well-known/assetlinks.json" in your GitHub Pages root
   so Android verifies domain ownership and opens the app completely
   fullscreen without any Chrome bar.


GAME SAVES & FUTURE UPDATES
---------------------------
- Your existing localStorage saves ("chaiTapriEmpireSave" and
  "chaiTapriEmpireSettings") are never modified or cleared by the
  service worker.
- When you update the game in the future, increment CACHE_VERSION inside
  service-worker.js (for example, from 'v6-pwa-1' to 'v6-pwa-2'). Old
  caches are cleaned up automatically on activation.


LOCAL TESTING TIP
-----------------
Service workers do not run on file:// URLs. To test locally before
uploading to GitHub Pages, run a local server inside the extracted folder:
  python3 -m http.server 8080
Then open http://localhost:8080/ in your browser.
