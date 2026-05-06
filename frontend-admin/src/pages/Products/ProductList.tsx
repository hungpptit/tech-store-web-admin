import React, { useEffect, useState } from 'react';
import { Table, Button, Tag, Image, Space, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import axios from 'axios';
import EditProductModal from './components/EditProductModal';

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
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductType | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/products');
      setProducts(response.data.map((p: any) => ({ ...p, key: p.id || p.productId })));
    } catch (err) {
      message.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleEdit = (record: ProductType) => {
    setEditingProduct(record);
    setIsEditModalVisible(true);
  };

  const handleSave = async (values: any) => {
    setSaveLoading(true);
    try {
      // Call real API
      await axios.put(`http://localhost:5000/api/products/${values.id}`, values);
      
      message.success('Product updated successfully');
      setIsEditModalVisible(false);
      setEditingProduct(null);
      
      // Refresh list from server
      fetchProducts();
    } catch (err) {
      console.error('Error updating product:', err);
      message.error('Failed to update product');
    } finally {
      setSaveLoading(false);
    }
  };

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
      render: (price: number) => `$${price.toLocaleString()}`,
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
          <Button type="link" onClick={() => handleEdit(record)}>Edit</Button>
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
          rowKey="key"
          pagination={{ pageSize: 10 }}
          style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
        />
      )}

      <EditProductModal
        visible={isEditModalVisible}
        product={editingProduct}
        onCancel={() => setIsEditModalVisible(false)}
        onSave={handleSave}
        loading={saveLoading}
      />
    </div>
  );
};

export default ProductList;
