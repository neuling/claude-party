# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

claude-party is a CLI tool for multiplayer Claude Code sessions over the internet. One user hosts (spawning Claude Code via node-pty), another joins with a session code. Terminal output is streamed E2E-encrypted through a WebSocket relay. A driver/passenger model controls who can type.

## Architecture

Three components:

- **Relay Server** (`server/`): Minimal WebSocket relay on Node.js + `ws`. Routes opaque encrypted bytes by room_id. Never sees plaintext. Max 2 clients per room.
- **Host CLI** (`src/host.js`): Spawns Claude Code via `node-pty`, streams encrypted PTY output to relay, receives driver input, manages driver state.
- **Guest CLI** (`src/guest.js`): Connects to relay, decrypts and renders terminal output (raw ANSI to stdout for MVP), sends keystrokes when in driver role.

Entry point: `bin/claude-party.js` -> `src/cli.js` (commander.js).

## Key Design Decisions

- **Session codes** (e.g. `tiger-piano-sunset-4821`) serve dual purpose: hashed for room routing, derived via PBKDF2 for AES-256-GCM encryption key. Relay only sees the hash.
- **Packet format**: `[1-byte type][12-byte nonce][ciphertext][16-byte auth tag]`. Types: 0x01 terminal_output, 0x02 terminal_input, 0x03 resize, 0x10-0x12 drive control, 0x20-0x21 ping/pong.
- **Nonce management**: Incrementing counter per direction (no reuse).
- **MVP terminal rendering**: Raw ANSI pipe (Option A). Guest must match host terminal size.

## Commands

```bash
# Install dependencies
npm install                    # CLI package (root)
cd server && npm install       # Relay server

# Run relay server locally
node server/index.js           # Listens on port 8080

# Run CLI
node bin/claude-party.js host          # Start hosting
node bin/claude-party.js join <code>   # Join a session

# Run tests
npm test                       # All tests
npx jest test/crypto.test.js   # Single test file

# Distribution
npx claude-party host          # Once published to npm
```

## Crypto Module (`src/crypto.js`)

Key derivation from session code:
- `salt = SHA256(session_code)`
- `room_id = SHA256("room:" + session_code).hex().slice(0, 16)`
- `encryption_key = PBKDF2(session_code, salt, 100000, 32, 'sha512')`

All using Node.js native `crypto` module.

## Language

Code, comments, and variable names are in English. UI strings may contain emoji.
