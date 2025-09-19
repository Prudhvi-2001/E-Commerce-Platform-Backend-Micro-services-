const axios = require('axios');
        const { updatePaymentService } = require("../utils/kafka-consumer"); // ⛔ Bad but works around circular

const PRODUCTS_SERVICE_URL =
  process.env.PRODUCTS_SERVICE_URL ||
  "http://localhost:5000/api/product/products-by-ids";

async function fetchProductsByIds(productIds, token) {
  const { data } = await axios.post(
    PRODUCTS_SERVICE_URL,
    { ids: productIds },
    { headers: { Authorization: token } }
  );
  return data;
}

const updateThePaymentService = async (payload) => {
  await updatePaymentService(payload);
};
module.exports = { fetchProductsByIds, updateThePaymentService };