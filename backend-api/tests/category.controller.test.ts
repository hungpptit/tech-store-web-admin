import { Request, Response } from 'express';
import { getCategories } from '../src/controllers/category.controller';
import { db } from '../src/config/firebase';

jest.mock('../src/config/firebase', () => ({
  db: {
    collection: jest.fn(),
  },
}));

describe('Category Controller', () => {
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

  describe('getCategories', () => {
    it('should return a list of categories successfully with 200 status', async () => {
      const mockCategoryDocs = [
        {
          id: 'cat_1',
          data: () => ({
            categoryName: 'Smartphones',
            imageUrl: 'https://example.com/smartphone.png',
            displayOrder: 1,
          }),
        },
        {
          id: 'cat_2',
          data: () => ({
            categoryName: 'Laptops',
            imageUrl: 'https://example.com/laptop.png',
            displayOrder: 2,
          }),
        },
      ];

      (db.collection as jest.Mock).mockReturnValue({
        orderBy: jest.fn().mockReturnValue({
          get: jest.fn().mockResolvedValue({
            docs: mockCategoryDocs,
          }),
        }),
      });

      await getCategories(mockRequest as Request, mockResponse as Response);

      expect(db.collection).toHaveBeenCalledWith('categories');
      expect(mockResponse.json).toHaveBeenCalledWith([
        {
          id: 'cat_1',
          categoryName: 'Smartphones',
          imageUrl: 'https://example.com/smartphone.png',
          displayOrder: 1,
        },
        {
          id: 'cat_2',
          categoryName: 'Laptops',
          imageUrl: 'https://example.com/laptop.png',
          displayOrder: 2,
        },
      ]);
    });

    it('should return 500 error when Firestore throws an exception', async () => {
      (db.collection as jest.Mock).mockReturnValue({
        orderBy: jest.fn().mockReturnValue({
          get: jest.fn().mockRejectedValue(new Error('Firestore connection timeout')),
        }),
      });

      await getCategories(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Failed to fetch categories',
      });
    });
  });
});
