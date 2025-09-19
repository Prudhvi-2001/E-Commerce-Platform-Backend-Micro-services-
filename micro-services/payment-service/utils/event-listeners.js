const eventEmitter = require("../../event-emitters/eventEmitter");
const EventEmitterConstants = require("../../event-emitters/event-emitter.constants");
const { sendPaymentStatusEvent } = require("../utils/kafka");
const { authorizePayment } = require("../service/payment.service");

const eventHandlers = {
  [EventEmitterConstants.AUTHORIZATION_REQUESTED]: authorizePayment,
  [EventEmitterConstants.PAYMENT_STATUS_UPDATED]: sendPaymentStatusEvent,
};

for (const [event, handler] of Object.entries(eventHandlers)) {
  eventEmitter.on(event, async (payload) => {
    try {
      const result = await handler(payload);
      console.log(`✅ ${event} handled successfully:`, result);
    } catch (error) {
      console.error(`❌ Error handling ${event}:`, error);
    }
  });
}
