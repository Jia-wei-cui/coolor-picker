# Coolors Picker

A lightweight local color picker for presentation and document design. It can sample colors from uploaded images, pasted screenshots, image URLs, and supported browser screen-picking workflows.

## Features

- Pick colors by clicking on an image canvas.
- Get `RGB`, `CMYK / YMCK`, and `HEX` values.
- Upload, drag and drop, or paste screenshots.
- Load an online image URL when cross-origin access is allowed.
- Use the native screen picker in Chrome or Edge.
- Use screen capture as a fallback when native screen picking is unavailable.
- Copy color values and keep a short color history.

## Browser Support

- Chrome / Edge: native screen picking works best through the `EyeDropper API`.
- Safari: native screen picking may not work. Use **Capture Screen**, or paste a screenshot into the tool.
- GitHub Pages works well because it serves the app over HTTPS, which is required by some browser APIs.

## Run Locally

From this folder:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000/
```

If you run the server from the parent folder, open:

```text
http://localhost:8000/coolors-picker/
```

The Coolors-named route is also available at:

```text
http://localhost:8000/coolors-picker/coolors/
```

## Deploy To GitHub Pages

1. Create a GitHub repository.
2. Push the contents of this folder to the repository.
3. Open the repository on GitHub.
4. Go to `Settings` -> `Pages`.
5. Set `Source` to `Deploy from a branch`.
6. Select the `main` branch and `/root`.
7. Save and wait for GitHub to publish the site.

The final URL usually looks like:

```text
https://your-username.github.io/your-repository/
```

## Files

- `index.html`: main app page.
- `coolors/index.html`: Coolors-named route.
- `styles.css`: app layout and visual design.
- `app.js`: color picking, image loading, copy, and history logic.

## Notes

CMYK conversion is an approximate digital conversion from sRGB. For professional print production, confirm values inside your print workflow or design software color profile.
