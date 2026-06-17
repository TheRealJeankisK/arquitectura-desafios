const express = require("express");
const { connectToRabbitMQ, publishMessage, consumeMessage } = require("./queue");

const app = express();
const PORT = process.env.PORT || 3000;
const QUEUE_NAME = "message_queue";

/**
 * GET /messageQueue
 * Query parameter: msj (required)
 * Flow: publish msj to RabbitMQ → consume it back → respond with greeting.
 */
app.get("/messageQueue", async (req, res) => {
  const { msj } = req.query;

  if (!msj) {
    return res.status(400).json({
      error: "Missing required query parameter: msj",
    });
  }

  try {
    // Publish the message to the RabbitMQ queue
    await publishMessage(QUEUE_NAME, msj);

    // Consume the message back from the queue
    const consumedMessage = await consumeMessage(QUEUE_NAME);

    // Respond with the greeting using the consumed message
    return res.json({
      message: `Hola ${consumedMessage} desde gestor de colas`,
    });
  } catch (error) {
    console.error("[Server] Error processing message:", error.message);
    return res.status(500).json({
      error: "Failed to process message through the queue.",
    });
  }
});

/**
 * Start the server after establishing the RabbitMQ connection.
 */
async function startServer() {
  try {
    console.log("[Server] Waiting for RabbitMQ connection...");
    await connectToRabbitMQ();

    app.listen(PORT, () => {
      console.log(`[Server] API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("[Server] Failed to start:", error.message);
    process.exit(1);
  }
}

startServer();
