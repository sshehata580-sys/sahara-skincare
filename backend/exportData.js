// Run once: copies the categories and products from MongoDB into JSON files
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const Category = require("./models/Category");
const Product = require("./models/Product");

const exportData = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const categories = await Category.find().select("name description -_id").lean();
  const products = await Product.find().populate("category", "name").lean();

  // Save the category's NAME, not its id: the seed makes new ids
  const cleanProducts = products.map((p) => ({
    name: p.name,
    description: p.description,
    price: p.price,
    stock: p.stock,
    category: p.category?.name,
    image: p.image
  }));

  const folder = path.join(__dirname, "seed-data");
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, "categories.json"), JSON.stringify(categories, null, 2));
  fs.writeFileSync(path.join(folder, "products.json"), JSON.stringify(cleanProducts, null, 2));

  console.log(`Saved ${categories.length} categories and ${products.length} products`);
  await mongoose.disconnect();
};

exportData().catch((error) => {
  console.error(error);
  process.exit(1);
});