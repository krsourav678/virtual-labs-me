# Virtual Labs for Mechanical Engineering

Interactive, simulation-based laboratory experiments for undergraduate mechanical engineering courses. Everything runs in the browser with no installs or servers, so it works on GitHub Pages, on phones and on lab PCs.

**Live subjects:** Heat Transfer (39), Fluid Mechanics (26), Thermodynamics (21), Machines and Mechanisms (20), Mechanics for Engineers (17), Strength of Materials (14), Operations Research (12), Metrology and Measurements (13), Material Science (11), Manufacturing Processes (10), Control Systems and Mechatronics (10), Renewable Energy and Power Plants (8), Refrigeration and Air Conditioning (7), Turbomachinery (7), Automobile Engineering (7), Numerical Methods and FEA (8), Robotic System Design (8).
**Coming soon:** Thermodynamics, Machines and Mechanisms, Mechanics for Engineers, Robotic System Design.

## Folder layout

```
index.html              umbrella home page (subjects + total visit counter)
assets/vlab.js          shared simulation engine (all subjects)
assets/vlab.css         shared styling
heat-transfer/
  index.html            subject page (list of experiments)
  labs/*.html           one page per experiment (generated)
  src/*.js              experiment source files (edit these)
fluid-mechanics/        same layout as heat-transfer/
build.py                regenerates every page from the src/ folders
```

## Put it on GitHub Pages

1. Create a **public** repository, e.g. `virtual-labs-me`.
2. Upload everything in this folder, keeping the folder structure.
3. Go to **Settings → Pages**, set *Source* to **Deploy from a branch**, choose `main` and `/ (root)`, then save.
4. The site goes live at `https://<your-username>.github.io/virtual-labs-me/`.

## Visit counter (GoatCounter)

Every page sends a page view to **https://krsourav678.goatcounter.com** (no cookies, no personal data). The home page shows the **total visits** to the whole site.

One-time setup: in the GoatCounter dashboard, open **Settings** and turn on **"Allow adding visitor counts on your website"**. Until you do, the home page simply hides the visits box. The displayed number can lag by up to a few hours because GoatCounter caches it. The dashboard itself is always live and shows visits per experiment, country, device and referrer, which is useful as usage evidence for accreditation.

Visits from `localhost` and from opening files directly on your computer aren't counted.

## Adding a new subject

1. Add a line for it in `SUBJECTS` in `build.py` (most are already listed as "coming soon").
2. Create `<subject>/src/` and write one `NN_name.js` per experiment, using the Heat Transfer files as templates.
3. Run `python3 build.py`. The subject's tile on the home page changes from "coming soon" to live automatically.

## Teacher mode

Add `?teacher` to any experiment URL to show a **Show answers** button for the roll number loaded. Because everything runs in the browser this isn't secret, so treat the answer checker as a learning aid, not for graded assessment.
