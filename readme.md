# WebRTC 1:1 Video Call App

A lightweight, room-based video call application using native WebRTC and WebSocket signaling. No heavy frameworks, no external video SDKs.

## Features
- **Proximity**: 1:1 Video Calling
- **Isolation**: Room-based access (only peers in the same room connect)
- **Tech Stack**:
    - **Client**: Vanilla JS, HTML, CSS (No frameworks)
    - **Server**: Node.js + `ws` (WebSocket)
    - **Signaling**: WebSocket-only (Offer/Answer/ICE)

## Prerequisites
- Node.js installed

## Quick Start

1.  **Install dependencies** (Only `ws` is required)
    ```bash
    npm install
    ```

2.  **Start the server**
    ```bash
    npm start
    ```
    *Or run `node server.js` directly.*

3.  **Open in Browser**
    - Go to `http://localhost:3000`
    - Enter a room name (e.g., `test`) and click **Join**.
    - Allow Camera/Microphone access.

4.  **Connect a Peer**
    - Open a new tab or browser window (Incognito recommended to simulate distinct user).
    - Go to `http://localhost:3000`.
    - Join the **SAME** room (`test`).
    - Video should connect automatically.

## How it Works

### Signaling Flow
1.  **Join**: Client connects via WebSocket and sends `join` event with `roomId`.
2.  **Discovery**: Server notifies existing peer in the room (`peer-joined`).
3.  **Negotiation**:
    - Existing peer (Caller) creates WebRTC Offer -> sends via WS.
    - New peer (Callee) receives Offer -> sends Answer via WS.
    - Both peers exchange ICE Candidates via WS.
4.  **P2P Connection**: Once connected, video flows directly between peers (Peer-to-Peer). Server does not touch the video stream.

### Room Isolation
- The server maintains a `Map<roomId, Set<socket>>`.
- When a socket sends a message, the server only relays it to other sockets *in that specific room*.
- Peers in `room1` cannot see or connect to peers in `room2`.

## Project Structure
```
/
├── server.js           # Single file Node.js server (HTTP + WebSocket)
├── public/
│   ├── index.html      # Main UI
│   ├── style.css       # Dark mode styling
│   └── app.js          # WebRTC & Signaling logic
├── package.json
└── .gitignore
```
