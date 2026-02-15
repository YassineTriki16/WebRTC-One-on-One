# Product Requirements Document (PRD)
## Room-Based WebRTC Video Call (WebSocket Signaling)

### 1. Overview
Build a lightweight web application that enables real-time peer-to-peer video calling using **native WebRTC APIs**, with **WebSocket-only signaling**.

Users join a **room** and can only connect with other users in the same room. The UI must show both **local** and **remote** video streams.

This project will be pushed to GitHub and downloaded by juries, so **project size must remain small**:
- Avoid heavy frameworks
- Keep dependencies minimal
- Prefer vanilla HTML/CSS/JS (or minimal TypeScript, optional)
- No third-party video SDKs (Twilio, Daily, etc.)

---

### 2. Goals
#### Primary Goals
1. Access user camera and microphone (with user permission)
2. Establish a peer-to-peer WebRTC connection between two peers
3. Use WebSocket for signaling (offer/answer/ICE candidates)
4. Display local and remote video streams
5. Enforce room-based access (only same-room users connect)
6. Keep repository lightweight for quick download/review

#### Non-Goals
- Multi-party calls (beyond 1:1) unless explicitly added
- Screen sharing
- Recording
- TURN infrastructure deployment (optional fallback)
- Authentication (unless requested)

---

### 3. User Experience
#### Flow
1. User opens app
2. User enters a room name (e.g., "room123") and clicks Join
3. Browser requests camera/mic permissions
4. User sees their local preview video
5. When a second user joins the same room:
   - peers negotiate via WebSocket signaling
   - a WebRTC peer connection is established
6. Remote stream appears in the remote video element
7. Users can leave the room (close connection and stop tracks)

---

### 4. Functional Requirements

#### FR-1: Media Capture
- Must request and obtain audio+video via `navigator.mediaDevices.getUserMedia`
- Must show local video stream immediately after permission granted
- Must handle permission denial gracefully

Errors:
- "Camera/microphone permission denied."
- "No camera/microphone device available."

---

#### FR-2: Room System
- Users must join a room via room identifier (string)
- Signaling server must ensure:
  - signaling messages are relayed only to peers in the same room
  - users in different rooms never exchange signaling messages

---

#### FR-3: WebSocket Signaling (Exclusive)
- Signaling must occur exclusively via WebSocket:
  - join room
  - notify when peer joins/leaves
  - exchange SDP offer/answer
  - exchange ICE candidates

No alternative signaling mechanisms allowed.

---

#### FR-4: WebRTC Connection (Native APIs Only)
- Use `RTCPeerConnection` directly
- Add local tracks to the peer connection
- Handle negotiation and ICE exchange
- On receiving remote tracks, attach to remote video element

---

#### FR-5: UI Requirements
- Display:
  - Local video (muted to avoid feedback)
  - Remote video
  - Room join input + Join button
  - Status indicator (e.g., "Waiting for peer", "Connected", "Disconnected")
  - Optional Leave button

---

#### FR-6: Error Handling & Recovery
Must handle:
- WebSocket disconnect/reconnect
- Peer leaving the room
- ICE failures (surface as status)
- Invalid room join attempts

Show clear user-friendly messages.

---

### 5. Non-Functional Requirements

#### NFR-1: Lightweight Repository
Because juries will download the repo:
- Minimize dependencies
- Avoid bundlers if possible
- Keep node_modules out of repo (via .gitignore)
- Prefer a simple Node.js WebSocket server + static files

Target: repo should be small and easy to run.

---

#### NFR-2: Security Basics
- Use HTTPS in production (not required for local dev, but mention)
- Do not log sensitive SDP data in production (ok for dev)
- Validate room names (length/allowed chars)
- Avoid arbitrary message forwarding outside rooms

---

#### NFR-3: Performance
- Do not block UI thread
- Avoid unnecessary re-renders/large libs
- Use simple DOM updates

---

### 6. Acceptance Criteria
1. User can join a room and see local stream
2. Second user joining same room triggers a WebRTC connection
3. Local and remote videos display correctly
4. Signaling uses WebSocket only
5. Users in different rooms cannot connect
6. Clear handling of user leaving/disconnecting
7. Repo stays lightweight and easy to run

End of PRD
