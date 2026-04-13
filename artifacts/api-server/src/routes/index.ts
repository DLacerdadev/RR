import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth/auth.routes.js";
import tenantsAdminRouter from "./admin/tenants/tenants.routes.js";
import usersAdminRouter from "./admin/users/users.routes.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(tenantsAdminRouter);
router.use(usersAdminRouter);

export default router;
