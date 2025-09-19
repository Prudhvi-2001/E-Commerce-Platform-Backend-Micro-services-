const { Kafka } = require("kafkajs");
const { KafkaTopics, KAFKA_CLIENT_ID } = require("./kafka.topic");
require("dotenv").config();
const kafka = new Kafka({
    clientId: KAFKA_CLIENT_ID,
    brokers: [process.env.KAFKA_BROKER],
});

const producer = kafka.producer();

const connectProducer = async () => {
    await producer.connect();
    console.log("✅ Kafka Producer connected for user service");
};

const sendPaswordResetEmail = async (payload) => {
    await producer.send({
        topic: KafkaTopics.PASSWORD_RESET,
        messages: [{ value: JSON.stringify(payload) }],
    });
    console.log(`📢 Password reset email sent to ${payload}`);
};

const sendResetSuccessMessage = async (payload) => {
    await producer.send({
        topic: KafkaTopics.PASSWORD_RESET_SUCCESS,
        messages: [{ value: JSON.stringify(payload) }],
    });
    console.log(`📢 Password reset success message sent to ${payload}`);
};

module.exports = {
    connectProducer,
    sendPaswordResetEmail,
    sendResetSuccessMessage
};

