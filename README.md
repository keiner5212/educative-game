# Educative Game

A small browser platform game built with PixiJS 8 and TypeScript. The player
runs, jumps and stomps enemies to reach the diamonds, and answers riddles to
keep his lives.

## Run it

```sh
pnpm install
pnpm dev      # http://localhost:5173
pnpm build    # type check + production bundle in dist/
pnpm lint
```

The renderer prefers **WebGPU** and falls back to WebGL automatically when the
browser does not expose it. The active renderer is written to the canvas as
`data-renderer` (`webgpu` or `webgl`).

## Controls

| Action | Keys |
| --- | --- |
| Move | `A` / `D` or arrow keys |
| Jump | `W`, `Space` or `ArrowUp` |

Holding the jump key longer jumps higher. The jump is buffered, and it still
works a few frames after leaving a ledge.

## Engine

`src/assets/scripts/game/motor` holds the engine. It is a fixed timestep
simulation: the ticker accumulates real time and runs the simulation in
`1/120 s` steps, then renders the actors interpolated between the last two
steps. The result is the same physics on a 60 Hz and a 144 Hz display.

| Module | Responsibility |
| --- | --- |
| `world.ts` | Owns the actors, the platforms and the fixed timestep loop. |
| `actor.ts` | `Actor`, `PlayerActor` and `EnemyActor`: velocity, ground contact, animation state. |
| `input.ts` | Keyboard state with pressed/released edges. |
| `animation.ts` | Frame player over preloaded textures. |
| `scene.ts` | Background, tiled ground bands and the walkable platforms. |
| `sprites.ts` | Which frames belong to which character. |
| `characters.ts` | Sprite factories, cutscene portraits, pickups and defeat effect. |
| `hud.ts` | Lives display and the game over modal. |
| `tuning.ts` | Every physics and layout constant. |

Feel constants live in `motor/tuning.ts`. Speeds are pixels per second and
times are seconds, so the numbers are comparable with each other.

## Art

The sprites are generated, see [art/README.md](art/README.md).
