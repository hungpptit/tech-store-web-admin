import { 
  collection, 
  query, 
  onSnapshot, 
  doc, 
  updateDoc, 
  increment,
  addDoc,
  serverTimestamp,
  orderBy
} from "firebase/firestore";
import { db } from "./firebase/config";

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
  // Lắng nghe danh sách tồn kho thời gian thực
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

  // Cập nhật nhanh số lượng tồn kho
  updateStockQuantity: async (productId: string, change: number, currentQuantity: number, note?: string) => {
    try {
      const productRef = doc(db, "products", productId);
      
      // 1. Cập nhật số lượng
      await updateDoc(productRef, {
        stockQuantity: increment(change),
        updatedAt: serverTimestamp()
      });

      // 2. Lưu lịch sử kho
      await addDoc(collection(db, "stock_history"), {
        productId,
        type: change > 0 ? 'import' : 'export',
        quantityChange: change,
        previousQuantity: currentQuantity,
        newQuantity: currentQuantity + change,
        note: note || (change > 0 ? 'Nhập kho nhanh' : 'Xuất kho nhanh'),
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error("Lỗi khi cập nhật kho:", error);
      throw error;
    }
  },

  // Cập nhật chi tiết thông tin kho
  updateProductStockDetails: async (productId: string, data: Partial<StockProduct>) => {
    try {
      const productRef = doc(db, "products", productId);
      await updateDoc(productRef, {
        ...data,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error("Lỗi khi cập nhật chi tiết kho:", error);
      throw error;
    }
  },

  // Lấy lịch sử kho của một sản phẩm
  getStockHistory: (productId: string, callback: (history: StockHistory[]) => void) => {
    const q = query(
      collection(db, "stock_history"), 
      // Chỗ này có thể cần where("productId", "==", productId) nhưng cần index
      orderBy("createdAt", "desc")
    );
    
    return onSnapshot(q, (snapshot) => {
      const history = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as StockHistory))
        .filter(h => h.productId === productId); // Filter client side nếu chưa có index
      callback(history);
    });
  }
};
