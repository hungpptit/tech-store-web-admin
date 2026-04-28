import { Router } from 'express';
import { getOrders } from '../controllers/order.controller';
import { getDashboardStats } from '../controllers/dashboard.controller';
import { getProducts } from '../controllers/product.controller';

const router = Router();


router.get('/orders', getOrders);
router.get('/dashboard', getDashboardStats);
router.get('/products', getProducts);

export default router;
