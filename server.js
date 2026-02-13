import dotenv from 'dotenv';
import express from "express"; //req,res handler
import morgan from "morgan";
import cors from "cors";
import mongoose from "mongoose";
// import { DATABASE } from "./config.js";
import authRoutes from "./routes/auth.js";
import projectRoutes from "./routes/project.js";

// import path from 'path';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

//db
mongoose
  // .connect(DATABASE)
  .connect(process.env.DATABASE)

  .then(() => console.log("db_connected"))
  .catch((err) => console.log(err));

//middlewares
app.use(express.json({limit:'10mb'}));
app.use(morgan("dev"));
app.use(cors());

// app.use(express.static(path.join(__dirname, 'frontend', 'dist')));

//routes middleware
app.use("/api", authRoutes);
app.use("/api", projectRoutes);


app.listen(port, () => {
  console.log(`port listening: ${port}`);
});
