# 🗺️ Campus Navigation System

An interactive web app that finds the shortest walking route between any two points on a university campus, using the **A\* (A-star) pathfinding algorithm**. Built with vanilla HTML, CSS, and JavaScript — no frameworks, no build step.

**[Live demo instructions below ↓](#-how-to-run-it)**

---

## What it does

- Pick a **start** and **destination** from campus locations (Main Gate, Library, hostels, canteen, sports courts, etc.)
- Click **Find Path** → the app computes the shortest route with A* and draws it on an interactive canvas map
- Click any node on the map to see its description, facilities, and accessibility info
- See total distance (meters) and estimated walking time (minutes) for the route

---

## How the pathfinding works

The campus is modeled as a **weighted, undirected graph**:

- Each **building/landmark** is a *node*, storing an `(x, y)` position on the map plus metadata (description, facilities, accessibility).
- Each **walkway** between two landmarks is an *edge*, weighted by its real-world distance in meters.

`A*` is used instead of plain Dijkstra because it uses a **heuristic** to prioritize exploring nodes that are likely closer to the destination, rather than exploring in every direction blindly — which makes it faster on large maps while still guaranteeing the shortest path (as long as the heuristic never overestimates the true cost).

Concretely, for every node A* tracks:
- `gScore` — the actual shortest distance found so far from the start to that node
- `hScore` (heuristic) — an *estimate* of the remaining distance to the destination, calculated here with **Manhattan distance** (`|x1-x2| + |y1-y2|`) between coordinates
- `fScore = gScore + hScore` — the algorithm always expands the node with the lowest `fScore` next

When the destination node is popped off the open set, the algorithm walks backward through the `cameFrom` map to reconstruct the full path, which is then drawn on the canvas and listed step-by-step in the sidebar.

```
fScore(node) = gScore(node) + heuristic(node, destination)
```

---

## File structure

```
campus-navigation/
├── index.html      # Page layout: controls panel, canvas map, info panels
├── styles.css       # All styling (layout, colors, responsive breakpoints)
├── script.js         # Graph class, AStar class, campus data, and all UI logic
├── images/            # (optional) put location photos here — see "Adding photos" below
└── README.md
```

There's no backend and no build tooling — it's three static files that any browser can run directly.

### Inside `script.js`

| Section | Purpose |
|---|---|
| `class Graph` | Generic graph data structure — add nodes, add weighted edges, look up neighbors/distances |
| `class AStar` | The A* algorithm itself, independent of campus-specific data |
| `locations` object | The 13 campus landmarks with coordinates + descriptions + facilities |
| `addConnection(...)` calls | Defines the actual walkways between landmarks and their distances |
| DOM / event-handling code | Populates dropdowns, draws the canvas, handles clicks, renders path results |

Keeping the `Graph`/`AStar` classes generic and separate from the `locations` data means you could reuse the same algorithm for a completely different map just by swapping the data.

---

## How to run it

You have three easy options — all free, no installs required for the first one.

### Option 1 — VS Code Live Server (recommended, easiest)
1. Open the `campus-navigation` folder in VS Code
2. Install the **"Live Server"** extension (by Ritwick Dey) from the Extensions marketplace
3. Right-click `index.html` → **"Open with Live Server"**
4. Your browser opens automatically at `http://127.0.0.1:5500`

### Option 2 — Python's built-in server
If you have Python installed:
```bash
cd campus-navigation
python3 -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

### Option 3 — Node's `serve` package
If you have Node.js installed:
```bash
npx serve campus-navigation
```
It'll print a local URL to open.

> **Why not just double-click `index.html`?** It will mostly work, but some browsers restrict certain features (like loading local images) when a page is opened via `file://` instead of `http://`. Using a local server avoids that entirely.

---

## The bug that was fixed

The original code had a typo: the "NLB Building" quick-access button used `data-location="NLB BULIDING"` while the actual location key (used everywhere else, including the graph and dropdowns) was `"NLB BUILDING"`. Because the strings didn't match exactly, clicking that button silently did nothing. It's corrected in this version.

---

## Customization guide

**Add a new location:**
```javascript
'SPORTS COMPLEX': {
    x: 250, y: 300,               // pixel position on the 700x400-ish canvas
    description: 'Indoor sports facility.',
    facilities: ['Gym', 'Indoor Courts'],
    accessible: true
}
```

**Connect it to the graph** (add a walkway with a real-world distance in meters):
```javascript
addConnection('SPORTS COMPLEX', 'CANTEEN', 120);
```
That's it — it will automatically show up in both dropdowns and the quick-access grid can reference it too.

**Adding photos:** drop an image into `images/` and add a `photo: 'filename.jpg'` field to that location's object in `script.js`. The photo will show automatically when that node's info is displayed.

---

## Known limitations / good next steps

- The heuristic uses straight-line pixel distance, which is only a true lower bound if edge weights roughly correspond to real distances — worth double-checking if you add locations with very indirect paths.
- No mobile touch testing has been done on the canvas click-to-select feature.
- Facilities/descriptions are hardcoded; a real version might pull from a small JSON file or API.
- Could add turn-by-turn text directions ("head north from Main Gate toward Bus Parking...") instead of just a list of stops.

---

## Tech stack

- **HTML5** (`<canvas>` for the interactive map)
- **CSS3** (Grid/Flexbox layout, custom properties, responsive breakpoints)
- **Vanilla JavaScript (ES6)** — classes, `Map`/`Set`, no external JS dependencies
- **Font Awesome 6** for icons, **Google Fonts (Poppins)** for typography

## License

MIT — free to use, modify, and share.
