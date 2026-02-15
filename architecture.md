# System Architecture — WebRTC 1:1 with WebSocket Signaling

## 1. Components
1) Client Web App (static HTML/CSS/JS)
   - Captures media
   - Creates RTCPeerConnection
   - Connects to WebSocket signaling server
   - Renders local/remote video

2) WebSocket Signaling Server (Node.js)
   - Manages rooms
   - Relays signaling messages ONLY within same room
   - Not a media relay (no video passes through server)

## 2. Signaling Responsibilities
Server relays:
- "join" / "joined" / "peer-joined" / "peer-left"
- SDP offer
- SDP answer
- ICE candidates

Server must ensure:
- Each socket belongs to 0 or 1 room at a time
- Messages are forwarded only to other sockets in the same room

## 3. WebRTC Flow (1:1)
1) Both clients join the same room via WebSocket
2) When second peer arrives:
   - One peer becomes "caller" (offerer)
3) Offerer:
   - creates offer (createOffer)
   - sets local description
   - sends offer via WebSocket
4) Answerer:
   - sets remote description
   - creates answer (createAnswer)
   - sets local description
   - sends answer via WebSocket
5) Both sides exchange ICE candidates as they are discovered
6) Once connected:
   - remote track event attaches stream to remote video element

## 4. Role Assignment (Offerer vs Answerer)
Simplest method:
- First peer in room waits
- Second peer triggers first peer to create offer (or server designates roles)

## 5. STUN/TURN
- Use a public STUN server for ICE (acceptable)
- TURN is optional; if not provided, document limitation:
  - some NATs may fail to connect without TURN

End of Architecture
