import { Request, Response } from 'express';
import { getDashboardStats } from '../src/controllers/dashboard.controller';
import { db } from '../src/config/firebase';

jest.mock('../src/config/firebase', () => ({
  db: {
    collection: jest.fn(),
  },
}));

describe('Dashboard Controller', () => {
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

  describe('getDashboardStats', () => {
    it('should aggregate and calculate all dashboard metrics accurately', async () => {
      // 1. Mock Orders Snapshot
      const mockOrdersDocs = [
        {
          id: 'ord_1',
          data: () => ({
            orderId: 'ORD-001',
            orderDate: { toDate: () => new Date('2026-08-20T10:00:00Z') },
            summary: { totalAmount: 1500 },
            status: 'Completed',
          }),
        },
        {
          id: 'ord_2',
          data: () => ({
            orderId: 'ORD-002',
            orderDate: '2026-08-20T14:30:00Z',
            summary: { totalAmount: 500 },
            status: 'Delivered',
          }),
        },
        {
          id: 'ord_3',
          data: () => ({
            orderId: 'ORD-003',
            orderDate: null,
            summary: { totalAmount: 300 },
            status: 'In Transit',
          }),
        },
      ];

      // 2. Mock Payments Snapshot
      const mockPaymentDocs = [
        { id: 'pay_1', data: () => ({ paymentStatus: 'Succeeded' }) },
        { id: 'pay_2', data: () => ({ paymentStatus: 'Succeeded' }) },
        { id: 'pay_3', data: () => ({ paymentStatus: 'Failed' }) },
        { id: 'pay_4', data: () => ({ paymentStatus: 'Canceled' }) },
        { id: 'pay_5', data: () => ({ paymentStatus: 'Pending' }) },
      ];

      // 3. Mock Low Stock Products
      const mockLowStockDocs = [
        {
          id: 'prod_low_1',
          data: () => ({
            productName: 'AirPods Max',
            stockQuantity: 2,
            basePrice: 549,
          }),
        },
      ];

      // 4. Mock Top Selling Products
      const mockTopProdDocs = [
        {
          id: 'prod_top_1',
          data: () => ({
            productName: 'MacBook Pro 16 M3',
            basePrice: 2499,
            rating: 4.9,
          }),
        },
      ];

      (db.collection as jest.Mock).mockImplementation((collectionName: string) => {
        if (collectionName === 'orders') {
          return {
            orderBy: jest.fn().mockReturnValue({
              limit: jest.fn().mockReturnValue({
                get: jest.fn().mockResolvedValue({
                  docs: mockOrdersDocs,
                  size: mockOrdersDocs.length,
                }),
              }),
            }),
          };
        }
        if (collectionName === 'lich_su_thanh_toans') {
          return {
            orderBy: jest.fn().mockReturnValue({
              limit: jest.fn().mockReturnValue({
                get: jest.fn().mockResolvedValue({
                  docs: mockPaymentDocs,
                }),
              }),
            }),
          };
        }
        if (collectionName === 'products') {
          return {
            orderBy: jest.fn().mockReturnValue({
              limit: jest.fn().mockReturnValue({
                get: jest.fn().mockResolvedValue({
                  docs: mockLowStockDocs,
                }),
              }),
            }),
            where: jest.fn().mockReturnValue({
              limit: jest.fn().mockReturnValue({
                get: jest.fn().mockResolvedValue({
                  docs: mockTopProdDocs,
                }),
              }),
            }),
          };
        }
        return { get: jest.fn().mockResolvedValue({ docs: [] }) };
      });

      await getDashboardStats(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.json).toHaveBeenCalled();
      expect(responseObject.totalRevenue).toBe(2300); // 1500 + 500 + 300
      expect(responseObject.newOrders).toBe(3);
      expect(responseObject.paymentSuccess).toBe(2);
      expect(responseObject.paymentFailed).toBe(2); // 1 Failed + 1 Canceled
      expect(responseObject.recentOrders.length).toBe(3);
      expect(responseObject.lowStockProducts).toEqual([
        {
          key: 'prod_low_1',
          name: 'AirPods Max',
          stock: 2,
          price: 549,
        },
      ]);
      expect(responseObject.topProducts).toEqual([
        {
          key: 'prod_top_1',
          name: 'MacBook Pro 16 M3',
          price: 2499,
          rating: 4.9,
        },
      ]);
    });

    it('should return 500 error if any database call fails', async () => {
      (db.collection as jest.Mock).mockImplementation(() => {
        throw new Error('Database connection failed');
      });

      await getDashboardStats(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Internal Server Error',
      });
    });
  });
});
