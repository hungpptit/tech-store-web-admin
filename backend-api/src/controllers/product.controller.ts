import { Request, Response } from 'express';
import { db } from '../config/firebase';

// GET /api/products
export const getProducts = async (req: Request, res: Response) => {
  try {
    const snapshot = await db.collection('products').get();
    const products = await Promise.all(snapshot.docs.map(async (doc) => {
      const data = doc.data();
      // Lấy categoryName từ categories
      let categoryName = '';
      if (data.categoryId) {
        const catSnap = await db.collection('categories').doc(data.categoryId).get();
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
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

// PUT /api/products/:id/stock
export const updateProductStock = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { stockQuantity, change, note, ...details } = req.body;

  try {
    const productRef = db.collection('products').doc(id);
    const productDoc = await productRef.get();

    if (!productDoc.exists) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const currentData = productDoc.data();
    const updates: any = { ...details };

    // Nếu có sự thay đổi về số lượng
    if (change !== undefined || stockQuantity !== undefined) {
      const newQuantity = stockQuantity !== undefined ? stockQuantity : (currentData?.stockQuantity || 0) + change;
      const quantityChange = change !== undefined ? change : newQuantity - (currentData?.stockQuantity || 0);
      
      updates.stockQuantity = newQuantity;
      updates.updatedAt = new Date();

      // Lưu lịch sử kho
      await db.collection('stock_history').add({
        productId: id,
        type: quantityChange >= 0 ? 'import' : 'export',
        quantityChange: quantityChange,
        previousQuantity: currentData?.stockQuantity || 0,
        newQuantity: newQuantity,
        note: note || (quantityChange >= 0 ? 'Cập nhật kho qua API' : 'Xuất kho qua API'),
        createdAt: new Date()
      });
    } else {
      updates.updatedAt = new Date();
    }

    await productRef.update(updates);
    res.json({ message: 'Stock updated successfully', id });
  } catch (err) {
    console.error('Error updating stock:', err);
    res.status(500).json({ error: 'Failed to update stock' });
  }
};

// GET /api/products/:id/stock-history
export const getStockHistory = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const snapshot = await db.collection('stock_history')
      .where('productId', '==', id)
      .orderBy('createdAt', 'desc')
      .get();
    
    const history = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    res.json(history);
  } catch (err) {
    console.error('Error fetching stock history:', err);
    res.status(500).json({ error: 'Failed to fetch stock history' });
  }
};
