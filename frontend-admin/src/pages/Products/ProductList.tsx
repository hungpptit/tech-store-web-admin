import React, { useEffect, useState } from 'react';
import { Table, Button, Tag, Image, Space } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import axios from 'axios';

interface ProductType {
  key: string;
  id: string;
  productId: string;
  productName: string;
  brand: string;
  description: string;
  basePrice: number;
  discountPercentage: number;
  finalPrice: number;
  colors: string[];
  imageUrl: string;
  rating: number;
  reviewCount: number;
  stockQuantity: number;
  isNew: boolean;
  isBestSeller: boolean;
  categoryId: string;
  categoryName: string;
}

const ProductList: React.FC = () => {
  const [products, setProducts] = useState<ProductType[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const response = await axios.get('http://localhost:5000/api/products');
        setProducts(response.data.map((p: any) => ({ ...p, key: p.id })));
      } catch (err) {
        // handle error
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const columns: ColumnsType<ProductType> = [
    {
      title: 'Image',
      dataIndex: 'imageUrl',
      key: 'imageUrl',
      render: (url: string) => <Image width={48} src={url} alt="product" style={{ borderRadius: 8 }} />,
    },
    {
      title: 'Name',
      dataIndex: 'productName',
      key: 'productName',
      render: (text, record) => (
        <Space>
          <span style={{ fontWeight: 500 }}>{text}</span>
          {record.isBestSeller && <Tag color="gold">Bestseller</Tag>}
          {record.isNew && <Tag color="blue">New</Tag>}
        </Space>
      ),
    },
    {
      title: 'Brand',
      dataIndex: 'brand',
      key: 'brand',
    },
    {
      title: 'Price',
      dataIndex: 'finalPrice',
      key: 'finalPrice',
      render: (price: number) => `${price.toLocaleString()} ₫`,
    },
    {
      title: 'Stock',
      dataIndex: 'stockQuantity',
      key: 'stockQuantity',
    },
    {
      title: 'Category',
      dataIndex: 'categoryName',
      key: 'categoryName',
    },
    {
      title: 'Status',
      key: 'status',
      render: (_, record) => (
        <Tag color={record.stockQuantity > 0 ? 'green' : 'red'} style={{ borderRadius: 12, fontWeight: 500 }}>
          {record.stockQuantity > 0 ? 'Active' : 'Out of stock'}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button type="link">Edit</Button>
          <Button type="link" danger>Delete</Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 0 }}>
      <h2 style={{ marginBottom: 16, fontSize: 24, fontWeight: 600 }}>Product List</h2>
      {products.length === 0 && !loading ? (
        <div style={{ padding: 48, textAlign: 'center', color: '#888' }}>
          Không có sản phẩm nào để hiển thị.
        </div>
      ) : (
        <Table
          columns={columns}
          dataSource={products}
          loading={loading}
          bordered
          rowKey="id"
          pagination={{ pageSize: 10 }}
          style={{ background: '#fff', borderRadius: 8 }}
        />
      )}
    </div>
  );
};

export default ProductList;
