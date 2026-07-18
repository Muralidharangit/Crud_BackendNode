const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const postRoutes = require("./routes/postRoutes");
const blogRoutes = require("./routes/blogRoutes");

dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/table", postRoutes);


// API Routes
app.use("/api/blogs", blogRoutes);

// Welcome Route
app.get("/", (req, res) => {
  res.json({ message: "🚀 Blog API is Running..." });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});