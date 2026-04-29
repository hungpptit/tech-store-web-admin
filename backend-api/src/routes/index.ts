import { Router } from 'express';
import { getOrders } from '../controllers/order.controller';
import { getDashboardStats } from '../controllers/dashboard.controller';
import { getProducts, updateProductStock, getStockHistory } from '../controllers/product.controller';

const router = Router();


router.get('/orders', getOrders);
router.get('/dashboard', getDashboardStats);
router.get('/products', getProducts);
router.put('/products/:id/stock', updateProductStock);
router.get('/products/:id/stock-history', getStockHistory);

export default router;
