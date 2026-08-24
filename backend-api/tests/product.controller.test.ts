import { Request, Response } from 'express';
import {
  getProducts,
  createProduct,
  updateProductStock,
  getStockHistory,
  updateProduct,
} from '../src/controllers/product.controller';
import { db } from '../src/config/firebase';

jest.mock('../src/config/firebase', () => ({
  db: {
    collection: jest.fn(),
  },
}));

describe('Product Controller', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let responseObject: any;

  beforeEach(() => {
    mockRequest = {};
    responseObject = {};
    mockResponse = {
      json: jest.fn().mockImplementation((result) => {
        responseObject = result;
        return mockResponse;
      }),
      status: jest.fn().mockImplementation((code) => {
        mockResponse.statusCode = code;
        return mockResponse;
      }),
    };
    jest.clearAllMocks();
  });

  describe('getProducts', () => {
    it('should return products with categoryName joined successfully', async () => {
      const mockProductDocs = [
        {
          id: 'prod_1',
          data: () => ({
            productId: 'PROD-001',
            productName: 'iPhone 15 Pro',
            brand: 'Apple',
            basePrice: 999,
            discountPercentage: 10,
            finalPrice: 899,
            stockQuantity: 25,
            categoryId: 'cat_phones',
            isNew: true,
            isBestSeller: true,
          }),
        },
        {
          id: 'prod_2',
          data: () => ({
            productId: 'PROD-002',
            productName: 'Dell XPS 15',
            brand: 'Dell',
            basePrice: 1899,
            finalPrice: 1899,
            stockQuantity: 10,
            categoryId: '', // No category
          }),
        },
      ];

      (db.collection as jest.Mock).mockImplementation((colName: string) => {
        if (colName === 'products') {
          return {
            get: jest.fn().mockResolvedValue({ docs: mockProductDocs }),
          };
        }
        if (colName === 'categories') {
          return {
            doc: jest.fn().mockImplementation((catId: string) => ({
              get: jest.fn().mockResolvedValue({
                exists: catId === 'cat_phones',
                data: () => ({ categoryName: 'Smartphones' }),
              }),
            })),
          };
        }
        return {};
      });

      await getProducts(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.json).toHaveBeenCalled();
      expect(responseObject).toHaveLength(2);
      expect(responseObject[0].categoryName).toBe('Smartphones');
      expect(responseObject[0].productName).toBe('iPhone 15 Pro');
      expect(responseObject[1].categoryName).toBe('');
    });

    it('should return 500 when product fetching fails', async () => {
      (db.collection as jest.Mock).mockReturnValue({
        get: jest.fn().mockRejectedValue(new Error('Connection error')),
      });

      await getProducts(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Failed to fetch products' });
    });
  });

  describe('createProduct', () => {
    it('should create product with custom productId when provided and unique', async () => {
      mockRequest = {
        body: {
          productId: 'CUSTOM-SKU-100',
          productName: 'Keychron K2 Pro Keyboard',
          basePrice: 120,
          brand: 'Keychron',
        },
      };

      const mockSet = jest.fn().mockResolvedValue({});
      const mockDocRef = {
        id: 'CUSTOM-SKU-100',
        get: jest.fn().mockResolvedValue({ exists: false }),
        set: mockSet,
      };

      (db.collection as jest.Mock).mockReturnValue({
        doc: jest.fn().mockReturnValue(mockDocRef),
      });

      await createProduct(mockRequest as Request, mockResponse as Response);

      expect(mockSet).toHaveBeenCalledWith(
        expect.objectContaining({
          productId: 'CUSTOM-SKU-100',
          productName: 'Keychron K2 Pro Keyboard',
        })
      );
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Product created successfully',
        id: 'CUSTOM-SKU-100',
      });
    });

    it('should return 400 Bad Request if custom productId already exists', async () => {
      mockRequest = {
        body: {
          productId: 'EXISTING-ID',
          productName: 'Duplicate Item',
        },
      };

      const mockDocRef = {
        id: 'EXISTING-ID',
        get: jest.fn().mockResolvedValue({ exists: true }),
      };

      (db.collection as jest.Mock).mockReturnValue({
        doc: jest.fn().mockReturnValue(mockDocRef),
      });

      await createProduct(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Product ID (Document ID) đã tồn tại',
      });
    });

    it('should generate an auto-id if productId is not provided', async () => {
      mockRequest = {
        body: {
          productName: 'Logitech MX Master 3S',
          basePrice: 99,
        },
      };

      const mockSet = jest.fn().mockResolvedValue({});
      const mockDocRef = {
        id: 'auto_generated_doc_id_555',
        set: mockSet,
      };

      (db.collection as jest.Mock).mockReturnValue({
        doc: jest.fn().mockReturnValue(mockDocRef),
      });

      await createProduct(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Product created successfully',
        id: 'auto_generated_doc_id_555',
      });
    });
  });

  describe('updateProductStock', () => {
    it('should update stockQuantity and record an audit log in stock_history collection (Import)', async () => {
      mockRequest = {
        params: { id: 'prod_stock_1' },
        body: {
          change: 15,
          note: 'Nhập hàng đợt khuyến mãi Q3',
        },
      };

      const mockProductUpdate = jest.fn().mockResolvedValue({});
      const mockStockHistoryAdd = jest.fn().mockResolvedValue({ id: 'history_1' });

      const mockProductDocRef = {
        get: jest.fn().mockResolvedValue({
          exists: true,
          data: () => ({ stockQuantity: 20 }),
        }),
        update: mockProductUpdate,
      };

      (db.collection as jest.Mock).mockImplementation((colName: string) => {
        if (colName === 'products') return { doc: jest.fn().mockReturnValue(mockProductDocRef) };
        if (colName === 'stock_history') return { add: mockStockHistoryAdd };
        return {};
      });

      await updateProductStock(mockRequest as Request, mockResponse as Response);

      expect(mockProductUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          stockQuantity: 35, // 20 + 15
        })
      );

      expect(mockStockHistoryAdd).toHaveBeenCalledWith(
        expect.objectContaining({
          productId: 'prod_stock_1',
          type: 'import',
          quantityChange: 15,
          previousQuantity: 20,
          newQuantity: 35,
          note: 'Nhập hàng đợt khuyến mãi Q3',
        })
      );

      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Stock updated successfully',
        id: 'prod_stock_1',
      });
    });

    it('should record an export audit log in stock_history when change is negative', async () => {
      mockRequest = {
        params: { id: 'prod_stock_2' },
        body: {
          change: -5,
          note: 'Xuất hàng mẫu cho showroom',
        },
      };

      const mockProductUpdate = jest.fn().mockResolvedValue({});
      const mockStockHistoryAdd = jest.fn().mockResolvedValue({});

      const mockProductDocRef = {
        get: jest.fn().mockResolvedValue({
          exists: true,
          data: () => ({ stockQuantity: 50 }),
        }),
        update: mockProductUpdate,
      };

      (db.collection as jest.Mock).mockImplementation((colName: string) => {
        if (colName === 'products') return { doc: jest.fn().mockReturnValue(mockProductDocRef) };
        if (colName === 'stock_history') return { add: mockStockHistoryAdd };
        return {};
      });

      await updateProductStock(mockRequest as Request, mockResponse as Response);

      expect(mockProductUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          stockQuantity: 45, // 50 - 5
        })
      );

      expect(mockStockHistoryAdd).toHaveBeenCalledWith(
        expect.objectContaining({
          productId: 'prod_stock_2',
          type: 'export',
          quantityChange: -5,
          previousQuantity: 50,
          newQuantity: 45,
          note: 'Xuất hàng mẫu cho showroom',
        })
      );
    });

    it('should return 404 when product for stock update is not found', async () => {
      mockRequest = {
        params: { id: 'NON_EXISTENT_PROD' },
        body: { change: 10 },
      };

      (db.collection as jest.Mock).mockReturnValue({
        doc: jest.fn().mockReturnValue({
          get: jest.fn().mockResolvedValue({ exists: false }),
        }),
      });

      await updateProductStock(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Product not found' });
    });
  });

  describe('getStockHistory', () => {
    it('should fetch and return ordered stock history records for a given product', async () => {
      mockRequest = {
        params: { id: 'PROD-101' },
      };

      const mockHistoryDocs = [
        {
          id: 'hist_1',
          data: () => ({
            productId: 'PROD-101',
            type: 'import',
            quantityChange: 50,
            previousQuantity: 0,
            newQuantity: 50,
            note: 'Initial import',
          }),
        },
        {
          id: 'hist_2',
          data: () => ({
            productId: 'PROD-101',
            type: 'export',
            quantityChange: -10,
            previousQuantity: 50,
            newQuantity: 40,
            note: 'Order fulfillment',
          }),
        },
      ];

      (db.collection as jest.Mock).mockReturnValue({
        where: jest.fn().mockReturnValue({
          orderBy: jest.fn().mockReturnValue({
            get: jest.fn().mockResolvedValue({ docs: mockHistoryDocs }),
          }),
        }),
      });

      await getStockHistory(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.json).toHaveBeenCalledWith([
        {
          id: 'hist_1',
          productId: 'PROD-101',
          type: 'import',
          quantityChange: 50,
          previousQuantity: 0,
          newQuantity: 50,
          note: 'Initial import',
        },
        {
          id: 'hist_2',
          productId: 'PROD-101',
          type: 'export',
          quantityChange: -10,
          previousQuantity: 50,
          newQuantity: 40,
          note: 'Order fulfillment',
        },
      ]);
    });
  });

  describe('updateProduct', () => {
    it('should update product information while stripping redundant fields (key, id, categoryName)', async () => {
      mockRequest = {
        params: { id: 'PROD-EDIT-1' },
        body: {
          key: 'PROD-EDIT-1',
          id: 'PROD-EDIT-1',
          categoryName: 'Laptops',
          productName: 'MacBook Pro M3 Max 16 inch (Updated)',
          finalPrice: 3499,
        },
      };

      const mockUpdate = jest.fn().mockResolvedValue({});

      (db.collection as jest.Mock).mockReturnValue({
        doc: jest.fn().mockReturnValue({
          get: jest.fn().mockResolvedValue({ exists: true }),
          update: mockUpdate,
        }),
      });

      await updateProduct(mockRequest as Request, mockResponse as Response);

      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          productName: 'MacBook Pro M3 Max 16 inch (Updated)',
          finalPrice: 3499,
        })
      );
      // Ensure stripped fields were NOT included
      expect(mockUpdate).not.toHaveBeenCalledWith(
        expect.objectContaining({
          categoryName: 'Laptops',
          key: 'PROD-EDIT-1',
        })
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Product updated successfully',
        id: 'PROD-EDIT-1',
      });
    });

    it('should return 404 when updating a non-existent product', async () => {
      mockRequest = {
        params: { id: 'PROD-404' },
        body: { productName: 'Something' },
      };

      (db.collection as jest.Mock).mockReturnValue({
        doc: jest.fn().mockReturnValue({
          get: jest.fn().mockResolvedValue({ exists: false }),
        }),
      });

      await updateProduct(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Product not found' });
    });

    it('should return 500 when product update throws an error', async () => {
      mockRequest = {
        params: { id: 'PROD-ERR' },
        body: { productName: 'Failing update' },
      };

      (db.collection as jest.Mock).mockReturnValue({
        doc: jest.fn().mockReturnValue({
          get: jest.fn().mockRejectedValue(new Error('Update failed')),
        }),
      });

      await updateProduct(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Failed to update product' });
    });

    it('should return 500 when product creation throws an error', async () => {
      mockRequest = {
        body: { productName: 'Broken' },
      };

      (db.collection as jest.Mock).mockReturnValue({
        doc: jest.fn().mockReturnValue({
          set: jest.fn().mockRejectedValue(new Error('Firestore error')),
        }),
      });

      await createProduct(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Failed to create product' });
    });

    it('should return 500 when getStockHistory throws an error', async () => {
      mockRequest = {
        params: { id: 'PROD-ERR' },
      };

      (db.collection as jest.Mock).mockReturnValue({
        where: jest.fn().mockReturnValue({
          orderBy: jest.fn().mockReturnValue({
            get: jest.fn().mockRejectedValue(new Error('Query failed')),
          }),
        }),
      });

      await getStockHistory(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Failed to fetch stock history' });
    });

    it('should update other details without changing quantity when neither change nor stockQuantity is provided', async () => {
      mockRequest = {
        params: { id: 'PROD-NO-CHANGE' },
        body: { minStock: 10 },
      };

      const mockUpdate = jest.fn().mockResolvedValue({});
      (db.collection as jest.Mock).mockReturnValue({
        doc: jest.fn().mockReturnValue({
          get: jest.fn().mockResolvedValue({ exists: true, data: () => ({ stockQuantity: 25 }) }),
          update: mockUpdate,
        }),
      });

      await updateProductStock(mockRequest as Request, mockResponse as Response);

      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          minStock: 10,
        })
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Stock updated successfully',
        id: 'PROD-NO-CHANGE',
      });
    });

    it('should return 500 when updateProductStock throws an error', async () => {
      mockRequest = {
        params: { id: 'PROD-ERR' },
        body: { change: 5 },
      };

      (db.collection as jest.Mock).mockReturnValue({
        doc: jest.fn().mockReturnValue({
          get: jest.fn().mockRejectedValue(new Error('Firestore error')),
        }),
      });

      await updateProductStock(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Failed to update stock' });
    });
  });
});
