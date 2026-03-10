import express, { Application } from "express";
import cors from "cors";
import apiRoutes from "./routes/api.routes";

const app: Application = express();

// Middlewares globaux
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Montage des routes
app.use("/api", apiRoutes);

export default app;
