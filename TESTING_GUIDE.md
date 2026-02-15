# Testing Guide - WebRTC 1:1 Video Call App

## Prerequisites
✅ Server is running (`npm start`)
✅ You see: `Local Client: http://localhost:3000`

---

## Test 1: Basic Connection (Same Room)

### Step 1: Open First Client
1. Open your browser (Chrome/Edge recommended)
2. Go to: `http://localhost:3000`
3. You should see a dark interface with "Join a Room" heading
4. In the input field, type: `test`
5. Click **Join Call**
6. **Allow camera/microphone** when prompted
7. You should see:
   - Your own video in the left panel (labeled "You")
   - Status at bottom: "Waiting for peer..."
   - Right panel says: "Waiting for peer..."

### Step 2: Open Second Client
1. Open a **NEW INCOGNITO/PRIVATE window** (Ctrl+Shift+N in Chrome)
   - Why incognito? To simulate a different user with separate camera access
2. Go to: `http://localhost:3000`
3. Type the **SAME** room name: `test`
4. Click **Join Call**
5. **Allow camera/microphone** when prompted

### Expected Result ✅
- **Client 1**: Should now show the second user's video on the right
- **Client 2**: Should show the first user's video on the right
- **Both**: Status should say "Connected" (in green)
- **Both**: You should see 2 video streams (local + remote)

---

## Test 2: Room Isolation (Different Rooms)

### Step 1: Keep Previous Tabs Open
Keep the two tabs from Test 1 connected in room `test`.

### Step 2: Open Third Client
1. Open **ANOTHER INCOGNITO window** (or regular tab)
2. Go to: `http://localhost:3000`
3. Type a **DIFFERENT** room name: `room2`
4. Click **Join Call**
5. Allow camera/microphone

### Expected Result ✅
- **Third client**: Shows "Waiting for peer..." (does NOT connect to `test` room)
- **First two clients**: Still connected, unaffected
- This proves **room isolation works**

---

## Test 3: Room Capacity Limit (Max 2 Peers)

### Step 1: Try to Join Full Room
1. Open a **FOURTH tab/window**
2. Go to: `http://localhost:3000`
3. Try to join room: `test` (which already has 2 peers)
4. Click **Join Call**

### Expected Result ✅
- You should see an **alert**: "Room is full (max 2 peers)"
- The page will reload
- The first two clients remain connected

---

## Test 4: Peer Leaving

### Step 1: Close One Peer
1. Go back to one of the tabs in room `test`
2. Click **Leave Room** button (or just close the tab)

### Expected Result ✅
- **Remaining peer**: 
  - Remote video disappears
  - Status changes to "Peer left room"
  - Local video still shows (you're still in the room)
  - Can wait for another peer to join

---

## Test 5: Reconnection

### Step 1: Join Again
1. In the tab that left, click **Join Call** again with room `test`
2. Or open a new tab and join `test`

### Expected Result ✅
- Connection re-establishes
- Both peers see each other again
- Status: "Connected"

---

## Common Issues & Troubleshooting

### ❌ "Could not access camera/microphone"
- **Solution**: Click the camera icon in browser address bar and allow permissions
- Or check browser settings → Privacy → Camera/Microphone

### ❌ Videos don't connect
- **Check**: Are both clients in the **exact same room name**? (case-sensitive)
- **Check**: Open browser console (F12) and look for errors
- **Try**: Refresh both tabs and rejoin

### ❌ "Disconnected from server"
- **Check**: Is `npm start` still running in the terminal?
- **Solution**: Restart the server

### ❌ Can't hear audio
- **Check**: Remote video is NOT muted (local video is intentionally muted)
- **Check**: System volume is up
- **Try**: Right-click remote video → Show controls → Unmute

---

## Quick Visual Checklist

### Successful Connection Looks Like:
```
┌─────────────────────────────────────────┐
│  WebRTC 1:1        Room: test          │
├─────────────────────────────────────────┤
│  ┌──────────┐      ┌──────────┐        │
│  │   You    │      │   Peer   │        │
│  │ (mirror) │      │ (remote) │        │
│  └──────────┘      └──────────┘        │
│                                         │
│  Connected ✓         [Leave Room]      │
└─────────────────────────────────────────┘
```

---

## Summary

✅ **Test 1**: Same room → Should connect  
✅ **Test 2**: Different rooms → Should NOT connect  
✅ **Test 3**: Third peer → Should be rejected  
✅ **Test 4**: Leave → Other peer notified  
✅ **Test 5**: Rejoin → Reconnects  

**All tests passing = App works correctly!**
