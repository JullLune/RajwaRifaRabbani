WINDOWS EXECUTABLE DROP FOLDER

Place the final Windows build here with this exact filename:

    exoplanet.exe

The website's download button checks /download/exoplanet.exe first.
If the file is absent or cannot be served, the app falls back to the supplied
Google Drive link automatically.

Vercel Hobby static file source upload is limited to 100 MB. For larger EXEs,
leave the file out of the deployment and use the Google Drive fallback.
