const { Kafka } = require('kafkajs');
require('dotenv').config();

const kafka = new Kafka({
    clientId: 'notification-service',
    brokers: [process.env.KAFKA_BROKER]
});

const createConsumer = async (topic, handler, groupId = 'notification-group') => {
    const consumer = kafka.consumer({ groupId });

    await consumer.connect();
    console.log(`✅ Consumer connected to topic: ${topic}`);

    await consumer.subscribe({ topic: topic, fromBeginning: true });

    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            try {
                const payload = JSON.parse(message.value.toString());
                console.log(`📩 [${topic}] Received message:`, payload);
                await handler(payload);
            } catch (err) {
                console.error(`❌ Error processing message on topic ${topic}:`, err);
            }
        }
    });
};

module.exports = createConsumer;

