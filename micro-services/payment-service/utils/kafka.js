const { Kafka } = require("kafkajs");
const eventEmitter = require("../../event-emitters/eventEmitter");
const EventEmitterConstants = require("../../event-emitters/event-emitter.constants");
const kafka = new Kafka({
  clientId: "payment-service",
  brokers: ["localhost:9092"],
});

const producer = kafka.producer();
const consumer = kafka.consumer({ groupId: "payment-service-group" });

const connectProducer = async () => {
  await producer.connect();
  console.log("✅ Kafka Producer connected");
};

const sendPaymentStatusEvent = async (paymentEvent) => {
  await producer.send({
    topic: "payment-status",
    messages: [{ value: JSON.stringify(paymentEvent) }],
  });
  console.log("📢 Payment event sent to Kafka:", paymentEvent);
};

const connectConsumer = async () => {
  await consumer.connect();
  console.log("✅ Kafka Consumer connected");

  await consumer.subscribe({ topic: "order-created", fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      const orderCreated = JSON.parse(message.value.toString());
      console.log("📥 Order created event received from Kafka:", orderCreated);
      // Emit the event to the event emitter
      eventEmitter.emit(
        EventEmitterConstants.AUTHORIZATION_REQUESTED,
        orderCreated
      );
    },
  });
};

module.exports = {
  connectProducer,
  sendPaymentStatusEvent,
  connectConsumer,
};
