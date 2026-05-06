import { Router } from 'express';
import { getOrders, updateOrderStatus } from '../controllers/order.controller';
import { getDashboardStats } from '../controllers/dashboard.controller';
import { getProducts, updateProductStock, getStockHistory, updateProduct, createProduct } from '../controllers/product.controller';
import { getCategories } from '../controllers/category.controller';

const router = Router();


router.get('/orders', getOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.get('/dashboard', getDashboardStats);
router.get('/products', getProducts);
router.post('/products', createProduct);
router.put('/products/:id/stock', updateProductStock);
router.put('/products/:id', updateProduct);
router.get('/products/:id/stock-history', getStockHistory);
router.get('/categories', getCategories);

export default router;
