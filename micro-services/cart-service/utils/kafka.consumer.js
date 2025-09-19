const { Kafka } = require('kafkajs');
const { removeFromTheCart } = require('../services/cart.service');
require('dotenv').config({ path: '../.env' });
const KAFKA_BROKER_ID = process.env.KAFKA_BROKER_ID;
const { KafkaTopics, CLIENT_ID, GROUP_ID} = require('../utils/kafka.utils');
const kafka = new Kafka({
    clientId: CLIENT_ID,
    brokers: [ KAFKA_BROKER_ID ]
});

const consumer = kafka.consumer({ groupId: GROUP_ID });

const producer = kafka.producer();
const connectProducer = async () => {
    await producer.connect();
};
const sendEventToOrderService = async( payload ) => {
    console.log(payload, "payload");
    await producer.send({
        topic: KafkaTopics.ORDER_UPDATE,
        messages: [ { value: JSON.stringify(payload) } ]
    })
}
const connectConsumer = async () => {
    await consumer.connect();
    await consumer.subscribe({ topic: KafkaTopics.CART_UPDATE, fromBeginning: true });
    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            const cartUpdate = JSON.parse(message.value.toString());
            const { userId, productIds } = cartUpdate;
            console.log(cartUpdate, "cartUpdate");
            console.log(`📥 Received cart update for user ${userId}:`, productIds);
            try {
               await Promise.all(
                 productIds.map((p) => removeFromTheCart(userId, p.productId))
               );
            } catch (error) {
                console.error(`❌ Failed to update cart for user ${userId}:`, error);
            }

        }
    });
};

module.exports = { sendEventToOrderService , connectConsumer, connectProducer};
