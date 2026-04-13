import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth/auth.routes.js";
import tenantsAdminRouter from "./admin/tenants/tenants.routes.js";
import usersAdminRouter from "./admin/users/users.routes.js";
import categoriesRouter from "./empresa/categories/categories.routes.js";
import productsRouter from "./empresa/products/products.routes.js";
import stockRouter from "./empresa/stock/stock.routes.js";
import empresaOrdersRouter from "./empresa/orders/orders.routes.js";
import catalogRouter from "./loja/catalog/catalog.routes.js";
import clienteRouter from "./loja/cliente/cliente.routes.js";
import cartRouter from "./loja/cart/cart.routes.js";
import lojaOrdersRouter from "./loja/orders/orders.routes.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(tenantsAdminRouter);
router.use(usersAdminRouter);
router.use(categoriesRouter);
router.use(productsRouter);
router.use(stockRouter);
router.use(empresaOrdersRouter);
router.use(catalogRouter);
router.use(clienteRouter);
router.use(cartRouter);
router.use(lojaOrdersRouter);

export default router;
