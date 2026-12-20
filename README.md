# Edisto Island Heritage — Family Lineage Archive

A self-contained, accessible, static family heritage website dedicated to our grandmother's lineage on **Edisto Island, South Carolina** (Peter's Point Plantation, I.J. Mikell, Juno/Maria, our great-grandfather's Confederate pension, and the Great Migration).

Built with plain HTML, CSS, and JavaScript — zero server-side dependencies, ready for immediate deployment on **GitHub → Vercel / Wise2Core**.

---

## Project Structure

```text
edisto-island-heritage/
├── index.html
├── styles.css
├── app.js
├── README.md
└── assets/
    ├── audio/
    │   └── Written_In_The_Field.mp3       <-- Drop your jazz MP3 here
    └── images/
        ├── peters-point-elevation.jpg     <-- Hero & Gallery Plate 1
        ├── peters-point-exterior.jpg      <-- Gallery Plate 2
        ├── hutchinson-family.jpg          <-- Gallery Plate 3
        ├── confederate-pension-example.jpg <-- Gallery Plate 4
        ├── edisto-marsh.jpg               <-- Gallery Plate 5
        ├── parchment-document.jpg         <-- Gallery Plate 6
        ├── sc-pension-family.jpg          <-- Optional Family Scan Slot 1
        └── reunion-placeholder.jpg        <-- Optional Family Photo Slot 2
```

---

## Where to Drop Your Media Before Pushing to GitHub

1. **Background Jazz Track (`Written In The Field`)**
   - Place your MP3 file at:
     `./assets/audio/Written_In_The_Field.mp3`
   - *Note:* If the file is not present yet, the bottom brass-and-mahogany player automatically displays a friendly **"Load Audio File"** button so you can still load and play it locally from any device.

2. **Historic & Family Photographs**
   - All 8 image slots under `./assets/images/` come pre-populated with archival artwork so the site renders with zero broken links right away.
   - To replace any image with your own high-resolution archival photo or private family scan, simply overwrite the matching filename in `./assets/images/` (keeping the exact `.jpg` filename):
     - `./assets/images/peters-point-elevation.jpg`
     - `./assets/images/peters-point-exterior.jpg`
     - `./assets/images/hutchinson-family.jpg`
     - `./assets/images/confederate-pension-example.jpg`
     - `./assets/images/edisto-marsh.jpg`
     - `./assets/images/parchment-document.jpg`
     - `./assets/images/sc-pension-family.jpg` *(optional family upload slot)*
     - `./assets/images/reunion-placeholder.jpg` *(optional family upload slot)*

---

## Deploying to GitHub → Vercel / Wise2Core

1. Initialize a Git repository in this folder and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial Edisto Island family heritage archive"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```
2. Import the repository into **Vercel** (or **Wise2Core**):
   - **Framework Preset:** Other / Static HTML
   - **Build Command:** *(leave empty)*
   - **Output Directory:** `.` (project root)
3. Deploy — all paths are relative (`./assets/...`), so it works at any root or subpath with zero configuration.
