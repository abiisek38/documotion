DocuMotion release package
==========================

This package contains the DocuMotion website and its local assets.

Recent UI and PWA maintenance:
- Replaced the conflicting light-theme overrides with a consistent dark theme.
- Fixed the dashboard's shared stylesheet loading so tool-page layout rules do not override the dashboard shell.
- Improved text contrast for recently used cards and form controls.
- Added a visible Meet the developer link in the dashboard navigation.
- Made the Install app action available with platform-specific guidance when the browser does not expose an install prompt.
- Updated the PWA theme colors and service-worker cache version.
- Added dashboard styles and scripts to the offline precache.

Deployment:
- Upload the contents of this folder to the same HTTPS static host as before.
- Service-worker and install features require HTTPS (or localhost during development).
- After deployment, refresh once online so the new service worker can install and cache the updated files.

Notes:
- The service worker uses a versioned cache. The version was bumped to documotion-v5 so browsers can replace the previous cache.
- Third-party CDN libraries still need to be fetched at least once before their offline cache is available.
