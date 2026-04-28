import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Table, Typography, Tag, Space } from 'antd';
import { 
  DollarCircleOutlined, 
  ShoppingCartOutlined, 
  WarningOutlined, 
  CheckCircleOutlined,
  CloseCircleOutlined,
  FireOutlined
} from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';

const { Title } = Typography;

interface DashboardStats {
  totalRevenue: number;
  newOrders: number;
  paymentSuccess: number;
  paymentFailed: number;
}

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    newOrders: 0,
    paymentSuccess: 0,
    paymentFailed: 0
  });
  const [chartData, setChartData] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:5000/api/dashboard');
        const data = response.data;
        
        setStats({
          totalRevenue: data.totalRevenue,
          newOrders: data.newOrders,
          paymentSuccess: data.paymentSuccess,
          paymentFailed: data.paymentFailed
        });
        setChartData(data.chartData);
        setRecentOrders(data.recentOrders);
        setLowStockProducts(data.lowStockProducts);
        setTopProducts(data.topProducts);

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div style={{ padding: '0px' }}>
      <Title level={2} style={{ marginTop: 0, marginBottom: 24, fontSize: 28 }}>Dashboard</Title>
      
      {/* KPI CARDS */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ borderRadius: 8 }}>
            <Statistic 
              title="Total Revenue (Recent)" 
              value={stats.totalRevenue} 
              prefix={<DollarCircleOutlined style={{ color: '#52c41a' }} />} 
              precision={2}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ borderRadius: 8 }}>
            <Statistic 
              title="New Orders" 
              value={stats.newOrders} 
              prefix={<ShoppingCartOutlined style={{ color: '#1890ff' }} />} 
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ borderRadius: 8 }}>
            <Statistic 
              title="Payment Success" 
              value={stats.paymentSuccess} 
              prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />} 
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ borderRadius: 8 }}>
            <Statistic 
              title="Payment Failed" 
              value={stats.paymentFailed} 
              prefix={<CloseCircleOutlined style={{ color: '#ff4d4f' }} />} 
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* REVENUE CHART */}
        <Col xs={24} lg={16}>
          <Card title="Revenue Chart (Recent)" bordered={false} style={{ borderRadius: 8, height: '100%' }}>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#f5f5f5' }} />
                  <Bar dataKey="revenue" fill="#1890ff" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>

        {/* LOW STOCK PRODUCTS */}
        <Col xs={24} lg={8}>
          <Card 
            title={<Space><WarningOutlined style={{ color: '#faad14' }}/> Low Stock Products</Space>} 
            bordered={false} 
            style={{ borderRadius: 8, height: '100%' }}
          >
            <Table 
              dataSource={lowStockProducts} 
              pagination={false} 
              size="middle"
              loading={loading}
              columns={[
                { title: 'Product', dataIndex: 'name', key: 'name', ellipsis: true },
                { 
                  title: 'Stock', 
                  dataIndex: 'stock', 
                  key: 'stock',
                  render: (stock) => <Tag color="error">{stock} left</Tag> 
                }
              ]} 
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* RECENT ORDERS */}
        <Col xs={24} lg={12}>
          <Card title="Recent Orders" bordered={false} style={{ borderRadius: 8 }}>
            <Table 
              dataSource={recentOrders} 
              pagination={false} 
              size="middle"
              loading={loading}
              columns={[
                { title: 'Order ID', dataIndex: 'orderId', key: 'orderId' },
                { title: 'Date', dataIndex: 'date', key: 'date' },
                { title: 'Amount', dataIndex: 'amount', key: 'amount', render: (val) => `$${val}` },
                { 
                  title: 'Status', 
                  dataIndex: 'status', 
                  key: 'status',
                  render: (status) => {
                    const color = status === 'Completed' || status === 'Delivered' ? 'success' : 'processing';
                    return <Tag color={color}>{status}</Tag>
                  }
                }
              ]} 
            />
          </Card>
        </Col>

        {/* TOP PRODUCTS */}
        <Col xs={24} lg={12}>
          <Card 
            title={<Space><FireOutlined style={{ color: '#ff4d4f' }}/> Top Products (Best Sellers)</Space>} 
            bordered={false} 
            style={{ borderRadius: 8 }}
          >
            <Table 
              dataSource={topProducts} 
              pagination={false} 
              size="middle"
              loading={loading}
              columns={[
                { title: 'Product', dataIndex: 'name', key: 'name', ellipsis: true },
                { title: 'Price', dataIndex: 'price', key: 'price', render: (val) => `$${val}` },
                { title: 'Rating', dataIndex: 'rating', key: 'rating', render: (val) => `${val} ⭐` }
              ]} 
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;