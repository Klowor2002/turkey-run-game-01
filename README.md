[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Klowor2002/turkey-run-game-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Klowor2002/turkey-run-game-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

# Gobble Dash: The Great Turkey Getaway

An original side-scrolling chase game built for [make.fun's turkey escape game competition](https://make.fun/c/turkey-run-game-01). You are the turkey. The farmer — carving knife in hand, already dreaming of gravy — bursts out of the farmhouse, and the chase never stops: the whole game is the gap between his knife and your tail feathers, shown live as the **DANGER** bar in the HUD.

Run 1,000 metres through three stages — **Farmyard** at golden hour, **Barnyard** at dusk (he starts throwing his knife), and **The Kitchen** (hanging knives drop, the oven glows, and he cuts corners across the room) — and burst through the **Freedom Gate** to be **PARDONED**. Get touched, and it's dinner.

## How to play

- **↑ / W / Space / click** — jump fences, crates, troughs and the oven
- **↓ / S** — slide under branches and kitchen tables
- **↓ beside hay, pumpkins or a barrel** — **HIDE**. The farmer switches to SEARCH: he slows, looks left and right, a "?" over his head. Out-wait him and he stomps past your spot — **CLOSE CALL! +500** — but move too soon and you're SPOTTED, and he lunges
- **Corn +50** and **pumpkin pie +150** buy you breathing room; trips, knife nicks and oven singes cost hearts and let him close in
- The farmer **chases, searches, lunges and gets winded**; two endings — **CAUGHT** or **ESCAPED** — both with final score, distance and a one-key restart

## Features

- **A real chase, not a dodging line** — a farmer-gap DANGER meter drives every decision: run clean to open the gap, hide to break his line of sight, grab food for bursts
- **Three escalating stages** with stage banners and one coherent autumn palette (amber, rust, pumpkin orange, cream, deep teal shadows)
- **All art drawn in code on canvas** — the plump turkey with its fanned tail and panic sweat, the farmer in apron and chef hat, the glowing oven, parallax barns and kitchen shelves; no image files at all
- **Sound synthesised in code** with WebAudio — gobble, squawk, thud, corn chime, a rising sting as he closes in, the pardon fanfare and the saddest trombone in the barnyard; no audio files
- **Deterministic** — a seeded RNG and a fixed 60 Hz timestep; screenshot scenes are staged from the real simulation via `?shot=`
- **Fully offline** — static files, zero network requests, keyboard + mouse + touch

## Run it

Serve `game/` with any static server (or `node serve.ts`, then open http://localhost:8080) in desktop Chrome. `node main.ts` with `MAKEFUN_OUTPUT_DIR` set hands the entry in exactly as the grader runs it.

## How it is built

Nine small modules under `game/src/`, each with one job: `config` (tuning, the autumn palette, the three stage definitions), `rng` (the seeded generator), `input` (keyboard/mouse/touch), `audio` (the WebAudio synth), `sprites` (all canvas art), `world` (the simulation: turkey, farmer AI, obstacles, hiding, stages, collisions), `render` (parallax scenes, the one-strip HUD, screens), `shots` (the deterministic screenshot states), `main` (the fixed-step loop and screen flow).
