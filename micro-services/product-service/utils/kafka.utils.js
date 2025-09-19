const KafkaTopics = {
    INVENTORY_UPDATE: "inventory-update",
}
const KAFKA_CLIENT_ID = "product-service"
const KAFKA_BROKER = "localhost:9092"
const GROUP_ID = "product-service-group"
module.exports = { KafkaTopics, KAFKA_CLIENT_ID, KAFKA_BROKER,GROUP_ID }