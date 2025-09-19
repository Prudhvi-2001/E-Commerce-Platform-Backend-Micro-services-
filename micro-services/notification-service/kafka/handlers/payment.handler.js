const sendSMSNotification = require("../../services/smsService");

async function paymentHandler(payload) {
  const userPhone = payload.phone || "+918850119017";

  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 3); // Estimated delivery in 3 days
  const formattedDate = deliveryDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const itemsSummary = payload.orderedProducts
    .map(
      (p) =>
        `${p.name} (x${
          payload.productIds.find((item) => item.productId === p._id).quantity
        })`
    )
    .join(", ");
  await sendSMSNotification(
    userPhone,
    `✅ Order Confirmed!
Order: ${itemsSummary}
Total: ₹${payload.amount}.
Delivery by: ${formattedDate}.
Track: http://yourapp.com/track/${payload.orderId}`
  );
}

module.exports = paymentHandler;
