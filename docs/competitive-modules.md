# Competitive modules

The competitive catalog is part of the existing POKE-BAG frontend. Start the
Express API from `backend/` with `npm start`, then serve `frontend/` through a
local static server such as VS Code Live Server.

## API

- `GET /api/competitive/items` lists the curated item catalog.
- `GET /api/competitive/items/images` retrieves item sprites from PokeAPI.
- `GET /api/competitive/items/:id/image` retrieves one PokeAPI item sprite.
- `POST /api/competitive/items/compare` compares 2-4 catalog items (`{ "ids": [...] }`).
- `POST /api/competitive/items/recommendations` suggests items by role (`{ "role": "...", "pokemonName": "..." }`).
- `GET /api/competitive/teams` lists documented and demonstration teams separately.
- `GET /api/competitive/teams/:id` retrieves a team.
- `POST /api/competitive/analyze` analyzes a team with `name`, `format`, and `members`.
- `POST /api/competitive/matchup` compares `{ "team": ..., "opponent": ... }` and ranks a heuristic MVP.
- `GET /api/competitive/pokemon/:name/profile` retrieves VGC usage and recent player/team results.

The existing `GET /api/pokemon/:name` endpoint supplies Pokemon artwork, types,
base stats, and abilities from PokeAPI. User-created teams are stored in the
browser's `localStorage` under `pb-teams`.

## Competitive sources and limits

The live Pokemon competitive profile uses the public Limitless VGC Pokemon page
for VGC format `M-C`. The page provides item, move, ability, teammate usage
percentages, and recent published tournament results. The service caches a
profile for 15 minutes and links back to the source. It does not claim that a
player used a specific set unless the source links that player to the team.

The role shown in a profile is an estimate based on the most-used moves; it is
not an official role label. The documented Ian Holdeman team is based on the
published second-place team from Regional Las Vegas on December 3, 2026.
Unpublished EVs and IVs are explicitly marked as unavailable. Other seeded
teams are labeled as demonstrations, not tournament results.

The Team Analyzer reports shared type weaknesses, selected role coverage, and
duplicate held items. Its matchup panel lets users select a specific friendly
team and opposing team, then ranks an MVP using type matchup (35%), archetype
fit (25%), base-stat fit for the role (20%), item/role synergy (10%), and role
value in the lineup (10%). These are transparent heuristics, not win
probabilities. The matchup type chart reflects Generation VI and later type
interactions, but does not calculate move damage, turns, ability/item effects,
restricted lists, or format-specific legality. The battle simulator remains
reserved until its detailed rules document is provided.

Run the backend tests with `npm test` from `backend/`.
