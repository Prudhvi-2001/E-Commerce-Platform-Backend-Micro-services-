const axios = require("axios");

const PRODUCT_SERVICE_URL =
  process.env.PRODUCT_SERVICE_URL;

const ORDERS_SERVICE_URL =
  process.env.ORDERS_SERVICE_URL || "http://localhost:5000/api/orders";

async function fetchProductsByIds(productIds) {
  const { data } = await axios.post(PRODUCT_SERVICE_URL, {
    ids: productIds,
  });
  return data;
}

const createOrder = async(payload, token) =>{
  const { data } = await axios.post(`${ORDERS_SERVICE_URL}/create-order`, payload,
     { headers: { Authorization: `Bearer ${token}` } }
  );
  console.log(data, "dataaaaaaaaaa");
  return data;
}

module.exports = { fetchProductsByIds, createOrder };