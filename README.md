# 🎅 Μυστικός Άγιος Βασίλης (Secret Santa)

A tiny Secret Santa page in Greek, built with Next.js. It runs serverless (for example on Vercel).

- Each person picks their name and sees who they're buying a gift for.
- One draw per name and one per IP: after drawing, that IP only ever sees its own result.
- The pairs are calculated on the server from a secret key and never stored. Everyone sits in one shuffled circle and gives to the next person, so nobody gets themselves and nobody is left out.
- Only the draw locks (name ↔ IP) are stored, in Upstash Redis.

## Deploy (Vercel)

1. Import this repo in Vercel.
2. Set environment variables:
   - `SANTA_SECRET`: a long random string, e.g. `openssl rand -hex 24`. Anyone who has it can work out every pair.
   - `SANTA_NAMES`: comma-separated participants, e.g. `Μαρία,Γιώργος,Ελένη`
3. In the Storage tab, add **Upstash Redis** and connect it to the project (this sets `KV_REST_API_URL` / `KV_REST_API_TOKEN`).
4. Deploy.

Don't change `SANTA_NAMES` or `SANTA_SECRET` after people start drawing: the pairs would change.
To reset, delete the `santa:*` keys in Redis.

## Local

```bash
npm install
echo "SANTA_SECRET=dev-secret" > .env.local
npm run dev
```

Without Redis it uses in-memory storage, and without `SANTA_NAMES` it uses `names.json`.

## Note

People on the same Wi-Fi often share an IP, so only one of them can draw from that network.

## License

MIT
