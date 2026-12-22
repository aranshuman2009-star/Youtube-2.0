YOUTUBE SELECT 2.0 — ANDROID PWA

WHAT IT DOES
- Stores only YouTube video links that you manually add.
- Organizes them into collections and lets you search your own library.
- Plays saved videos in an embedded YouTube player.
- No YouTube home feed, Shorts feed, app-side recommendations, or YouTube search.
- Exports/imports your library as JSON.
- Saves your library in this browser on this device.

IMPORTANT LIMITATION
This is a curated VIDEO library, not a complete YouTube client or a network-level blocker.
The YouTube embedded player is controlled by YouTube. The YouTube logo, player controls,
end screens, links, or related-video UI may still appear. rel=0 limits related videos
to the same channel but does not guarantee that all recommendations disappear.
For the strictest focus, close the player when the lesson ends and return to your library.
The app does not use the YouTube Data API and needs no API key.

ANDROID + GITHUB PAGES SETUP
1. Download and extract youtube_select_2.zip.
2. Open github.com in Chrome and sign in.
3. Create a new public repository named youtube-select-2.
4. In the repository, choose Add file > Upload files.
5. Upload the CONTENTS of the extracted folder (index.html, app.js, style.css,
   manifest.json, sw.js, icon.svg, README.txt). Do not upload only the ZIP.
6. Commit the files to the main branch.
7. Open repository Settings > Pages.
8. Under Build and deployment, choose Deploy from a branch.
9. Select branch main and folder /(root), then Save.
10. Wait for deployment. Open the Pages URL shown by GitHub, normally:
    https://YOUR-USERNAME.github.io/youtube-select-2/
11. Open that URL in Chrome on Android. Use Chrome menu (⋮) > Install app
    or Add to Home screen. The exact wording can vary.
12. Launch YouTube Select from your home screen.

USING IT
1. Copy a YouTube video URL from the YouTube Share menu.
2. Open YouTube Select and paste the URL.
3. Optionally enter a title and choose a collection.
4. Tap Add to my library.
5. Tap Play to watch an approved video.
6. Use Export occasionally to back up your library. Import restores a backup.

PRIVACY / STORAGE
The library is stored in localStorage for the site's browser origin. It is not synced
between devices and may be lost if browser site data is cleared. Export a backup.
Do not use private/incognito mode for your main library.

APPROVED-ONLY BEHAVIOUR
A video is approved only after you manually add its link. This version does not auto-approve
all videos from a channel. That is deliberate: link-by-link approval is stricter and avoids
needing a YouTube API key. A pasted link is checked for a valid YouTube video ID, but the
app cannot independently verify the video's channel without YouTube's API.
