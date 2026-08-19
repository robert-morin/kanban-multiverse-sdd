# React frontend

This directory contains the TypeScript React implementation for the Kanban Multiverse showcase.

## Local run

```bash
cd frontend/typescript-react
npm install
npm run dev
```

The application runs on `http://localhost:3000` by default and binds to all interfaces, so it can also be opened through the computer's current LAN address.

During Vite development, API calls use same-origin paths such as `/api/v1/board`. Vite proxies `/api` to `VITE_PROXY_TARGET`, which defaults to `http://127.0.0.1:5000` for Flask:

```bash
VITE_PROXY_TARGET=http://127.0.0.1:5000 npm run dev
```

For Spring Boot, use `VITE_PROXY_TARGET=http://127.0.0.1:8080`. If the backend runs on another computer, set the target to that computer's reachable address, for example `http://backend-host:5000`. The browser only connects to the frontend origin, so a DHCP-assigned LAN address is not embedded in the frontend API URL and does not need to be added to Flask CORS settings.

`VITE_BACKEND_BASE_URL` remains available for deployments that intentionally use an absolute cross-origin backend URL. Leave it empty for the Vite proxy setup.
