# Review Room

Frame-accurate video review, built for working with AI.
Reviewers leave notes on exact frames; your AI reads them, fixes the cut and uploads the next version.

## Install

Needs [Node.js](https://nodejs.org) 20+, [Git](https://git-scm.com) and access to this repo.

```
npm install -g github:push-on/review-room#release
reviewroom setup
reviewroom serve --open
```

`setup` makes the data folder (`~/ReviewRoom`) and connects Review Room to Claude Code.
Install [ffmpeg](https://ffmpeg.org) too, for thumbnails and frame images.

Or ask Claude: *"Install Review Room from github.com/push-on/review-room."*

## Use

- Your AI adds videos and new versions.
- Pause on a frame, drop pins or draw, write a note.
- Reply and resolve notes; switch versions; **Compare** two side by side.
- Hover any button for its tooltip and shortcut.

## Share

```
reviewroom serve --share
```

Prints a link with a key. Anyone with it can watch and comment.
For people outside your network, put a tunnel in front (e.g. `cloudflared tunnel --url http://localhost:8765`).

## AI

Ask: *"Fix the open Review Room notes."* Details for agents: [AGENTS.md](AGENTS.md).

## Develop

```
git clone https://github.com/push-on/review-room
cd review-room
npm install
npm run dev
```

`npm run check` checks types. `npm run release` publishes the installable build.
