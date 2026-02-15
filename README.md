# WebRTC 1:1 Video Call App

A lightweight, room-based video call application using **native WebRTC APIs** and **WebSocket signaling**. Built for simplicity and ease of deployment.

![WebRTC](https://img.shields.io/badge/WebRTC-Native-blue)
![Node.js](https://img.shields.io/badge/Node.js-Server-green)
![License](https://img.shields.io/badge/License-ISC-yellow)

## 🎯 Features

- **1:1 Video Calling** - Peer-to-peer video and audio communication
- **Room-Based Access** - Users join rooms; only same-room peers connect
- **Native WebRTC** - No third-party SDKs (Twilio, Daily, etc.)
- **WebSocket Signaling** - Exclusive signaling via WebSocket
- **Minimal Dependencies** - Only `ws` package required
- **Lightweight** - Small repository size (~20KB)

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YassineTriki16/WebRTC-One-on-One.git
   cd WebRTC-One-on-One
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Open in browser**
   - Navigate to `http://localhost:3000`
   - Enter a room name and click **Join Call**
   - Allow camera/microphone permissions

5. **Connect a peer**
   - Open a new browser window (Incognito recommended)
   - Go to `http://localhost:3000`
   - Join the **same room name**
   - Video connection will establish automatically

## 📁 Project Structure

```
WebRTC-One-on-One/
├── server.js              # Node.js server (HTTP + WebSocket)
├── public/
│   ├── index.html         # Client UI
│   ├── app.js             # WebRTC & signaling logic
│   └── style.css          # Styling
├── package.json           # Dependencies
├── .gitignore            # Git exclusions
├── README.md             # This file
└── TESTING_GUIDE.md      # Detailed testing instructions
```

## 🔧 How It Works

### Signaling Flow
1. **Join**: Client connects via WebSocket and sends `join` message with room ID
2. **Discovery**: Server notifies existing peer in the room (`peer-joined`)
3. **Negotiation**:
   - Existing peer creates WebRTC Offer → sends via WebSocket
   - New peer receives Offer → sends Answer via WebSocket
   - Both peers exchange ICE candidates via WebSocket
4. **P2P Connection**: Video/audio flows directly between peers (not through server)

### Room Isolation
- Server maintains `Map<roomId, Set<socket>>`
- Messages are **only relayed** to sockets in the same room
- Peers in different rooms cannot connect or see each other

### Constraints
- Maximum **2 peers per room** (1:1 calling)
- Third peer attempting to join receives "Room is full" error

## 🧪 Testing

See **[TESTING_GUIDE.md](./TESTING_GUIDE.md)** for comprehensive testing instructions.

**Quick Test:**
1. Open `http://localhost:3000` in two browser windows
2. Join the same room in both windows
3. Verify video appears on both sides
4. Try joining a different room in a third window (should not connect)

## 🛠️ Technologies

- **Client**: Vanilla JavaScript, HTML5, CSS3
- **Server**: Node.js + `ws` (WebSocket library)
- **WebRTC**: Native browser APIs
- **Signaling**: WebSocket (exclusive)

## 📝 Configuration

### Change Port
Edit `server.js`:
```javascript
const PORT = 3000; // Change to your desired port
```

### STUN Servers
Edit `public/app.js`:
```javascript
const rtcConfig = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' }
    ]
};
```

## 🔒 Security Notes

- Use **HTTPS** in production (required for getUserMedia on non-localhost)
- Consider adding authentication for production deployments
- TURN servers may be needed for restrictive NAT environments

## 📄 License

ISC

## 👤 Author

**Yassine Triki**
- GitHub: [@YassineTriki16](https://github.com/YassineTriki16)

## 🤝 Contributing

This is a demonstration project. Feel free to fork and modify for your needs.

---

**Built with ❤️ using Native WebRTC APIs**
