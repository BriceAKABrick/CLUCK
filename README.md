# CLUCK

**Cluck and Cover** (working title): a portrait mobile management sim. Buy a plot, put up a chicken restaurant, run a back room behind it, and move product out by vehicle.

## Run it
No build step. Open `index.html`, or import this repo in Vercel with the framework preset set to "Other".

## Files
- `sim.js`: every rule and price. Plots, building sizes, equipment, wages, vehicles, routes, heat, raids
- `models.js`: 3D models for equipment, vehicles, signs and the street
- `people.js`: bodies, faces, hair, clothes and how people move
- `fx.js`: smoke, soft moving shadows, light on the ground
- `gl.js`: the 3D renderer (WebGL 2, shadows, lights, glow)
- `portrait.js`: staff faces and how stress changes them
- `ui.js`: menus, touch controls, camera, day and night
- `index.html`: layout and styles

## How it works
- The restaurant runs itself once it has a door, register, fryer, prep counter, table, 2 chairs, a cook and a cashier.
- The back room needs its own door, a loading door, equipment, a rack and a lab tech.
- Drivers load vehicles and sell on a route. That cash is dirty. Restaurant orders clean it.
- Back room gear, vehicles, lab techs and drivers can be paid for with dirty cash. Land, building and restaurant gear can't.

Progress is saved in the player's browser. The first cartoon version is in the git history.
