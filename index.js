import cluster from "cluster";
import os from "os";
import http from "http";
import { Server } from "socket.io";
import config from "./config/validate.env.js";
import createApp from "./app.js";

const numCPUs = os.cpus().length;
const PORT = config.port || 3000;

// Master process
if (cluster.isPrimary) {
  console.log(`👑 Master ${process.pid} is running`);

  // Fork workers
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  // Restart if worker dies
  cluster.on("exit", (worker) => {
    console.log(`❌ Worker ${worker.process.pid} died. Restarting...`);
    cluster.fork();
  });
} else {
  // Worker process
  const server = http.createServer();
  const io = new Server(server);

  const app = createApp(io);
  server.on("request", app);

  io.on("connection", (socket) => {
    console.log(`🔌 Worker ${process.pid}: client connected`);
    socket.emit("welcome", `Hello from worker ${process.pid}`);
  });

  server.listen(PORT, () => {
    console.log(`🚀 Worker ${process.pid} listening on http://localhost:${PORT}`);
  });

  // Graceful Shutdown
  const shutdown = async (signal) => {
    console.log(`\n🛑 Worker ${process.pid} received ${signal}, shutting down...`);

    try {
      server.close(() => {
        console.log(`✅ Worker ${process.pid} HTTP server closed.`);
      });

      io.close(() => {
        console.log(`✅ Worker ${process.pid} Socket.io closed.`);
      });

      setTimeout(() => {
        console.log(`💀 Worker ${process.pid} exiting...`);
        process.exit(0);
      }, 1000);
    } catch (err) {
      console.error(`❌ Error in worker ${process.pid} during shutdown:`, err);
      process.exit(1);
    }
  };

  ["SIGINT", "SIGTERM", "SIGQUIT"].forEach((sig) =>
    process.on(sig, () => shutdown(sig))
  );

  process.on("uncaughtException", (err) => {
    console.error(`❌ Worker ${process.pid} uncaughtException:`, err);
    shutdown("uncaughtException");
  });

  process.on("unhandledRejection", (err) => {
    console.error(`❌ Worker ${process.pid} unhandledRejection:`, err);
    shutdown("unhandledRejection");
  });
}
