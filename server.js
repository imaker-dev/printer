require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const PrintJob = require("./models/PrintJob");

const app = express();
app.use(cors());
app.use(express.json());

// Simple API key protection
app.use((req, res, next) => {
  if (req.headers["x-api-key"] !== process.env.API_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
});

// DB connect
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Mongo connected"))
  .catch(console.error);

// FRONTEND → create print job
app.post("/api/print", async (req, res) => {
  const job = await PrintJob.create({
    shopId: req.body.shopId,
    message: req.body.message
  });

  res.json(job);
});

// LOCAL AGENT → fetch pending job
app.get("/api/jobs/:shopId", async (req, res) => {
  const job = await PrintJob.findOne({
    shopId: req.params.shopId,
    status: "pending"
  }).sort({ createdAt: 1 });

  res.json(job);
});

// LOCAL AGENT → mark printed
app.post("/api/jobs/:id/done", async (req, res) => {
  await PrintJob.findByIdAndUpdate(req.params.id, {
    status: "done"
  });

  res.json({ success: true });
});

app.listen(4000, () => console.log("Cloud backend running on 4000"));
