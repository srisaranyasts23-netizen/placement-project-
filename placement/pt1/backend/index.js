const express = require("express");
const connectDB = require("./db");
const cors = require("cors");
require("dotenv").config();


const app = express();
const PORT = 5000;

// Middleware
app.use(express.json());


app.use(cors({
  origin: "*", // frontend URL
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));



// Connect DB
connectDB();

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/expenses", require("./routes/expenses"));
app.use("/api", require("./routes/User"));

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
