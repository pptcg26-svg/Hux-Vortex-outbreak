# Hux • Vortex Outbreak

![Hux looking across a valley toward a sky full of swirling light](assets/title.png)

A single-player pixel platformer for desktop and mobile browsers. Guide Hux across Dusk Valley, Moonlit Ruins, and Storm Citadel. Each stage holds three golden shards. Grab them all to unlock the vortex, then leap in to seal it.

## Play

[Download the game](https://github.com/pptcg26-svg/Hux-Vortex-outbreak/archive/refs/heads/main.zip), extract the ZIP, and open `index.html` in a modern browser. Keep the files together. Everything runs locally, including the music and sound effects.

For a local web server, run `python3 -m http.server 3000` in the project folder and visit <http://localhost:3000/>.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | A / D or ← / → | Hold a direction |
| Jump | Space, W or ↑ | Tap ↑ |
| Double jump | Jump again in midair | Tap ↑ again |
| Dash | Shift or X | Tap » |
| Pause or resume | P or Esc | Pause button or Resume |
| Sound | M | Speaker button |
| Full screen | F | Expand button, if supported |

Use the second jump near the top of your first jump to reach high ledges. Dash through bats or land on them to bounce. The blue bar shows when you can dash again.

## Scoring and checkpoints

- A spark earns 25 points. Defeating a bat earns 150.
- A shard earns 500 points, restores one heart, and sets a checkpoint for falls.
- Finish a stage for 100 points per remaining heart and 10 per second left out of 90. There is no time limit.
- Lose all four hearts and you can retry the stage with your score from the previous stage. Your best score and sound preference are stored in the browser when storage is available.

## Development

The game uses Canvas 2D, Web Audio, and plain JavaScript. There are no build steps or package dependencies.

- `engine.js` defines the stages and simulates movement and collisions at 120 steps per second.
- `art.js` draws the islands, characters, and effects against the backgrounds in `assets/`.
- `game.js` handles input, audio, menus, and the animation loop.
- `type.js` draws the title, lettering, and icons.

Run `node --test` with Node.js 20 or newer. The suite includes a simulated player that traverses all three stages using direction and jump inputs.
