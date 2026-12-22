# CLUCK

**Cluck and Cover** (working title): a portrait, one-handed mobile tycoon game. Chicken shop upstairs, secret lab downstairs.

## Run it
Everything is in `index.html`, with no build step. Open it in a browser, or import this repo in Vercel with the framework preset set to "Other".

## How it works
- Chicken sales earn clean cash, clean some dirty cash and lower heat.
- Devil's Lettuce and Angel Dust sales earn dirty cash and raise heat. Upgrades only take clean cash.
- Workers build up stress, which shows on their faces and slows them down. The couch fixes it.
- At full heat an inspector comes, and you have 10 seconds to hide the lab.

## Where to change things
- `UP`: upgrade prices and effects
- `GOALS`: the tutorial and goal list
- `step()`: all game rules
- `face()` and `person()`: characters
- `fryer()`, `tent()`, `press()`: machines and their effects

Progress is saved in the player's browser.
