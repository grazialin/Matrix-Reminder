# Matrix Reminder

> A Matrix-themed desktop reminder app built with Wails (Go + JS)

![Platform](https://img.shields.io/badge/platform-macOS-lightgrey)
![Go](https://img.shields.io/badge/Go-1.19-00ADD8)
![Wails](https://img.shields.io/badge/Wails-v2.8-red)
![License](https://img.shields.io/badge/license-MIT-green)

<!-- Add a screenshot here -->
<!-- ![screenshot](./screenshot.png) -->

## Features

- **Matrix rain** — Animated katakana/ASCII rain canvas background
- **Reminder management** — Add, delete, and track reminders with a title, time, and optional description
- **iOS-style drum picker** — Scroll-wheel date/time selector (Year · Month · Day · Hour · Minute)
- **Alert on trigger** — Window comes to front, plays a system sound, and shows a glitch animation when a reminder fires
- **History panel** — Collapsible section for past (triggered/dismissed) reminders
- **Sound settings** — Choose from macOS system sounds (Glass, Ping, Hero, etc.)
- **Bilingual UI** — Toggle between English and Chinese (中文)
- **Persistent storage** — Reminders saved to `~/.matrix-reminder/reminders.json`

## Requirements

- macOS (Apple Silicon or Intel)
- [Go 1.19+](https://go.dev/dl/)
- [Node.js 16+](https://nodejs.org/)
- [Wails v2](https://wails.io/docs/gettingstarted/installation): `go install github.com/wailsapp/wails/v2/cmd/wails@v2.8.0`

## Development

```bash
# Clone the repo
git clone https://github.com/grazialin/Matrix-Reminder.git
cd Matrix-Reminder

# Install frontend dependencies
cd frontend && npm install && cd ..

# Run in dev mode (hot reload)
wails dev
```

## Build

```bash
# Build a production .app bundle
wails build

# The output will be at:
# build/bin/Matrix Reminder.app
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Go, Wails v2 |
| Frontend | Vanilla JS, Vite |
| Styling | Pure CSS (Matrix green theme) |
| Storage | JSON file (`~/.matrix-reminder/`) |
| Sound | macOS `afplay` |

## License

MIT
