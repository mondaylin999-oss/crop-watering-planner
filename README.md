# Crop Watering Planner

**PRACTICE BUILD, NOT A SUBMISSION.**

Hack On-Line practice prototype for Monday Lin Paing Kee. Agriculture track. Local demo only.

Hack On-Line rules say all code commits must start after kickoff at 9:00 AM IST on 27 February 2027. This zip was packaged before that window so a builder can rehearse the stack. It is not an entry, and it must not be submitted as Hack On-Line work.

The planner uses seeded plot, crop, soil, and rainfall data. It recommends how many litres to apply and on which day. It does not call a weather API.

## Requirements

- Node.js 18 or newer
- No paid API key
- No database server

## Run locally

From the unzipped folder:

```bash
cd 13-hack-on-line-crop-watering-planner
npm install
npm start
```

`npm install` is optional because this project uses only the Node.js standard library.

Then open:

- URL: http://127.0.0.1:3013
- Port: 3013

To use another port:

```bash
PORT=4013 npm start
```

## Seeded demo data

On first start the server copies `data/seed.json` to `data/state.json`. The demo farm is **Nadi Kitchen Garden**, with tomato, rice nursery, and okra plots, plus a 7-day rainfall outlook stored in the seed file.

Use **Reset demo data** to restore the seed.

## Main workflow

1. Open http://127.0.0.1:3013
2. Confirm the practice-build banner
3. Select the tomato plot
4. Read the recommended litres and the day plan
5. Mark a watering session done
6. Switch plots and compare the plan

## Planning rule used in this demo

Daily need (litres) = area_m2 × crop_mm_per_day × soil_factor.

If seeded rainfall covers the need, the planner skips watering that day. This is a teaching model, not agronomy advice.

## What this prototype does not do

- It is not a Hack On-Line submission
- It does not use live weather or paid APIs
- Code in this zip was written before the 27 February 2027 kickoff and is practice only

## GitHub Pages demo

The docs/ folder is a static copy of this app for GitHub Pages. It runs entirely in the browser. There is no Node or Python server on Pages.

The original server behavior is included in docs/static-api.js, with the seeded demo data. Requests the app would send to /api are handled in the page. Changes that the original app saved on the server are stored in this browser's localStorage, so they stay after a reload on the same browser and are not shared with anyone else. Asset paths are relative, so the demo works from https://mondaylin999-oss.github.io/crop-watering-planner/docs/.

To publish it, set GitHub Pages to deploy from the main branch and the /docs folder. To try it locally, serve this repository folder with any static file server and open /docs/. Opening docs/index.html directly from disk may not load the scripts.

The source app at the repository root is unchanged and still runs with its own local server, as described above.

Practice build, not a submission. Hack On-Line requires code commits to start after kickoff. The same label is kept in the Pages demo.
