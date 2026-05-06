import { Request, Response } from 'express';
import { db } from '../config/firebase';

// GET /api/categories
export const getCategories = async (req: Request, res: Response) => {
  try {
    const snapshot = await db.collection('categories').orderBy('displayOrder', 'asc').get();
    const categories = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    res.json(categories);
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};
