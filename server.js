const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const PORT = 3000;

// --- 1. HTTP Server for Static Files ---
const server = http.createServer((req, res) => {
    // Serve files from public directory
    let filePath = path.join(__dirname, 'public', req.url === '/' ? 'index.html' : req.url);
    const extname = path.extname(filePath);
    let contentType = 'text/html';

    switch (extname) {
        case '.js': contentType = 'text/javascript'; break;
        case '.css': contentType = 'text/css'; break;
        case '.json': contentType = 'application/json'; break;
        case '.png': contentType = 'image/png'; break;
        case '.jpg': contentType = 'image/jpg'; break;
        case '.ico': contentType = 'image/x-icon'; break;
    }

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                res.writeHead(404);
                res.end('404 File Not Found');
            } else {
                res.writeHead(500);
                res.end('Server Error: ' + error.code);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

// --- 2. WebSocket Server for Signaling ---
const wss = new WebSocket.Server({ server });

// Map<roomId, Set<WebSocket>>
const rooms = new Map();

wss.on('connection', (ws) => {
    let currentRoom = null;

    ws.on('message', (message) => {
        let data;
        try {
            data = JSON.parse(message);
        } catch (e) {
            console.error('Invalid JSON received');
            return;
        }

        const { type, room, payload } = data;

        switch (type) {
            case 'join':
                handleJoin(ws, room);
                break;
            case 'offer':
            case 'answer':
            case 'ice':
                handleSignaling(ws, type, room, payload);
                break;
            default:
                console.log('Unknown message type:', type);
        }
    });

    ws.on('close', () => {
        if (currentRoom) {
            handleLeave(ws, currentRoom);
        }
    });

    // Helper: Handle Join
    function handleJoin(socket, roomId) {
        if (currentRoom) {
             // Already in a room, maybe handle switch? For now just ignore or re-join
             handleLeave(socket, currentRoom);
        }

        if (!rooms.has(roomId)) {
            rooms.set(roomId, new Set());
        }

        const roomPeers = rooms.get(roomId);

        // Enforce 1:1 limit (max 2 peers)
        if (roomPeers.size >= 2) {
            socket.send(JSON.stringify({ 
                type: 'error', 
                payload: { message: 'Room is full (max 2 peers)' } 
            }));
            return;
        }

        roomPeers.add(socket);
        currentRoom = roomId;

        console.log(`Socket joined room ${roomId}. Peers: ${roomPeers.size}`);

        // Acknowledge join
        socket.send(JSON.stringify({
            type: 'joined',
            room: roomId,
            payload: { peerCount: roomPeers.size }
        }));

        // Notify other peer if exists
        roomPeers.forEach(peer => {
            if (peer !== socket) {
                peer.send(JSON.stringify({ type: 'peer-joined', room: roomId }));
            }
        });
    }

    // Helper: Handle relay (Offer/Answer/ICE)
    function handleSignaling(socket, type, roomId, payload) {
        // Security: Ensure socket is actually in this room
        if (currentRoom !== roomId) {
            console.warn(`Socket attempted to signal in wrong room. Current: ${currentRoom}, Target: ${roomId}`);
            return;
        }

        const roomPeers = rooms.get(roomId);
        if (roomPeers) {
            roomPeers.forEach(peer => {
                if (peer !== socket) {
                    peer.send(JSON.stringify({ type, room: roomId, payload }));
                }
            });
        }
    }

    // Helper: Handle Leave
    function handleLeave(socket, roomId) {
        if (rooms.has(roomId)) {
            const roomPeers = rooms.get(roomId);
            roomPeers.delete(socket);
            
            console.log(`Socket left room ${roomId}. Remaining: ${roomPeers.size}`);

            // Notify remaining peer
            roomPeers.forEach(peer => {
                peer.send(JSON.stringify({ type: 'peer-left', room: roomId }));
            });

            // Cleanup empty room
            if (roomPeers.size === 0) {
                rooms.delete(roomId);
            }
        }
        currentRoom = null;
    }
});

// --- 3. Start Server ---
server.listen(PORT, () => {
    console.log(`\nStarting WebRTC 1:1 App...`);
    console.log(`- Local Client: http://localhost:${PORT}`);
    console.log(`- Signaling Server: ws://localhost:${PORT}`);
    console.log(`- Press Ctrl+C to stop\n`);
});
