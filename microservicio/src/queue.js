const amqp = require("amqplib");

const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://localhost";
const MAX_RETRIES = 10;
const RETRY_DELAY_MS = 3000;

let connection = null;
let channel = null;

/**
 * Connect to RabbitMQ with retry logic.
 * Retries up to MAX_RETRIES times with a RETRY_DELAY_MS delay between attempts.
 * RabbitMQ usually takes several seconds to become ready in Docker.
 */
async function connectToRabbitMQ() {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(
        `[RabbitMQ] Connection attempt ${attempt}/${MAX_RETRIES}...`
      );
      connection = await amqp.connect(RABBITMQ_URL);
      channel = await connection.createChannel();
      console.log("[RabbitMQ] Connected successfully.");
      return channel;
    } catch (error) {
      console.error(
        `[RabbitMQ] Connection attempt ${attempt} failed: ${error.message}`
      );
      if (attempt === MAX_RETRIES) {
        throw new Error(
          `[RabbitMQ] Could not connect after ${MAX_RETRIES} attempts.`
        );
      }
      console.log(`[RabbitMQ] Retrying in ${RETRY_DELAY_MS / 1000} seconds...`);
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}

/**
 * Publish a message to the specified queue.
 * Ensures the queue exists (assertQueue) before sending.
 * @param {string} queueName - The name of the RabbitMQ queue.
 * @param {string} message - The message string to publish.
 */
async function publishMessage(queueName, message) {
  if (!channel) {
    throw new Error("[RabbitMQ] Channel is not initialized. Call connectToRabbitMQ() first.");
  }
  await channel.assertQueue(queueName, { durable: false });
  channel.sendToQueue(queueName, Buffer.from(message));
  console.log(`[RabbitMQ] Message published to "${queueName}": ${message}`);
}

/**
 * Consume a single message from the specified queue.
 * Returns a promise that resolves with the message content string.
 * @param {string} queueName - The name of the RabbitMQ queue to consume from.
 * @returns {Promise<string>} The consumed message content.
 */
async function consumeMessage(queueName) {
  if (!channel) {
    throw new Error("[RabbitMQ] Channel is not initialized. Call connectToRabbitMQ() first.");
  }
  await channel.assertQueue(queueName, { durable: false });

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("[RabbitMQ] Timeout waiting for message."));
    }, 5000);

    channel.consume(
      queueName,
      (msg) => {
        if (msg) {
          clearTimeout(timeout);
          const content = msg.content.toString();
          channel.ack(msg);
          console.log(`[RabbitMQ] Message consumed from "${queueName}": ${content}`);
          resolve(content);
        }
      },
      { noAck: false }
    );
  });
}

module.exports = {
  connectToRabbitMQ,
  publishMessage,
  consumeMessage,
};
