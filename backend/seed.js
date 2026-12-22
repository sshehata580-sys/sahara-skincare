// Empties the database and fills it with sample data: npm run seed
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Category = require("./models/Category");
const Product = require("./models/Product");
const Order = require("./models/Order");
const Review = require("./models/Review");

const categories = require("./seed-data/categories.json");
const products = require("./seed-data/products.json");

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  // 1. Empty every collection
  await Promise.all([
    User.deleteMany(),
    Category.deleteMany(),
    Product.deleteMany(),
    Order.deleteMany(),
    Review.deleteMany()
  ]);

  // 2. Two test accounts. The model doesn't hash, so we hash here
  const password = await bcrypt.hash("123456", 10);
  await User.create([
    { name: "Admin", email: "admin@sahara.test", password, role: "admin" },
    { name: "Mona", email: "mona@sahara.test", password }
  ]);

  // 3. The categories, then a list of name -> new id
  const savedCategories = await Category.insertMany(categories);
  const categoryId = {};
  savedCategories.forEach((c) => {
    categoryId[c.name] = c._id;
  });

  // 4. The products, each linked to its category's new id
  await Product.insertMany(
    products.map((p) => ({ ...p, category: categoryId[p.category] }))
  );

  console.log(`Added 2 users, ${savedCategories.length} categories and ${products.length} products`);
  await mongoose.disconnect();
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});