require("dotenv").config();

const app = require("./app");
const config = require("./config");
const connectDB = require("./config/database");
const Review = require("./models/Review");

const startServer = async () => {
  if (!process.env.MONGO_URI) {
    console.error("Thiếu MONGO_URI trong .env");
    process.exit(1);
  }

  await connectDB(process.env.MONGO_URI);

  // Gỡ unique index cũ theo laptop + user để hỗ trợ đánh giá ở lần mua sau.
  await Review.syncIndexes();

  app.listen(config.PORT, () => {
    console.log(`Server is running on http://localhost:${config.PORT}`);
  });
};

startServer();
