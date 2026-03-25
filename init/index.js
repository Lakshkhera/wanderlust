const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

mongoose.set("strictQuery", true);

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

main()
  .then(() => {
    console.log("Connected to MongoDB");
    return initDB();
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
  await Listing.deleteMany({});

  const dataWithGeometry = initData.data.map((obj) => ({
    ...obj,
    geometry: {
      type: "Point",
      coordinates: [77.2090, 28.6139],
    },
  }));

  await Listing.insertMany(dataWithGeometry);

  console.log("✅ Data was initialized");
};