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
pnpm check:levels   # every platform, star and target against the physics
```

The renderer prefers **WebGPU** and falls back to WebGL automatically when the
browser does not expose it. The active renderer is written to the canvas as
`data-renderer` (`webgpu` or `webgl`).

## Controls

| Action | Keys |
| --- | --- |
| Move | `A` / `D` or arrow keys |
| Jump | `W`, `Space` or `ArrowUp` |
| Skip a dialogue | `Space` or `Enter` |

Holding the jump key longer jumps higher: a tap is a short hop of about 45 px
and a full press reaches 125 px. The jump is buffered, and it still works a few
frames after leaving a ledge.

The numbers of the jump live in `src/game/engine/tuning.ts`, and every level is
built from them: the platform steps are 80 px, the pits are at most 170 px wide
and every enemy is shorter than the jump, so a jump always lands. The doors of
stone open when the hero steps on the button that stands on the platform of the
door, and the Count takes three stompings on the head to give up.

## Engine

`src/game/engine` holds the engine. It is a fixed timestep simulation: the
ticker accumulates real time and runs the simulation in `1/120 s` steps, then
renders the actors interpolated between the last two steps. The result is the
same physics on a 60 Hz and a 144 Hz display.

| Module | Responsibility |
| --- | --- |
| `world.ts` | Owns the actors, the platforms, the pickups and the fixed timestep loop. |
| `actor.ts` | `Actor`, `PlayerActor` and `EnemyActor`: velocity, ground contact, animation state. |
| `input.ts` | Keyboard state with pressed/released edges. |
| `animation.ts` | Frame player over preloaded textures. |
| `scene.ts` | Background, tiled ground bands and the walkable platforms. |
| `sprites.ts` | Which frames belong to which character. |
| `tuning.ts` | Every physics and layout constant. |

Feel constants live in `src/game/engine/tuning.ts`. Speeds are pixels per
second and times are seconds, so the numbers are comparable with each other.
The interface lives in `src/ui` and the content (levels, riddles, story,
clothes) in `src/game/content`.

The dialogues are a visual novel: the characters stand in the scenario facing
the player and the text box sits at the bottom of the screen. The jacket of the
hero is a layer of its own, so the shop can paint it with the colour of the
clothes that were bought.

## Deploy

The project is a static Vite bundle and deploys to Vercel as is:

```sh
pnpm install --frozen-lockfile
pnpm build      # type check + bundle in dist/
```

`vercel.json` fixes the framework, the build command, the output folder and the
install command. The Node.js version is pinned in `package.json` (`engines`),
which is what Vercel uses for the build; `24.x` is the version the project is
developed on. Node 20 is not accepted by Vercel anymore, so the version in the
dashboard must match the one in `package.json`.

## Art

The sprites are generated, see [art/README.md](art/README.md).
