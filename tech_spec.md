# Technical Specification

## 1. Client Requirements
- Use native APIs:
  - navigator.mediaDevices.getUserMedia
  - RTCPeerConnection
  - RTCSessionDescription
  - RTCIceCandidate
  - WebSocket

- Attach streams:
  - localVideo.srcObject = localStream
  - remoteVideo.srcObject = remoteStream

- Local video must be muted to prevent audio feedback.

## 2. WebSocket Message Types (Recommended)
All messages JSON:
{
  "type": "join" | "peer-joined" | "peer-left" | "offer" | "answer" | "ice" | "error",
  "room": "roomId",
  "payload": { ... }
}

Payload examples:
- offer/answer: { sdp }
- ice: { candidate }

## 3. Server Room State
Maintain:
- Map<roomId, Set<socket>>
Rules:
- A socket can join only one room at a time (for simplicity)
- On disconnect: remove socket from room and notify others

## 4. Validations
- Room id length limit (e.g. 1..64)
- Allowed characters (letters, numbers, dash, underscore)
- Ignore messages from sockets not in a room
- Reject unknown message types

## 5. Failure Handling
Client should show status:
- "Connecting to signaling server..."
- "Waiting for peer..."
- "Connecting..."
- "Connected"
- "Peer left"
- "Disconnected"

Cleanup on leave:
- close RTCPeerConnection
- stop local media tracks
- clear remote video

## 6. Repository Size Optimization
- No heavy front-end frameworks required
- Avoid bundlers unless necessary
- Keep static assets minimal
- Use a single small Node server
- Ensure node_modules is excluded via .gitignore

End of Technical Spec
