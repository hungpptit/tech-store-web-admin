import { Request, Response } from 'express';
import { getOrders, updateOrderStatus } from '../src/controllers/order.controller';
import { db } from '../src/config/firebase';

jest.mock('../src/config/firebase', () => ({
  db: {
    collection: jest.fn(),
  },
}));

describe('Order Controller', () => {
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

  describe('getOrders', () => {
    it('should return formatted orders and utilize in-memory user cache correctly', async () => {
      const mockOrderDocs = [
        {
          id: 'ord_1',
          data: () => ({
            orderId: 'ORD-001',
            userId: 'user_100',
            orderDate: { toDate: () => new Date('2026-08-20T10:00:00Z') },
            status: 'Delivered',
            items: [{ productName: 'Apple Studio Screen 27 inch', price: 1599, quantity: 1 }],
            summary: { totalAmount: 1599 },
            shippingAddress: { fullAddress: '123 Tech Street, District 1, HCMC' },
            paymentMethod: 'Visa',
          }),
        },
        {
          id: 'ord_2',
          data: () => ({
            orderId: 'ORD-002',
            userId: 'user_100', // Same user -> Test userCache hit
            orderDate: '2026-08-21T08:00:00Z',
            status: 'Packing',
            items: [{ productName: 'MacBook Air M2 13 inch', price: 1099, quantity: 1 }],
            summary: { totalAmount: 1099 },
            shippingAddress: { fullAddress: '123 Tech Street, District 1, HCMC' },
            paymentMethod: 'MasterCard',
          }),
        },
        {
          id: 'ord_3',
          data: () => ({
            orderId: 'ORD-003',
            userId: 'user_200',
            orderDate: null,
            status: 'In Transit',
            items: [{ productName: 'Galaxy Watch 6 Pro', price: 349, quantity: 1 }],
            summary: { totalAmount: 349 },
          }),
        },
        {
          id: 'ord_4',
          data: () => ({
            orderId: 'ORD-004',
            userId: 'user_300',
            status: 'Completed',
            items: [{ productName: 'iPhone 15 Phone Max', price: 1199, quantity: 1 }],
          }),
        },
        {
          id: 'ord_5',
          data: () => ({
            orderId: 'ORD-005',
            status: 'Completed',
            items: [{ productName: 'Sony WH-1000XM5 Wireless' }],
          }),
        },
      ];

      const mockUserGet = jest.fn().mockImplementation((userId: string) => {
        if (userId === 'user_100') {
          return Promise.resolve({
            exists: true,
            data: () => ({ fullName: 'Pham Tuan Hung' }),
          });
        }
        if (userId === 'user_200') {
          return Promise.resolve({
            exists: true,
            data: () => ({ fullName: 'Nguyen Tan Quy' }),
          });
        }
        return Promise.resolve({ exists: false });
      });

      (db.collection as jest.Mock).mockImplementation((collectionName: string) => {
        if (collectionName === 'orders') {
          return {
            orderBy: jest.fn().mockReturnValue({
              get: jest.fn().mockResolvedValue({ docs: mockOrderDocs }),
            }),
          };
        }
        if (collectionName === 'users') {
          return {
            doc: jest.fn().mockImplementation((uid: string) => ({
              get: () => mockUserGet(uid),
            })),
          };
        }
        return {};
      });

      await getOrders(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.json).toHaveBeenCalled();
      expect(responseObject).toHaveLength(5);

      // Verify userCache optimization: user_100 should only be queried once from users collection
      expect(mockUserGet).toHaveBeenCalledTimes(3); // user_100 (once), user_200 (once), user_300 (once)

      // Verify Type derivation
      expect(responseObject[0].type).toBe('Screen');
      expect(responseObject[0].customerName).toBe('Pham Tuan Hung');
      expect(responseObject[1].type).toBe('Laptop');
      expect(responseObject[1].customerName).toBe('Pham Tuan Hung'); // Cached!
      expect(responseObject[2].type).toBe('Watch');
      expect(responseObject[2].customerName).toBe('Nguyen Tan Quy');
      expect(responseObject[3].type).toBe('Smartphone');
      expect(responseObject[3].customerName).toBe('Unknown'); // Not found
      expect(responseObject[4].type).toBe('WH-1000XM5');
    });

    it('should return 500 when order retrieval fails', async () => {
      (db.collection as jest.Mock).mockReturnValue({
        orderBy: jest.fn().mockReturnValue({
          get: jest.fn().mockRejectedValue(new Error('Network error')),
        }),
      });

      await getOrders(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
    });
  });

  describe('updateOrderStatus', () => {
    it('should update order status and trigger automated FCM notification for user', async () => {
      mockRequest = {
        params: { id: 'ORD-999' },
        body: { status: 'In Transit' },
      };

      const mockOrderRef = {
        get: jest.fn().mockResolvedValue({
          exists: true,
          data: () => ({ userId: 'user_target_123', status: 'Packing' }),
        }),
        update: jest.fn().mockResolvedValue({}),
      };

      const mockNotificationAdd = jest.fn().mockResolvedValue({ id: 'notif_new_1' });

      (db.collection as jest.Mock).mockImplementation((colName: string) => {
        if (colName === 'orders') {
          return {
            doc: jest.fn().mockReturnValue(mockOrderRef),
          };
        }
        if (colName === 'notifications') {
          return {
            add: mockNotificationAdd,
          };
        }
        return {};
      });

      await updateOrderStatus(mockRequest as Request, mockResponse as Response);

      expect(mockOrderRef.update).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'In Transit',
        })
      );

      expect(mockNotificationAdd).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user_target_123',
          orderId: 'ORD-999',
          title: 'Đơn hàng đang giao',
          content: 'Đơn hàng ORD-999 đang trên đường giao đến bạn.',
          type: 'Order',
          isRead: false,
        })
      );

      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Order status updated and notification sent',
        id: 'ORD-999',
        status: 'In Transit',
      });
    });

    it('should handle all status messages correctly: Packing, Picked, Delivered, Completed', async () => {
      const statuses = [
        { status: 'Packing', expectedTitle: 'Cập nhật đơn hàng', expectedSnippet: 'đang được đóng gói' },
        { status: 'Picked', expectedTitle: 'Cập nhật đơn hàng', expectedSnippet: 'đã được giao cho đơn vị vận chuyển' },
        { status: 'Delivered', expectedTitle: 'Giao hàng thành công', expectedSnippet: 'đã được giao thành công' },
        { status: 'Completed', expectedTitle: 'Đơn hàng hoàn thành', expectedSnippet: 'đã hoàn thành' },
      ];

      for (const item of statuses) {
        jest.clearAllMocks();
        mockRequest = {
          params: { id: 'ORD-101' },
          body: { status: item.status },
        };

        const mockOrderRef = {
          get: jest.fn().mockResolvedValue({
            exists: true,
            data: () => ({ userId: 'user_test' }),
          }),
          update: jest.fn().mockResolvedValue({}),
        };

        const mockNotificationAdd = jest.fn().mockResolvedValue({ id: 'notif_1' });

        (db.collection as jest.Mock).mockImplementation((colName: string) => {
          if (colName === 'orders') return { doc: jest.fn().mockReturnValue(mockOrderRef) };
          if (colName === 'notifications') return { add: mockNotificationAdd };
          return {};
        });

        await updateOrderStatus(mockRequest as Request, mockResponse as Response);

        expect(mockNotificationAdd).toHaveBeenCalledWith(
          expect.objectContaining({
            title: item.expectedTitle,
            content: expect.stringContaining(item.expectedSnippet),
          })
        );
      }
    });

    it('should return 404 when order ID does not exist', async () => {
      mockRequest = {
        params: { id: 'NON_EXISTENT' },
        body: { status: 'Delivered' },
      };

      (db.collection as jest.Mock).mockReturnValue({
        doc: jest.fn().mockReturnValue({
          get: jest.fn().mockResolvedValue({ exists: false }),
        }),
      });

      await updateOrderStatus(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Order not found' });
    });

    it('should return 500 when updating status fails', async () => {
      mockRequest = {
        params: { id: 'ORD-ERR' },
        body: { status: 'Delivered' },
      };

      (db.collection as jest.Mock).mockReturnValue({
        doc: jest.fn().mockReturnValue({
          get: jest.fn().mockRejectedValue(new Error('Write lock error')),
        }),
      });

      await updateOrderStatus(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Failed to update order status' });
    });
  });
});
