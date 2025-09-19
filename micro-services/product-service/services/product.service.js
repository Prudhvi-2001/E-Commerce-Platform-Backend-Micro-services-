const Product = require("../models/product.model");
const redisClient = require("../../redis/redis");
const RedisKeyPrefixes = require("../../redis/redisKeyPrefix");

const createProduct = async (data) => {
  if (Array.isArray(data)) {
    return await Product.insertMany(data);
  } else {
    return await Product.create(data);
  }
};

const getAllProducts = async (query) => {
  const {
    page = 1,
    limit = 10,
    category,
    brand,
    minPrice,
    maxPrice,
    isFeatured,
    search,
    sortBy = "createdAt",
    order = "desc",
  } = query;

  const filter = {};

  if (category) filter["category.id"] = category;
  if (brand) filter["brand.id"] = brand;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (isFeatured !== undefined) {
    filter.isFeatured = isFeatured === "true";
  }
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const sortOrder = order === "asc" ? 1 : -1;
  const sort = { [sortBy]: sortOrder };
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Generate a unique cache key based on the query
  const cacheKey = `${RedisKeyPrefixes.ALL_PRODUCTS}:${JSON.stringify({
    page,
    limit,
    category,
    brand,
    minPrice,
    maxPrice,
    isFeatured,
    search,
    sortBy,
    order,
  })}`;

  const cachedData = await redisClient.get(cacheKey);
  if (cachedData) {
    console.log("Products from Redis.......");
    return JSON.parse(cachedData);
  }

  // Fetch from MongoDB if not in cache
  const [products, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(parseInt(limit)),
    Product.countDocuments(filter),
  ]);

  const result = {
    total,
    page: parseInt(page),
    limit: parseInt(limit),
    totalPages: Math.ceil(total / limit),
    products,
  };

  // Cache the result for 1 hour
  await redisClient.set(cacheKey, JSON.stringify(result), "EX", 60 * 60);

  console.log("Products from MongoDB");
  return result;
};

const getProductById = async (id) => {
  const cacheKey = `${RedisKeyPrefixes.PRODUCT}:${id}`;

  const cachedProduct = await redisClient.get(cacheKey);
  if (cachedProduct) {
    return JSON.parse(cachedProduct);
  }
  const product = await Product.findById(id);
  await redisClient.set(cacheKey, JSON.stringify(product), "EX", 60 * 60);
  return product;
};

const updateProduct = async (id, data) => {
  const cacheKey = `${RedisKeyPrefixes.PRODUCT}:${id}`;
  await redisClient.del(cacheKey);
  return await Product.findByIdAndUpdate(id, data, { new: true });
};

const deleteProduct = async (id) => {
  const cacheKey = `${RedisKeyPrefixes.PRODUCT}:${id}`;
  await redisClient.del(cacheKey);
  return await Product.findByIdAndDelete(id);
};
const reduceProductStock = async (productId, quantity) => {
  const product = await Product.findById(productId);
  if (!product) {
    throw new Error(`Product with ID ${productId} not found`);
  }

  let newStock = product.stock - quantity;
  if (newStock < 0) newStock = 0;

  product.stock = newStock;

  if (newStock === 0) {
    product.status = "UNAVAILABLE";
  }

  return await product.save();
};

const reduceStockForProducts = async (products) => {
  await Promise.all(
    products.map((item) => reduceProductStock(item.productId, item.quantity))
  );
};

const getProductsByIds = async (ids) => {
  return await Product.find({ _id: { $in: ids } });
};
module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getProductsByIds,
  reduceStockForProducts,
};
