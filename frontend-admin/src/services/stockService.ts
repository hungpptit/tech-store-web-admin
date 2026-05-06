import axios from "axios";
import { 
  collection, 
  query, 
  onSnapshot, 
  orderBy
} from "firebase/firestore";
import { db } from "./firebase/config";

const API_BASE_URL = 'http://localhost:5000/api';

export interface StockProduct {
  id: string;
  productId: string;
  productName: string;
  brand: string;
  sku?: string;
  basePrice: number;
  importPrice?: number;
  finalPrice: number;
  stockQuantity: number;
  minStock?: number;
  imageUrl: string;
  categoryId: string;
  categoryName?: string;
  updatedAt?: any;
}

export interface StockHistory {
  id?: string;
  productId: string;
  type: 'import' | 'export' | 'adjustment';
  quantityChange: number;
  previousQuantity: number;
  newQuantity: number;
  note?: string;
  createdAt: any;
}

export const stockService = {
  // Lắng nghe danh sách tồn kho thời gian thực (Giữ nguyên Firestore để có tính năng Real-time)
  getProductsStock: (callback: (products: StockProduct[]) => void) => {
    const q = query(collection(db, "products"), orderBy("productName", "asc"));
    return onSnapshot(q, (snapshot) => {
      const products = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as StockProduct[];
      callback(products);
    });
  },

  // Cập nhật nhanh số lượng tồn kho (Chuyển sang Backend)
  updateStockQuantity: async (productId: string, change: number, currentQuantity: number, note?: string) => {
    try {
      await axios.put(`${API_BASE_URL}/products/${productId}/stock`, {
        change,
        note
      });
    } catch (error) {
      console.error("Lỗi khi cập nhật kho qua Backend:", error);
      throw error;
    }
  },

  // Cập nhật chi tiết thông tin kho (Chuyển sang Backend)
  updateProductStockDetails: async (productId: string, data: Partial<StockProduct>) => {
    try {
      await axios.put(`${API_BASE_URL}/products/${productId}/stock`, data);
    } catch (error) {
      console.error("Lỗi khi cập nhật chi tiết kho qua Backend:", error);
      throw error;
    }
  },

  // Lấy lịch sử kho (Lấy qua Firestore để giữ tính năng Real-time)
  getStockHistory: (productId: string, callback: (history: StockHistory[]) => void) => {
    const q = query(
      collection(db, "stock_history"), 
      orderBy("createdAt", "desc")
    );
    
    return onSnapshot(q, (snapshot) => {
      const history = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as StockHistory))
        .filter(h => h.productId === productId);
      callback(history);
    });
  },

  // Lấy danh sách category qua Backend
  getCategories: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/categories`);
      return response.data;
    } catch (error) {
      console.error("Lỗi khi lấy danh sách category:", error);
      throw error;
    }
  },

  // Thêm sản phẩm mới qua Backend
  createProduct: async (productData: any) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/products`, productData);
      return response.data;
    } catch (error) {
      console.error("Lỗi khi thêm sản phẩm mới:", error);
      throw error;
    }
  }
};
