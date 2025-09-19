const { Kafka } = require('kafkajs');
const { updateOrderStatus } = require('../services/order.service');
const kafka = new Kafka({
    clientId: 'order-service',
    brokers: ['localhost:9092']
});

const producer = kafka.producer();
const connectProducer = async () => {
    await producer.connect();
    console.log('✅ Kafka Producer connected for order service');
};

const consumer = kafka.consumer({ groupId: 'order-service-group' });
const updateInventory = async (productIds) => {
    await producer.send({
        topic: 'inventory-update',
        messages: [ { value: JSON.stringify(productIds) } ]
    });
};

const updateCart = async (userId, productIds) => {
    const data = {
        userId: userId,
        productIds: productIds
    }

    await producer.send({
        topic: 'cart-update',
        messages: [ { value: JSON.stringify(data) } ]
    });
};


const updatePaymentService = async (payload) =>{
    console.log(payload, "payload in order createdddddddd");
    await producer.send({
        topic: 'order-created',
        messages: [ { value: JSON.stringify(payload) } ]
    });
}



const connectConsumer = async () => {
    await consumer.connect();
    console.log('✅ Kafka Consumer connected to payment-status topic');

    await consumer.subscribe({ topic: 'payment-status', fromBeginning: true });
    await consumer.subscribe({topic: 'order-update', fromBeginning: true});

    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            const paymentEvent = JSON.parse(message.value.toString());
            const { orderId, status, userId, productIds } = paymentEvent;
            console.log(paymentEvent, "paymentEvent");
            console.log(userId, "useriddddddd");
            //check if topic is order-update
            if (topic === 'order-update') {
                console.log(paymentEvent, "paymentttttttt");
            }
            if (status === 'CAPTURED') {
                await updateOrderStatus(orderId, 'PAID');
                await updateInventory({
                    products: productIds
                });
                await updateCart(userId, productIds);
            } else if (status === 'FAILED') {
                await updateOrderStatus(orderId, 'PAYMENT_FAILED');
                console.log(`⚠️ Order ${orderId} status updated to PAYMENT_FAILED`);
            }
        }
    });
};

module.exports = { connectConsumer, connectProducer, updatePaymentService };
