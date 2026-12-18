require("dotenv").config();

const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const User = require("../models/User");

const exportPath = path.resolve(__dirname, "../../../csdl/laptopstore.users.json");

async function syncUsers() {
  if (!process.env.MONGO_URI) {
    throw new Error("Thiếu MONGO_URI trong backend/.env");
  }

  const documents = JSON.parse(fs.readFileSync(exportPath, "utf8"));
  if (!Array.isArray(documents)) {
    throw new Error("File export users phải là một mảng JSON");
  }

  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  console.log(`MongoDB database đích: ${mongoose.connection.name}`);

  let upserted = 0;
  for (const document of documents) {
    if (!document.email) {
      throw new Error("Tìm thấy user không có email; dừng đồng bộ");
    }

    const { _id, __v, ...fields } = document;
    const setOnInsert = {};
    if (_id?.$oid) setOnInsert._id = new mongoose.Types.ObjectId(_id.$oid);
    const update = { $set: fields };
    if (Object.keys(setOnInsert).length) update.$setOnInsert = setOnInsert;
    const result = await User.updateOne(
      { email: fields.email },
      update,
      { upsert: true, runValidators: true }
    );
    if (result.upsertedCount) upserted += 1;
  }

  console.log(
    `Đã đồng bộ ${documents.length} user từ file export; tạo mới ${upserted}. User khác được giữ nguyên.`
  );
}

syncUsers()
  .catch((error) => {
    console.error("Đồng bộ users thất bại:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
