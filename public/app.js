// DOM Elements
const joinScreen = document.getElementById('join-screen');
const callScreen = document.getElementById('call-screen');
const roomInput = document.getElementById('room-input');
const joinBtn = document.getElementById('join-btn');
const leaveBtn = document.getElementById('leave-btn');
const errorMsg = document.getElementById('error-msg');
const localVideo = document.getElementById('local-video');
const remoteVideo = document.getElementById('remote-video');
const connectionStatus = document.getElementById('connection-status');
const roomInfo = document.getElementById('room-info');
const currentRoomId = document.getElementById('current-room-id');
const remoteStatus = document.getElementById('remote-status');

// WebRTC Config
const rtcConfig = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' }, // Public Google STUN
        { urls: 'stun:stun1.l.google.com:19302' }
    ]
};

// State
let localStream = null;
let peerConnection = null;
let ws = null;
let roomId = null;

// Helper: Update Status UI
function updateStatus(message, type = 'normal') {
    connectionStatus.textContent = message;
    if (type === 'connecting') {
        connectionStatus.className = 'badge connecting';
    } else if (type === 'connected') {
        connectionStatus.className = 'badge';
        connectionStatus.style.color = '#4ade80'; // Green
    } else {
        connectionStatus.className = 'badge';
        connectionStatus.style.color = '#aaa';
    }
}

// 1. Join Room
joinBtn.addEventListener('click', async () => {
    const room = roomInput.value.trim();
    if (!room) {
        showError('Please enter a room name');
        return;
    }

    try {
        // Get User Media
        localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localVideo.srcObject = localStream;

        // UI Switch
        joinScreen.classList.add('hidden');
        callScreen.classList.remove('hidden');
        roomInfo.classList.remove('hidden');
        currentRoomId.textContent = room;
        roomId = room;

        // Connect WebSocket
        connectWebSocket(room);

    } catch (err) {
        console.error('Media access permission denied or error:', err);
        showError('Could not access camera/microphone. Please allow permissions.');
    }
});

// Leave Room
leaveBtn.addEventListener('click', () => {
    hangup();

    // UI Switch back
    callScreen.classList.add('hidden');
    joinScreen.classList.remove('hidden');
    roomInfo.classList.add('hidden');

    // Reset inputs
    roomInput.value = '';
    errorMsg.classList.add('hidden');
});

function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.classList.remove('hidden');
}

// 2. WebSocket Connection
function connectWebSocket(room) {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    ws = new WebSocket(`${protocol}//${host}`);

    ws.onopen = () => {
        console.log('WS Connected');
        updateStatus('Connected to server, joining room...', 'connecting');
        sendSignal('join', {});
    };

    ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        handleSignal(data);
    };

    ws.onclose = () => {
        updateStatus('Disconnected from server');
    };
}

function sendSignal(type, payload) {
    if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type, room: roomId, payload }));
    }
}

// 3. Signaling & WebRTC Logic
async function handleSignal(data) {
    const { type, payload } = data;
    console.log('Received signal:', type);

    switch (type) {
        case 'joined':
            // Payload contains { peerCount }. If peerCount > 1, wait for Offer?
            // Actually, simplest is: newly joined user initiates if there's someone else?
            // Or better: Let the *existing* user initiate when they see 'peer-joined'.
            // Here we just log it.
            updateStatus('Waiting for peer...');
            break;

        case 'peer-joined':
            updateStatus('Peer joined. Connecting...', 'connecting');
            remoteStatus.textContent = "Connecting...";
            // We are the "old" peer, so we initiate the offer (Caller)
            createPeerConnection();
            await createAndSendOffer();
            break;

        case 'offer':
            updateStatus('Incoming call...', 'connecting');
            remoteStatus.textContent = "Connecting...";
            // We are the "new" peer (Callee) receiving an offer
            if (!peerConnection) createPeerConnection();
            await handleOffer(payload);
            break;

        case 'answer':
            await handleAnswer(payload);
            updateStatus('Connected', 'connected');
            remoteStatus.textContent = "";
            break;

        case 'ice':
            await handleCandidate(payload);
            break;

        case 'peer-left':
            updateStatus('Peer left room');
            remoteStatus.textContent = "Peer left";
            cleanupPeerConnection(); // Keep local stream, close PC
            if (remoteVideo.srcObject) {
                remoteVideo.srcObject = null;
            }
            break;

        case 'error':
            alert(payload.message);
            hangup();
            window.location.reload();
            break;
    }
}

// 4. WebRTC Functions

function createPeerConnection() {
    if (peerConnection) return;

    peerConnection = new RTCPeerConnection(rtcConfig);

    // Add local tracks
    localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
    });

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
            sendSignal('ice', { candidate: event.candidate });
        }
    };

    // Handle Remote Stream
    peerConnection.ontrack = (event) => {
        console.log('Received remote track');
        remoteVideo.srcObject = event.streams[0];
        remoteStatus.textContent = "";
        updateStatus('Connected', 'connected');
    };

    // Connection State Changes
    peerConnection.onconnectionstatechange = () => {
        console.log('Connection state:', peerConnection.connectionState);
        if (peerConnection.connectionState === 'disconnected' ||
            peerConnection.connectionState === 'failed') {
            updateStatus('Connection lost/failed');
        } else if (peerConnection.connectionState === 'connected') {
            updateStatus('Connected', 'connected');
        }
    };
}

async function createAndSendOffer() {
    try {
        const offer = await peerConnection.createOffer();
        await peerConnection.setLocalDescription(offer);
        sendSignal('offer', { sdp: offer });
    } catch (err) {
        console.error('Error creating offer:', err);
    }
}

async function handleOffer(payload) {
    try {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(payload.sdp));
        processIceQueue(); // Flush buffered candidates

        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);
        sendSignal('answer', { sdp: answer });
    } catch (err) {
        console.error('Error handling offer:', err);
    }
}

async function handleAnswer(payload) {
    try {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(payload.sdp));
        processIceQueue(); // Flush buffered candidates
    } catch (err) {
        console.error('Error handling answer:', err);
    }
}

// Queue for ICE candidates received before remote description is set
let iceCandidatesQueue = [];

async function handleCandidate(payload) {
    try {
        if (!peerConnection) return;

        const candidate = new RTCIceCandidate(payload.candidate);

        // If remote description is set, add strictly
        if (peerConnection.remoteDescription && peerConnection.remoteDescription.type) {
            await peerConnection.addIceCandidate(candidate);
        } else {
            // Buffer it
            iceCandidatesQueue.push(candidate);
        }
    } catch (err) {
        console.error('Error adding ICE candidate:', err);
    }
}

async function processIceQueue() {
    if (!peerConnection) return;

    while (iceCandidatesQueue.length > 0) {
        const candidate = iceCandidatesQueue.shift();
        try {
            await peerConnection.addIceCandidate(candidate);
        } catch (err) {
            console.error('Error adding buffered ICE candidate:', err);
        }
    }
}

function cleanupPeerConnection() {
    if (peerConnection) {
        peerConnection.close();
        peerConnection = null;
    }
    iceCandidatesQueue = [];
}

function hangup() {
    cleanupPeerConnection();
    if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
        localStream = null;
    }
    if (ws) {
        ws.close();
        ws = null;
    }
    roomId = null;
}
