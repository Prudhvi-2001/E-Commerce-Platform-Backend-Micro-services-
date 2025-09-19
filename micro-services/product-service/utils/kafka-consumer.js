const { Kafka } = require("kafkajs");
const { reduceStockForProducts } = require("../services/product.service");
const {
  KafkaTopics,
  KAFKA_CLIENT_ID,
  KAFKA_BROKER,
  GROUP_ID
} = require("./kafka.utils");
const kafka = new Kafka({
  clientId: KAFKA_CLIENT_ID,
  brokers: [KAFKA_BROKER],
});

const consumer = kafka.consumer({ groupId: GROUP_ID  });

const connectConsumer = async () => {
  await consumer.connect();
  console.log("✅ Kafka Consumer connected for product service");

  await consumer.subscribe({
    topic: KafkaTopics.INVENTORY_UPDATE,
    fromBeginning: true,
  });

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      const inventoryUpdate = JSON.parse(message.value.toString());
      console.log("received inventory update:", inventoryUpdate);
      await reduceStockForProducts(inventoryUpdate.products);
    },
  });
};

module.exports = { connectConsumer };
