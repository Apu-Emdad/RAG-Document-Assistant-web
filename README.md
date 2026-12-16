# RAG Document Assistant Web

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A small web app to ask questions about your own documents. It is the front end of [RAG-Document-Assistant-api](https://github.com/Apu-Emdad/RAG-Document-Assistant-api). The API finds the parts of your documents that match a question, and an AI model on your computer writes the answer. This app shows the result.

It has three pages and needs no login.

## Preview

![Screenshots of the Ask, Search and Documents pages. They change every 3 seconds.](docs/screenshots/slider.gif)

## Tech stack

| Area        | Tools                        |
| ----------- | ---------------------------- |
| Build       | Vite, TypeScript, Node.js 24 |
| UI          | React 19, Mantine            |
| Server data | TanStack Query, Axios        |
| Forms       | React Hook Form, Zod         |
| Tooling     | Yarn 4, oxlint, Prettier     |

## Requirements

- Node.js 24
- The API running (see step 1)

## Run it

**1. Start the API first**

The web app only shows what the API sends, so the API must be running at `http://localhost:5000`. Follow the steps in the [API README](https://github.com/Apu-Emdad/RAG-Document-Assistant-api#run-it).

**2. Get the code and use Node 24**

```bash
git clone https://github.com/Apu-Emdad/RAG-Document-Assistant-web.git
cd RAG-Document-Assistant-web
nvm install 24
nvm use 24
```

**3. Install the packages**

```bash
corepack enable
```

```bash
yarn install
```

Run `corepack enable` once for Node 24. It makes `yarn` use the project's Yarn 4.

**4. Create the settings file**

```bash
cp .env.example .env
```

`VITE_API_URL` is the address of the API, including `/api`. The default, `http://localhost:5000/api`, works when the API runs on your computer with its default settings.

**5. Start the web app**

```bash
yarn dev
```

Open `http://localhost:5001`. The web app must run on port 5001, because the API only accepts requests from that address (`WEB_ORIGIN` in the API's `.env`).

## Scripts

| Command          | What it does                      |
| ---------------- | --------------------------------- |
| `yarn dev`       | Starts the web app on port 5001   |
| `yarn build`     | Builds the app into `dist/`       |
| `yarn preview`   | Serves the built app on port 4173 |
| `yarn lint`      | Checks the code with oxlint       |
| `yarn typecheck` | Checks the types                  |
| `yarn format`    | Formats the code with Prettier    |

## Contributing

This is an open source project, and contributions are welcome: bug reports, ideas, documentation, and code. Read [CONTRIBUTING.md](CONTRIBUTING.md) to start, and follow the [Code of Conduct](CODE_OF_CONDUCT.md). To report a security problem, read [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © Emdadul Haque Apu
