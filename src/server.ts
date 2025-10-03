// server.ts
import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./config/db"; 
import authRoutes from "./routes/auth.routes"; 

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes); 

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});

app.get("/", (req: Request, res: Response) => {
  res.send("API OK");
});


