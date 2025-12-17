# mbc - quick dev guide

This project uses TypeScript. The repository contains a `server.ts` entrypoint.

Quick setup (PowerShell):

1. Install dependencies:

```powershell
npm install
```

2. Install dev dependencies (if not already installed):

```powershell
npm install --save-dev ts-node-dev typescript @types/node @types/express @types/cors
```

3. Run in development (fast restarts):

```powershell
npm run dev
```

4. Build and run compiled JS for production:

```powershell
npm run build
npm start
```

Notes:
- `dev` uses `ts-node-dev` for fast restarts with TypeScript.
- `build` compiles to the `dist/` folder using `tsc` (make sure `outDir` in `tsconfig.json` is `dist`).
