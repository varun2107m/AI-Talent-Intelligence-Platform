import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import talentRoutes from "./src/routes/talent.routes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "20mb" }));

app.use("/api/talent", talentRoutes);

app.get("/", (req, res) => {
  res.send("AI Talent Intelligence Backend is running");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
