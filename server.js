const { createServer } = require("http");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

// Mock Database 
let pollState = {
  question: "What is your primary 2026 Tech Stack?",
  options: [
    { id: 1, text: "Next.js + AI SDK", votes: 42 },
    { id: 2, text: "React Native + Expo", votes: 28 },
    { id: 3, text: "Rust + WebAssembly", votes: 15 }
  ]
};

app.prepare().then(() => {
  const httpServer = createServer(handle);
  const io = new Server(httpServer, {
    cors: { origin: "*" } // Ensures connectivity across different dev environments
  });

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    // 1. Initial Sync
    socket.emit("sync_poll", pollState);

    // 2. Handle Voting
    socket.on("cast_vote", (optionId) => {
      const option = pollState.options.find(o => o.id === optionId);
      if (option) {
        option.votes += 1;
        io.emit("sync_poll", pollState);
      }
    });

    // 3. NEW: Handle Live Reactions (Floating Emojis)
    // We use a simple broadcast so the sender also sees their own emoji 
    // synced with the server timestamp.
    socket.on("send_reaction", (emojiLabel) => {
      io.emit("new_reaction", {
        id: Date.now() + Math.random(), // Unique key for React
        emoji: emojiLabel,
        // Random horizontal start position (5% to 95%) 
        // to prevent emojis from overlapping in a straight line
        x: Math.floor(Math.random() * 90) + 5 
      });
    });

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });

  const PORT = process.env.PORT || 3000;
  httpServer.listen(PORT, () => {
    console.log(`> LumaPoll Engine Running: http://localhost:${PORT}`);
  });
});