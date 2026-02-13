import express from "express";
import * as auth from "../controllers/auth.js";
import { requiredSignin } from "../middlewares/auth.js";

const router = express.Router();

router.get("/", requiredSignin, auth.welcome);
router.post("/pre-register", auth.preRegister);
router.post("/register", auth.register);
router.post("/login", auth.login);
router.post("/forgot-password", auth.forgotPassword);
router.post("/access-account", auth.accessAccount);
router.get("/refresh-token", auth.refreshToken);
router.get("/current-user",requiredSignin, auth.currentUser);
router.get("/profile/:username", auth.publicProfile); //might not need later OR need requiredSignin for my case
router.put("/update-password", requiredSignin, auth.updatePassword);
router.put("/update-profile", requiredSignin, auth.updateProfile)


export default router;
