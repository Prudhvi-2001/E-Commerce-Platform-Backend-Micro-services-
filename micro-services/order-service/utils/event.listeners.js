const eventEmitter = require("../../event-emitters/eventEmitter");
const events = require("../../event-emitters/event-emitter.constants");
const { updatePaymentService } = require("../utils/kafka-consumer");

eventEmitter.on(events.ORDER_CREATED, async (data) => {
    try {
        console.log("Order created event received:", data);
        await updatePaymentService(data);
    } catch (error) {
        console.error("Error processing order created event:", error);
    }
});