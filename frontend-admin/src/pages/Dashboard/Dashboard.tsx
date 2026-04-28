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
import { collection, getDocs, query, orderBy, limit, where } from 'firebase/firestore';
import { db } from '../../services/firebase/config';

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

        // 1. Fetch Orders (For Revenue, New Orders count, Chart, and Recent Orders table)
        const ordersQuery = query(collection(db, 'orders'), orderBy('orderDate', 'desc'), limit(100));
        const ordersSnap = await getDocs(ordersQuery);
        
        let revenue = 0;
        const recent: any[] = [];
        const revenueByDate: Record<string, number> = {};

        ordersSnap.docs.forEach((doc, index) => {
          const data = doc.data();
          const amount = data.summary?.totalAmount || 0;
          revenue += amount;

          // Format Date
          let dateStr = '';
          if (data.orderDate) {
            const date = data.orderDate.toDate ? data.orderDate.toDate() : new Date(data.orderDate);
            dateStr = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
          }

          // Aggregate revenue for chart
          if (dateStr) {
            revenueByDate[dateStr] = (revenueByDate[dateStr] || 0) + amount;
          }

          // Top 5 recent orders
          if (index < 5) {
            recent.push({
              key: doc.id,
              orderId: data.orderId || doc.id,
              date: dateStr,
              amount: amount,
              status: data.status || 'Pending'
            });
          }
        });

        // Convert grouped revenue to array for Recharts
        const chart = Object.keys(revenueByDate).map(date => ({
          name: date,
          revenue: revenueByDate[date]
        })).reverse(); // reverse to show chronological if ordered desc originally

        // 2. Fetch Payments (For Success/Failed stats)
        const paymentsQuery = query(collection(db, 'lich_su_thanh_toans'), orderBy('createdAt', 'desc'), limit(100));
        const paymentsSnap = await getDocs(paymentsQuery);
        
        let successCount = 0;
        let failedCount = 0;
        paymentsSnap.docs.forEach(doc => {
          const status = doc.data().paymentStatus;
          if (status === 'Succeeded') successCount++;
          if (status === 'Failed' || status === 'Canceled') failedCount++;
        });

        // 3. Fetch Low Stock Products
        const lowStockQuery = query(collection(db, 'products'), orderBy('stockQuantity', 'asc'), limit(5));
        const lowStockSnap = await getDocs(lowStockQuery);
        const lowStock = lowStockSnap.docs.map(doc => ({
          key: doc.id,
          name: doc.data().productName,
          stock: doc.data().stockQuantity,
          price: doc.data().basePrice
        }));

        // 4. Fetch Top Products (Best Sellers)
        const topProdQuery = query(collection(db, 'products'), where('isBestSeller', '==', true), limit(5));
        const topProdSnap = await getDocs(topProdQuery);
        const topProd = topProdSnap.docs.map(doc => ({
          key: doc.id,
          name: doc.data().productName,
          price: doc.data().basePrice,
          rating: doc.data().rating || 0
        }));

        // Update states
        setStats({
          totalRevenue: revenue,
          newOrders: ordersSnap.size,
          paymentSuccess: successCount,
          paymentFailed: failedCount
        });
        setChartData(chart);
        setRecentOrders(recent);
        setLowStockProducts(lowStock);
        setTopProducts(topProd);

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