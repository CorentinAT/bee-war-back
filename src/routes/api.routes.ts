import { Router, type Router as RouterType } from "express";
import { getHello } from "../controllers/api.controller";

const router: RouterType = Router();

// Endpoint classique : GET /api/hello
router.get("/hello", getHello);

export default router;
