"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCategories = void 0;
const firebase_1 = require("../config/firebase");
// GET /api/categories
const getCategories = async (req, res) => {
    try {
        const snapshot = await firebase_1.db.collection('categories').orderBy('displayOrder', 'asc').get();
        const categories = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        res.json(categories);
    }
    catch (err) {
        console.error('Error fetching categories:', err);
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
};
exports.getCategories = getCategories;
