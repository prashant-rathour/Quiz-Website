# QuizDuel — Real-Time Multiplayer Quiz Application

A full-stack real-time multiplayer quiz game built with **Express + Socket.IO** (backend) and **React + Vite + Tailwind CSS** (frontend).

## 🎮 How It Works

1. **Host** creates a quiz room and gets a 6-character room code
2. **Host** uploads a set of questions (JSON format)
3. **Players** join the room using the room code
4. **Host** starts the game when ready (minimum 2 players)
5. Players answer questions in real-time with speed-based scoring
6. Final leaderboard crowns the winner 🏆

## 📁 Project Structure

```
QUIZ APP/
├── server/          # Express + Socket.IO backend
│   ├── src/
│   │   ├── index.js           # Server entry point
│   │   ├── routes/rooms.js    # REST API endpoints
│   │   ├── ws/wsHandler.js    # WebSocket event handlers
│   │   ├── game/roomManager.js # In-memory room store
│   │   ├── game/gameLogic.js  # Scoring & game flow
│   │   ├── middleware/        # Express middleware
│   │   └── utils/             # Helpers & logger
│   └── questions.json         # Sample questions
│
├── client/          # React + Vite frontend
│   ├── src/
│   │   ├── pages/             # Screen components
│   │   ├── components/        # Reusable UI components
│   │   ├── hooks/             # useQuizSocket custom hook
│   │   ├── context/           # React Context for game state
│   │   └── utils/             # Constants & helpers
│   └── index.html
│
└── README.md
```

## 🛠 Prerequisites

- **Node.js** 18 or higher
- **npm** 9 or higher

## 🚀 Getting Started

### 1. Clone and install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure environment variables

```bash
# Server
cp server/.env.example server/.env

# Client
cp client/.env.example client/.env
```

Default values work for local development — no changes needed.

### 3. Run the application

Open **two terminals**:

```bash
# Terminal 1 — Start the server
cd server
npm run dev
```

```bash
# Terminal 2 — Start the client
cd client
npm run dev
```

The server runs on **http://localhost:3001** and the client on **http://localhost:5173**.

## 🌐 Environment Variables

### Server (`server/.env`)

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3001` | Server port |
| `CLIENT_URL` | `http://localhost:5173` | CORS origin for the client |

### Client (`client/.env`)

| Variable | Default | Description |
|---|---|---|
| `VITE_SERVER_URL` | `http://localhost:3001` | REST API base URL |
| `VITE_WS_URL` | `http://localhost:3001` | WebSocket server URL |

## 📝 Question Format

Questions are uploaded as a JSON array. Each question object:

```json
{
  "id": "q1",
  "question": "What does typeof null return in JavaScript?",
  "options": ["null", "undefined", "object", "string"],
  "correctAnswer": "object",
  "timeLimit": 20
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | Unique question identifier |
| `question` | string | The question text |
| `options` | string[] | Exactly 4 answer choices |
| `correctAnswer` | string | Must match one of the options |
| `timeLimit` | number | Seconds allowed to answer |

A sample `questions.json` with 10 questions is included in the `server/` directory.

## 🔌 WebSocket Events

### Client → Server

| Event | Payload | Description |
|---|---|---|
| `room:join` | `{ roomCode, playerName }` | Player joins a room |
| `game:start` | `{ roomCode }` | Host starts the game |
| `game:answer` | `{ roomCode, answer }` | Player submits an answer |
| `game:next_question` | `{ roomCode }` | Host advances to next question |

### Server → Client

| Event | Payload | Description |
|---|---|---|
| `room:joined` | `{ playerId, players, roomCode }` | Sent to player on successful join |
| `room:player_joined` | `{ players }` | Broadcast when a new player joins |
| `game:started` | — | Broadcast when host starts game |
| `game:question` | `{ questionIndex, question, options, timeLimit, totalQuestions }` | Current question (no answer) |
| `game:question_result` | `{ correctAnswer, playerResults, scoreboard }` | Results after question ends |
| `game:ended` | `{ leaderboard, reason? }` | Final results |
| `error` | `{ message }` | Error message |

## 🏆 Scoring

- **Base**: 1,000 points per correct answer
- **Speed bonus**: Faster answers earn more points — `score = 1000 × (1 - timeTaken / timeLimit)`
- **Minimum**: 100 points for any correct answer, regardless of time
- **Wrong answer**: 0 points

## 📱 Responsive Design

The app is fully responsive and works on screens as narrow as 375px. The scoreboard collapses to a bottom strip on mobile devices.

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Backend | Express 4, Socket.IO 4.8 |
| Frontend | React 19, Vite 8 |
| Styling | Tailwind CSS 4 |
| Animations | Motion 12 (formerly Framer Motion) |
| Toasts | Sonner 2 |
| State | React Context API |

## 📄 License

MIT
