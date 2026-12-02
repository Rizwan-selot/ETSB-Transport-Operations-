# ETSB Transport Operations Overview (V2)

Standalone React + TypeScript + Tailwind CSS + Recharts build of the **ET SmartBus Transport Operations Overview (V2)** dashboard screen (`FRS-ETSB-2137-001`).

## Features
- All 17 FRS widgets arranged on a draggable `1×4` modular grid (`1H = 184px`, `2H = 380px`, `3H = 576px`)
- Emirate filter dropdown (`All UAE`, `Abu Dhabi`, `Dubai`, `Sharjah`, `Northern`)
- Interactive Recharts visualizations (Pick Up & Drop Trip Donuts, Fleet & Seat Arc Gauges, Attendance Ring Meter, Transported Students by Cycle Bar Chart with `Today / 5 Days / Month` toggle)
- Drag-and-drop card reordering persisted in `localStorage`

## Run Locally
```bash
npm install
npm run dev
```
