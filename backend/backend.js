require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const coreMiddleware = require("./middlewares/corsMiddleware");  

const studentRoutes = require("./routes/students");  
const logger = require("./middlewares/logger");  


const app = express();
console.log(process.env.JWT_SECRET); 
// ✅ Middlewares
app.use(coreMiddleware);   // CORS
app.use(express.json());   // JSON parser
app.use(logger);           // Logger

console.log("Static path:", path.join(__dirname, "uploads"));
// ✅ Serve uploads folder statically
app.use(
  "/uploads",
  express.static(path.join(__dirname, "routes", "uploads", "profile-pics"))
);

// ✅ Routes
app.use("/students", studentRoutes);

// ✅ MongoDB connection
// mongoose
//   .connect("mongodb://127.0.0.1:27017/studentDB")
//   .then(() => console.log("MongoDB connected"))
//   .catch((err) => console.error("MongoDB connection error:", err));

mongoose.connect(process.env.MONGO_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => {
    console.log("✅ MongoDB Atlas connected successfully");
})
.catch((err) => {
    console.error("❌ MongoDB connection error:", err);
});

// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
