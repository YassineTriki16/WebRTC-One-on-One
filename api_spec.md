# API Specification

## 1. WebSocket Signaling API

### Connection
Client connects to:
ws://localhost:<PORT>

### join
Client -> Server:
{
  "type": "join",
  "room": "room123"
}

Server -> Client:
{
  "type": "joined",
  "room": "room123",
  "payload": {
    "peers": 0 | 1
  }
}

Server -> Room (others):
{
  "type": "peer-joined",
  "room": "room123"
}

### offer
Client -> Server:
{
  "type": "offer",
  "room": "room123",
  "payload": { "sdp": "<SDP string>" }
}

Server -> Peer:
{ same message forwarded }

### answer
Client -> Server:
{
  "type": "answer",
  "room": "room123",
  "payload": { "sdp": "<SDP string>" }
}

Server -> Peer:
{ forwarded }

### ice
Client -> Server:
{
  "type": "ice",
  "room": "room123",
  "payload": { "candidate": <RTCIceCandidateInit> }
}

Server -> Peer:
{ forwarded }

### peer-left
Server -> Peer:
{
  "type": "peer-left",
  "room": "room123"
}

### error
Server -> Client:
{
  "type": "error",
  "payload": { "message": "..." }
}

Notes:
- The server must never forward messages across rooms.
- The server does not store SDP or candidates long-term (relay only).

End of API Spec
