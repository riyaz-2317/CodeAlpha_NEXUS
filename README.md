# 🎥 Nexus — Real-Time Video Conferencing

A professional, full-stack video conferencing and collaboration platform built with WebRTC, Socket.io, React, and Node.js.

---

## ✨ Features

| Feature | Technology |
|---|---|
| 🎥 Multi-user video calling | WebRTC (simple-peer) |
| 🖥 Screen sharing | `getDisplayMedia` API |
| 💬 Real-time chat | Socket.io |
| 🎨 Collaborative whiteboard | HTML Canvas + Socket.io |
| 📁 File sharing | Multer + Socket.io |
| 🔐 User authentication | JWT + bcryptjs |
| 👤 Guest access | No signup required |
| 🔒 Encryption badge | AES-256 ready |
| 😄 Reactions | Floating emoji broadcasts |
| ⏱ Meeting timer | Live call duration |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (optional — guest mode works without it)

### 1. Clone & Install
```bash
# Install all dependencies (root + client)
npm run install:all
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your settings
```

`.env` settings:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/nexus   # optional
JWT_SECRET=your_secret_key_here
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

### 3. Run Development Servers
```bash
npm run dev
```

This starts:
- **Backend** on `http://localhost:5000`
- **React frontend** on `http://localhost:3000`

Open `http://localhost:3000` in your browser.

---

## 📁 Project Structure

```
nexus/
├── server/
│   ├── index.js              # Express + Socket.io server
│   ├── models/
│   │   ├── User.js           # MongoDB user model
│   │   └── Room.js           # MongoDB room model
│   ├── routes/
│   │   ├── auth.js           # Register, login, guest
│   │   ├── rooms.js          # Room creation
│   │   └── files.js          # File upload/download
│   ├── socket/
│   │   └── handler.js        # All real-time socket events
│   └── middleware/
│       └── auth.js           # JWT middleware
├── client/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js            # Router
│       ├── context/
│       │   ├── AuthContext.js   # Auth state
│       │   └── SocketContext.js # Socket connection
│       ├── hooks/
│       │   ├── useWebRTC.js     # Peer connections
│       │   └── useMedia.js      # Camera/mic/screen
│       ├── pages/
│       │   ├── LoginPage.js     # Auth / guest join
│       │   ├── LobbyPage.js     # Create / join meeting
│       │   └── RoomPage.js      # Main conference room
│       └── components/
│           ├── VideoTile.js     # Individual video tile
│           ├── ChatPanel.js     # Chat sidebar
│           ├── ParticipantsPanel.js
│           ├── Whiteboard.js    # Collaborative canvas
│           └── FilesPanel.js    # File share UI
├── package.json
└── .env.example
```

---

## 🌐 How It Works

### WebRTC Flow
1. User A joins → socket emits `join-room`
2. Server notifies User B via `user-joined`
3. User B creates a peer (`initiator: false`)
4. User A creates a peer (`initiator: true`) and sends an **offer**
5. ICE candidates are exchanged via the signaling server
6. Direct P2P video/audio stream established

### Socket Events
| Event | Direction | Description |
|---|---|---|
| `join-room` | Client→Server | Join a room with user info |
| `user-joined` | Server→Client | New participant arrived |
| `offer/answer/ice-candidate` | Peer→Peer | WebRTC signaling |
| `send-message` | Client→Server | Chat message |
| `new-message` | Server→Client | Broadcast message |
| `whiteboard-draw` | Peer→Peer | Canvas drawing sync |
| `share-file` | Client→Server | File metadata broadcast |
| `toggle-mic/cam` | Client→Server | Media state updates |
| `reaction` | Client→Server | Emoji reactions |

---

## 🔒 Security Notes

- JWT tokens expire in 7 days
- Passwords hashed with bcrypt (12 rounds)
- File uploads validated for dangerous extensions
- Guest mode uses ephemeral tokens
- For production: add HTTPS (required for camera/mic access)
- For production: use a TURN server (Twilio, Coturn) for NAT traversal

---

## 🛠 Production Deployment

### Add a TURN server (important for users behind NAT)
In `client/src/hooks/useWebRTC.js`, update `ICE_SERVERS`:
```js
const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    {
      urls: 'turn:your-turn-server.com:3478',
      username: 'your_username',
      credential: 'your_password'
    }
  ]
};
```

### Build for production
```bash
npm run build
NODE_ENV=production npm start
```

---

## 🧪 Testing Locally with Multiple Users

1. Start the dev servers: `npm run dev`
2. Open `http://localhost:3000` in **Chrome** → create a meeting, copy the Room ID
3. Open `http://localhost:3000` in a **different browser** (Firefox/Edge) or incognito window
4. Paste the Room ID and join
5. Both tabs should now see each other's video!

---

## 📦 Key Dependencies

| Package | Purpose |
|---|---|
| `socket.io` | Real-time bidirectional events |
| `simple-peer` | WebRTC abstraction layer |
| `express` | HTTP server & REST API |
| `mongoose` | MongoDB ODM |
| `jsonwebtoken` | JWT auth |
| `bcryptjs` | Password hashing |
| `multer` | File upload handling |
| `react-router-dom` | Client-side routing |
| `axios` | HTTP client |
