# RAG Document Assistant Web

A small web app to ask questions about your own documents. It is the front end of [RAG-Document-Assistant-api](https://github.com/Apu-Emdad/RAG-Document-Assistant-api). The API finds the parts of your documents that match a question, and an AI model on your computer writes the answer. This app shows the result.

It has three pages and needs no login.

## Pages

### Ask

Type a question and click **Ask**. The page shows:

- **The answer**, written from your documents. If the answer is not in them, you see "I don't know".
- **The sources**: the 4 pieces of your documents used to write the answer, each with its file name.

An answer can take up to about a minute, so the page shows a loading message while it waits. If something goes wrong, it shows the error and a **Try again** button.

### Search

Type a question and click **Search**. The page shows the 4 pieces of your documents that match the question best, each with its file name. No answer is written, so it is fast. Use it to check which pieces a question finds.

### Documents

Add the files the assistant answers from. Click **Choose files** and pick up to 10 files (`.md`, `.txt` or `.pdf`, up to 5 MB each). A file of the wrong type or a file that is too big shows an error, and the other files are still added.

The API saves the files at once and reads them in the background, so a big PDF does not block the page. Each file in the list has a status, and the page updates it live, with no refresh:

- **Waiting**: saved, not read yet.
- **Processing**: being read and cut into pieces.
- **Ready**: Ask and Search can use it. The list shows the number of pieces.
- **Failed**: the file could not be read. The list shows the error. If the file replaced an older one, the old pieces are still used.

The page gets the changes from the API's `GET /documents/events` stream while it is open, and closes the stream when you leave.

Click **Delete** and confirm to remove a file and its pieces. A file with the same name as a saved one replaces it, but the page asks you to confirm first. It lists the files that will be replaced, and **Cancel** uploads nothing.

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
