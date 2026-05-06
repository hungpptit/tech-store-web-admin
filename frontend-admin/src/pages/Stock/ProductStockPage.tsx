import React, { useState, useEffect } from 'react';
import { 
  Table, 
  Card, 
  Row, 
  Col, 
  Typography, 
  Tag, 
  Button, 
  Input, 
  Space, 
  Badge, 
  Image,
  Tooltip,
  Modal,
  Form,
  InputNumber,
  message,
  Timeline,
  Divider,
  Select
} from 'antd';
import { 
  PlusOutlined, 
  MinusOutlined, 
  HistoryOutlined, 
  SearchOutlined,
  StockOutlined,
  AlertOutlined,
  CloseCircleOutlined,
  FilterOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  EditOutlined
} from '@ant-design/icons';
import { stockService, StockProduct, StockHistory } from '../../services/stockService';
import AddProductModal from './components/AddProductModal';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const ProductStockPage: React.FC = () => {
  const [products, setProducts] = useState<StockProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Modals state
  const [historyVisible, setHistoryVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<StockProduct | null>(null);
  const [history, setHistory] = useState<StockHistory[]>([]);
  const [editVisible, setEditVisible] = useState(false);
  const [addProductVisible, setAddProductVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    const unsubscribe = stockService.getProductsStock((data) => {
      setProducts(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleUpdateStock = async (record: StockProduct, change: number) => {
    try {
      if (record.stockQuantity + change < 0) {
        message.error('Số lượng tồn kho không thể âm');
        return;
      }
      await stockService.updateStockQuantity(record.id, change, record.stockQuantity);
      message.success(`Đã ${change > 0 ? 'nhập' : 'xuất'} kho thành công`);
    } catch (error) {
      message.error('Lỗi khi cập nhật kho');
    }
  };

  const showHistory = (product: StockProduct) => {
    setSelectedProduct(product);
    setHistoryVisible(true);
    setHistory([]);
    const unsubscribe = stockService.getStockHistory(product.id, (data) => {
      setHistory(data);
    });
    // Store unsubscribe to cleanup when modal closes if needed
    // For simplicity, we just rely on modal close for now
  };

  const showEdit = (product: StockProduct) => {
    setSelectedProduct(product);
    form.setFieldsValue({
      sku: product.sku || '',
      importPrice: product.importPrice || product.basePrice * 0.8,
      minStock: product.minStock || 5
    });
    setEditVisible(true);
  };

  const handleEditSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (selectedProduct) {
        await stockService.updateProductStockDetails(selectedProduct.id, values);
        message.success('Đã cập nhật thông tin kho');
        setEditVisible(false);
      }
    } catch (error) {
      message.error('Lỗi khi lưu thông tin');
    }
  };

  // Tính toán thống kê
  const stats = {
    total: products.length,
    lowStock: products.filter(p => p.stockQuantity > 0 && p.stockQuantity <= (p.minStock || 5)).length,
    outOfStock: products.filter(p => p.stockQuantity === 0).length,
    totalValue: products.reduce((acc, p) => acc + (p.stockQuantity * p.basePrice), 0)
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.productName.toLowerCase().includes(searchText.toLowerCase()) || 
                         (p.sku && p.sku.toLowerCase().includes(searchText.toLowerCase()));
    
    if (statusFilter === 'low') return matchesSearch && p.stockQuantity > 0 && p.stockQuantity <= (p.minStock || 5);
    if (statusFilter === 'out') return matchesSearch && p.stockQuantity === 0;
    
    return matchesSearch;
  });

  const columns = [
    {
      title: 'Product',
      key: 'product',
      width: 300,
      render: (record: StockProduct) => (
        <Space size={12}>
          <Image 
            src={record.imageUrl} 
            width={48} 
            height={48} 
            style={{ borderRadius: 8, objectFit: 'cover' }} 
            fallback="https://via.placeholder.com/48"
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <Text strong style={{ fontSize: 14 }}>{record.productName}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>SKU: {record.sku || 'N/A'}</Text>
          </div>
        </Space>
      )
    },
    {
      title: 'Category',
      dataIndex: 'brand',
      key: 'brand',
      render: (text: string) => <Tag color="blue" style={{ borderRadius: 4 }}>{text}</Tag>
    },
    {
      title: 'Buy/Sell Price',
      key: 'price',
      render: (record: StockProduct) => (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <Text type="secondary" style={{ fontSize: 11 }}>In: ${(record.importPrice || 0).toLocaleString()}</Text>
          <Text strong style={{ fontSize: 13 }}>Out: ${record.basePrice.toLocaleString()}</Text>
        </div>
      )
    },
    {
      title: 'Current Stock',
      key: 'stock',
      width: 180,
      render: (record: StockProduct) => {
        const minStock = record.minStock || 5;
        let status: 'success' | 'warning' | 'error' = 'success';
        let statusColor = '#52c41a';
        
        if (record.stockQuantity === 0) {
          status = 'error';
          statusColor = '#ff4d4f';
        } else if (record.stockQuantity <= minStock) {
          status = 'warning';
          statusColor = '#faad14';
        }

        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Badge 
              count={record.stockQuantity} 
              style={{ backgroundColor: statusColor, boxShadow: `0 0 0 1px ${statusColor}` }} 
              showZero
            />
            <div style={{ display: 'flex', gap: 4 }}>
              <Button 
                size="small" 
                icon={<MinusOutlined />} 
                onClick={() => handleUpdateStock(record, -1)}
                disabled={record.stockQuantity === 0}
              />
              <Button 
                size="small" 
                icon={<PlusOutlined />} 
                onClick={() => handleUpdateStock(record, 1)}
              />
            </div>
          </div>
        );
      }
    },
    {
      title: 'Min Stock',
      dataIndex: 'minStock',
      key: 'minStock',
      render: (val: number) => val || 5
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: StockProduct) => (
        <Space size={8}>
          <Tooltip title="Stock History">
            <Button icon={<HistoryOutlined />} onClick={() => showHistory(record)} />
          </Tooltip>
          <Tooltip title="Edit Stock Info">
            <Button icon={<EditOutlined />} onClick={() => showEdit(record)} />
          </Tooltip>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: 0 }}>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <Title level={2} style={{ margin: 0 }}>Product Stock</Title>
          <Text type="secondary">Manage inventory levels and stock movements</Text>
        </div>
        <Button 
          type="primary" 
          icon={<PlusOutlined />} 
          size="large" 
          style={{ borderRadius: 8, height: 45 }}
          onClick={() => setAddProductVisible(true)}
        >
          Add New Product
        </Button>
      </div>

      {/* Stats Cards */}
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <Space size={16}>
              <div style={{ background: '#e6f7ff', padding: 12, borderRadius: 12 }}>
                <StockOutlined style={{ fontSize: 24, color: '#1890ff' }} />
              </div>
              <div>
                <Text type="secondary">Total SKU</Text>
                <Title level={3} style={{ margin: 0 }}>{stats.total}</Title>
              </div>
            </Space>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <Space size={16}>
              <div style={{ background: '#fff7e6', padding: 12, borderRadius: 12 }}>
                <AlertOutlined style={{ fontSize: 24, color: '#faad14' }} />
              </div>
              <div>
                <Text type="secondary">Low Stock</Text>
                <Title level={3} style={{ margin: 0, color: '#faad14' }}>{stats.lowStock}</Title>
              </div>
            </Space>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <Space size={16}>
              <div style={{ background: '#fff1f0', padding: 12, borderRadius: 12 }}>
                <CloseCircleOutlined style={{ fontSize: 24, color: '#ff4d4f' }} />
              </div>
              <div>
                <Text type="secondary">Out of Stock</Text>
                <Title level={3} style={{ margin: 0, color: '#ff4d4f' }}>{stats.outOfStock}</Title>
              </div>
            </Space>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <Space size={16}>
              <div style={{ background: '#f6ffed', padding: 12, borderRadius: 12 }}>
                <FilterOutlined style={{ fontSize: 24, color: '#52c41a' }} />
              </div>
              <div>
                <Text type="secondary">Inventory Value</Text>
                <Title level={3} style={{ margin: 0 }}>${(stats.totalValue / 1000).toFixed(1)}K</Title>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      {/* Filters and Table */}
      <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <Input 
            prefix={<SearchOutlined />} 
            placeholder="Search by product name or SKU..." 
            style={{ width: 350, borderRadius: 8 }}
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
          />
          <Space size={12}>
            <Select 
              defaultValue="all" 
              style={{ width: 160 }} 
              onChange={val => setStatusFilter(val)}
              options={[
                { value: 'all', label: 'All Status' },
                { value: 'in', label: 'In Stock' },
                { value: 'low', label: 'Low Stock' },
                { value: 'out', label: 'Out of Stock' },
              ]}
            />
            <Button icon={<FilterOutlined />}>More Filters</Button>
          </Space>
        </div>

        <Table 
          columns={columns} 
          dataSource={filteredProducts} 
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 8 }}
          className="stock-table"
        />
      </Card>

      {/* History Modal */}
      <Modal
        title={`Stock History: ${selectedProduct?.productName}`}
        open={historyVisible}
        onCancel={() => setHistoryVisible(false)}
        footer={null}
        width={600}
      >
        <div style={{ padding: '16px 0' }}>
          {history.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 24 }}>No history records found</div>
          ) : (
            <Timeline
              items={history.map(h => ({
                color: h.type === 'import' ? 'green' : 'red',
                children: (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <Text strong>{h.type === 'import' ? 'Stock Added' : 'Stock Removed'}</Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: 12 }}>{h.note}</Text>
                      <br />
                      <Text style={{ fontSize: 11 }}>{dayjs(h.createdAt?.toDate?.() || new Date()).format('MMM DD, YYYY HH:mm')}</Text>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <Text strong style={{ color: h.type === 'import' ? '#52c41a' : '#ff4d4f' }}>
                        {h.type === 'import' ? <PlusOutlined /> : <MinusOutlined />} {Math.abs(h.quantityChange)}
                      </Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: 11 }}>Result: {h.newQuantity}</Text>
                    </div>
                  </div>
                )
              }))}
            />
          )}
        </div>
      </Modal>

      {/* Edit Stock Modal */}
      <Modal
        title="Edit Stock Information"
        open={editVisible}
        onOk={handleEditSubmit}
        onCancel={() => setEditVisible(false)}
        okText="Save Changes"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item label="SKU Code" name="sku">
            <Input placeholder="Enter SKU (e.g. LAP-MAC-M3-01)" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Import Price ($)" name="importPrice">
                <InputNumber 
                  style={{ width: '100%' }} 
                  formatter={value => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={value => value!.replace(/\$\s?|(,*)/g, '')}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Alert Threshold (Min Stock)" name="minStock">
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      <AddProductModal 
        visible={addProductVisible}
        onCancel={() => setAddProductVisible(false)}
        onSuccess={() => {
          setAddProductVisible(false);
        }}
      />

      <style dangerouslySetInnerHTML={{ __html: `
        .stock-table .ant-table-thead > tr > th {
          background: #fafafa;
          font-weight: 600;
        }
        .ant-card {
          transition: all 0.3s ease;
        }
        .ant-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1) !important;
        }
      `}} />
    </div>
  );
};

export default ProductStockPage;
