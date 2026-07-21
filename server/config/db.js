const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const connUri = process.env.MONGODB_URI;

    console.log("Attempting connection to database...");
    console.log(JSON.stringify(connUri));

    const conn = await mongoose.connect(connUri, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("Full MongoDB Error:");
    console.error(error);
    process.exit(1);
  }
};

module.exports = connectDB;