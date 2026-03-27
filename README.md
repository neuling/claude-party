# claude-party

Multiplayer Claude Code sessions over the internet. One developer hosts, another joins with a session code. The terminal is streamed E2E-encrypted through a WebSocket relay.

```
┌─────────────────┐         ┌──────────────┐         ┌─────────────────┐
│   Host CLI      │         │ Relay Server │         │   Guest CLI     │
│                 │  WSS    │  (your VPS)  │  WSS    │                 │
│  ┌───────────┐  │────────>│              │<────────│  raw ANSI       │
│  │ claude    │  │  E2E    │  room router │  E2E    │  terminal       │
│  │ (node-pty)│  │  encr.  │  (no decrypt)│  encr.  │  mirror         │
│  └───────────┘  │         └──────────────┘         │                 │
└─────────────────┘                                   └─────────────────┘
```

## Quick Start

```bash
# Host starts a session
npx claude-party host

# Guest joins (code from host's terminal)
npx claude-party join tiger-piano-sunset-4821
```

## Controls

| Shortcut | Host | Guest |
|----------|------|-------|
| **Ctrl+T** | Grant/revoke drive | Request/release drive |
| **Ctrl+Q** | Quit | Quit |

When the guest is not driving, they can type messages that appear as suggestions on the host's screen.

## Self-Hosting the Relay

By default, sessions connect to the public relay. To run your own:

```bash
cd server
docker compose up -d
```

Then tell both sides to use it:

```bash
claude-party host --relay ws://your-server:8080
claude-party join <code> --relay ws://your-server:8080
```

For TLS (recommended for production), put it behind a reverse proxy. See `server/nginx.conf.example` as a starting point.

## How It Works

- **Session codes** (e.g. `tiger-piano-sunset-4821`) serve dual purpose: hashed for relay room routing, derived via PBKDF2 for AES-256-GCM encryption. The relay only sees the hash — never the code or the content.
- **Host** spawns `claude` in a PTY via node-pty, encrypts all output, streams it through the relay.
- **Guest** decrypts the stream and pipes raw ANSI to their terminal.
- **Driver model**: one person types at a time. Toggle with Ctrl+T.

## Prerequisites

- Node.js 20+
- [Claude Code](https://claude.ai/code) installed (`claude` in PATH) — host only

## Development

```bash
npm install
npm test                    # 31 tests
node server/index.js        # local relay on :8080
node bin/claude-party.js host --relay ws://localhost:8080
node bin/claude-party.js join <code> --relay ws://localhost:8080
```

## License

MIT
