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
