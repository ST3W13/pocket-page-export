# Pocket Page

Turn notes, recipes, or instructions into a standalone, printable HTML file. The editor runs locally in your browser and does not store or upload your text. Exported pages carry their own layout, with no external assets, scripts, or network access.

## Use it

Enter a title, paste content and choose **Download HTML**. Open the downloaded file locally; use your browser's print menu to print or save a PDF.

Formatting supports headings, paragraphs, flat lists, quotes, inline code, code blocks, bold and emphasis. Raw HTML, images and links are not rendered. Select **Plain text** to preserve line breaks without interpreting markup. Content is capped at 120,000 characters; the title is capped at 120. Downloaded pages are not encrypted: share them only with your intended audience.

## Run locally

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1`, then open `http://localhost:8000`. Any static host also works. No runtime dependencies.

Run unit tests with `node --test`. Licensed under MIT.
