import express from "express";
import * as project from "../controllers/project.js";
import { requiredSignin } from "../middlewares/auth.js";

const router = express.Router();

router.post("/upload-image", requiredSignin, project.uploadImage);
router.post("/remove-image", requiredSignin, project.removeImage);
router.post("/project", requiredSignin, project.create);
router.get("/projects", project.projects);
router.get("/project/:slug", project.read);

router.get("/user-projects/:page", requiredSignin, project.userProjects);
router.put("/project/:_id", requiredSignin, project.update);
router.delete("/project/:_id", requiredSignin, project.removeProject);

router.post("/contact", project.contact);
router.get("/contact/:slug", project.contactItem);

export default router;
