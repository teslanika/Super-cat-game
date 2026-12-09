# Super Cat

A small pixel-art platformer built with [Phaser 4](https://phaser.io). An orange cat in a blue cape runs through a meadow, stomps grumpy chestnuts, kicks turtle shells, collects coins and grows bigger after eating a mushroom. The level ends at a flagpole next to the cat's house.

All art is drawn in code as pixel matrices (`src/art.js`), so the game loads no image files.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | Left / Right arrows, or A / D | ◀ ▶ buttons |
| Jump (hold for higher) | Up, W, Space or Z | ▲ button |
| Run | Shift or X | — |
| Play again after the end | Enter or R | Tap |

## Level 1: Meadow Run

- **Grumpnut**, a walking chestnut. Jump on it to flatten it.
- **Shellback**, a turtle. Jump on it and it hides in its shell; touch the shell to kick it, and a moving shell knocks out every enemy in its way.
- **Paw blocks** hold a coin or a mushroom. Hit them from below.
- **Bricks** break when the big cat hits them.
- **Mushroom** makes the cat big. A big cat that gets hit becomes small again instead of losing a life.
- Three pits, stumps, stone stairs and a flagpole. 100 coins give an extra life.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static build in dist/
```

## Deploy

Every push to `main` builds the game and publishes `dist/` to GitHub Pages (`.github/workflows/pages.yml`).

## Project layout

| Path | What it holds |
| --- | --- |
| `src/main.js` | Game config: 384×240 pixel-art canvas, Arcade Physics |
| `src/GameScene.js` | The level scene: player, enemies, blocks, pickups, goal, HUD, touch controls |
| `src/level1.js` | Level 1 as data, built with helpers (`ground`, `blocks`, `stump`, `stairs`) |
| `src/art.js` | Palette, pixel sprites and the tileset |
| `.claude/skills/` | Phaser 4 agent skills for Claude Code, copied from [phaserjs/phaser/skills](https://github.com/phaserjs/phaser/tree/master/skills) |

The skills are checked against Phaser 4.3.0, while the game runs on 4.2.1, the latest version on npm. The game uses no API that is new in 4.3.
