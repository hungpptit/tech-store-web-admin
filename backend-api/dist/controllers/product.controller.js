"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProduct = exports.getStockHistory = exports.updateProductStock = exports.createProduct = exports.getProducts = void 0;
const firebase_1 = require("../config/firebase");
// GET /api/products
const getProducts = async (req, res) => {
    try {
        const snapshot = await firebase_1.db.collection('products').get();
        const products = await Promise.all(snapshot.docs.map(async (doc) => {
            const data = doc.data();
            // Lấy categoryName từ categories
            let categoryName = '';
            if (data.categoryId) {
                const catSnap = await firebase_1.db.collection('categories').doc(data.categoryId).get();
                categoryName = catSnap.exists ? catSnap.data()?.categoryName : '';
            }
            return {
                id: doc.id,
                productId: data.productId,
                productName: data.productName,
                brand: data.brand,
                description: data.description,
                basePrice: data.basePrice,
                discountPercentage: data.discountPercentage,
                finalPrice: data.finalPrice,
                colors: data.colors,
                imageUrl: data.imageUrl,
                rating: data.rating,
                reviewCount: data.reviewCount,
                stockQuantity: data.stockQuantity,
                isNew: data.isNew,
                isBestSeller: data.isBestSeller,
                categoryId: data.categoryId,
                categoryName,
            };
        }));
        res.json(products);
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to fetch products' });
    }
};
exports.getProducts = getProducts;
// POST /api/products
const createProduct = async (req, res) => {
    try {
        const data = req.body;
        // 1. Xác định ID tài liệu (Document ID)
        // Nếu người dùng cung cấp productId, dùng nó làm Document ID
        // Nếu không, tạo một ID tự động từ Firebase
        const productRef = data.productId
            ? firebase_1.db.collection('products').doc(data.productId)
            : firebase_1.db.collection('products').doc();
        const finalId = productRef.id;
        // Kiểm tra xem ID đã tồn tại chưa (nếu người dùng tự nhập)
        if (data.productId) {
            const existing = await productRef.get();
            if (existing.exists) {
                return res.status(400).json({ error: 'Product ID (Document ID) đã tồn tại' });
            }
        }
        // 2. Đồng bộ productId trong field với Document ID
        const productData = {
            ...data,
            productId: finalId,
            rating: data.rating || 0,
            reviewCount: data.reviewCount || 0,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        // 3. Lưu vào Firestore bằng set() để chỉ định ID
        await productRef.set(productData);
        res.status(201).json({ message: 'Product created successfully', id: finalId });
    }
    catch (err) {
        console.error('Error creating product:', err);
        res.status(500).json({ error: 'Failed to create product' });
    }
};
exports.createProduct = createProduct;
// PUT /api/products/:id/stock
const updateProductStock = async (req, res) => {
    const { id } = req.params;
    const { stockQuantity, change, note, ...details } = req.body;
    try {
        const productRef = firebase_1.db.collection('products').doc(id);
        const productDoc = await productRef.get();
        if (!productDoc.exists) {
            return res.status(404).json({ error: 'Product not found' });
        }
        const currentData = productDoc.data();
        const updates = { ...details };
        // Nếu có sự thay đổi về số lượng
        if (change !== undefined || stockQuantity !== undefined) {
            const newQuantity = stockQuantity !== undefined ? stockQuantity : (currentData?.stockQuantity || 0) + change;
            const quantityChange = change !== undefined ? change : newQuantity - (currentData?.stockQuantity || 0);
            updates.stockQuantity = newQuantity;
            updates.updatedAt = new Date();
            // Lưu lịch sử kho
            await firebase_1.db.collection('stock_history').add({
                productId: id,
                type: quantityChange >= 0 ? 'import' : 'export',
                quantityChange: quantityChange,
                previousQuantity: currentData?.stockQuantity || 0,
                newQuantity: newQuantity,
                note: note || (quantityChange >= 0 ? 'Cập nhật kho qua API' : 'Xuất kho qua API'),
                createdAt: new Date()
            });
        }
        else {
            updates.updatedAt = new Date();
        }
        await productRef.update(updates);
        res.json({ message: 'Stock updated successfully', id });
    }
    catch (err) {
        console.error('Error updating stock:', err);
        res.status(500).json({ error: 'Failed to update stock' });
    }
};
exports.updateProductStock = updateProductStock;
// GET /api/products/:id/stock-history
const getStockHistory = async (req, res) => {
    const { id } = req.params;
    try {
        const snapshot = await firebase_1.db.collection('stock_history')
            .where('productId', '==', id)
            .orderBy('createdAt', 'desc')
            .get();
        const history = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        res.json(history);
    }
    catch (err) {
        console.error('Error fetching stock history:', err);
        res.status(500).json({ error: 'Failed to fetch stock history' });
    }
};
exports.getStockHistory = getStockHistory;
// PUT /api/products/:id
const updateProduct = async (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    try {
        const productRef = firebase_1.db.collection('products').doc(id);
        const productDoc = await productRef.get();
        if (!productDoc.exists) {
            return res.status(404).json({ error: 'Product not found' });
        }
        // Đảm bảo không ghi đè id vào document data nếu không cần thiết
        const { key, id: _, categoryName, ...dataToUpdate } = updates;
        await productRef.update({
            ...dataToUpdate,
            updatedAt: new Date()
        });
        res.json({ message: 'Product updated successfully', id });
    }
    catch (err) {
        console.error('Error updating product:', err);
        res.status(500).json({ error: 'Failed to update product' });
    }
};
exports.updateProduct = updateProduct;
