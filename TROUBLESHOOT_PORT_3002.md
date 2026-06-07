# localhost:3002 connection refused — checklist

## What the error means
`ERR_CONNECTION_REFUSED` usually means **nothing is listening on port 3002** (Next dev server did not start, crashed immediately, or is bound to a different port).

## Step 1 — run dev server from CMD (bypasses PowerShell script blocking)
1. Open **Command Prompt** (cmd.exe)
2. Run:
   ```bat
   cd /d "c:\Users\roshi\OneDrive\Desktop\skill-capital\skill-capital"
   npm.cmd run dev -- --port 3002
   ```
3. Copy/paste the first ~40 lines of the output (especially the lines containing `ready`, `error`, or `EADDRINUSE`).

## Step 2 — verify the port is listening
In another cmd window run:
```bat
netstat -ano | findstr ":3002"
```
- If nothing prints, the server is not running.

## Step 3 — ensure Next isn’t already running on another port
Run:
```bat
netstat -ano | findstr "LISTEN"
```
Look for `node` / `next` entries and note the port.

## Step 4 — confirm correct run command
Your package.json dev script is:
- `next dev` (no port override)
So you must use `-- --port 3002` when starting.

## Step 5 — if server crashes
Common causes:
- Missing environment variables during startup
- TypeScript/ESLint build error during boot

Paste the crash stack trace and I’ll patch the project.

