# Ash

A focused ChatGPT chat interface built with Next.js.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local`.
3. Add your OpenAI API key and optional model.
4. Start the app:
   ```bash
   npm run dev
   ```

Open `http://localhost:3000`.

## Environment

- `OPENAI_API_KEY` (required): OpenAI API key.
- `OPENAI_MODEL` (optional): model name, defaults to `gpt-4o-mini`.

Never commit API keys or `.env.local`.
