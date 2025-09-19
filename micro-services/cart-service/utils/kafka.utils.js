const CLIENT_ID = 'cart-service';
const GROUP_ID = 'cart-service-group';
const KafkaTopics = {
   CART_UPDATE: 'cart-update',
   ORDER_UPDATE: 'order-update'
}
module.exports = {
    CLIENT_ID,
    KafkaTopics,
    GROUP_ID
}