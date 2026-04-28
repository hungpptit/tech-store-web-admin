import React, { useEffect, useState } from 'react';
import { Typography, Table, Tag, Space, Select, Button, DatePicker } from 'antd';
import { FilterOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { collection, getDocs, orderBy, query, doc, getDoc } from 'firebase/firestore';
import { db } from '../../services/firebase/config';

const { Title } = Typography;
const { Option } = Select;

interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  color: string;
}

interface OrderSummary {
  totalAmount: number;
}

interface OrderShippingAddress {
  fullAddress: string;
  nickname?: string;
}

interface OrderType {
  key: string;
  orderId: string;
  userId: string;
  customerName?: string; // Dữ liệu join thêm từ users collection
  orderDate: string; // Trong schema là timestamp, ở UI tạm dùng string ngày tháng
  status: 'Packing' | 'Picked' | 'In Transit' | 'Delivered' | 'Completed';
  items: OrderItem[];
  summary: OrderSummary;
  shippingAddress: OrderShippingAddress;
  paymentMethod: string;
  trackingHistory?: any[]; // Mô phỏng tracking history
  
  // Các trường phái sinh cho table hiển thị (hoặc dùng hàm render)
  type?: string; // Danh mục sản phẩm (VD: Screen, Laptop) - lấy từ items
}

const OrderLists: React.FC = () => {
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Hàm helper để parse ngày từ Firestore timestamp (hoặc chuỗi nếu bị sai dữ liệu)
  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
    return date.toLocaleDateString('en-GB', options);
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        // Map để cache lại users đã lấy nhằm tránh gọi API bị trùng lặp user
        const usersCache: Record<string, string> = {};

        const q = query(collection(db, 'orders'), orderBy('orderDate', 'desc'));
        const querySnapshot = await getDocs(q);
        
        const fetchedOrders: OrderType[] = [];

        for (const document of querySnapshot.docs) {
          const data = document.data();
          let customerName = 'Unknown';

          // Gọi API để lấy fullName của user dựa vào userId
          if (data.userId) {
            if (usersCache[data.userId]) {
              customerName = usersCache[data.userId];
            } else {
              const userRef = doc(db, 'users', data.userId);
              const userSnap = await getDoc(userRef);
              if (userSnap.exists()) {
                customerName = userSnap.data().fullName || 'Unknown';
                usersCache[data.userId] = customerName;
              }
            }
          }

          // Xác định type sản phẩm dựa theo tên category hoặc lấy tên SP đầu tiên nếu ko có category
          // Ở mức sơ sài, lấy từ thông tin items
          const firstItemName = data.items && data.items.length > 0 ? data.items[0].productName : '';
          let derivedType = 'Other';
          if (firstItemName.toLowerCase().includes('screen')) derivedType = 'Screen';
          else if (firstItemName.toLowerCase().includes('laptop') || firstItemName.toLowerCase().includes('mac')) derivedType = 'Laptop';
          else if (firstItemName.toLowerCase().includes('phone')) derivedType = 'Smartphone';
          else if (firstItemName.toLowerCase().includes('watch')) derivedType = 'Watch';
          else derivedType = firstItemName.split(' ')[1] || firstItemName.split(' ')[0] || 'Other';

          fetchedOrders.push({
            key: document.id,
            orderId: data.orderId || document.id,
            userId: data.userId,
            customerName: customerName,
            orderDate: formatDate(data.orderDate),
            status: data.status || 'Completed',
            items: data.items || [],
            summary: data.summary || { totalAmount: 0 },
            shippingAddress: data.shippingAddress || { fullAddress: '' },
            paymentMethod: data.paymentMethod || '',
            type: derivedType,
          });
        }
        
        setOrders(fetchedOrders);
      } catch (error) {
        console.error("Error fetching orders: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const columns: ColumnsType<OrderType> = [
    {
      title: 'ID',
      dataIndex: 'orderId',
      key: 'orderId',
      render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>,
    },
    {
      title: 'NAME',
      dataIndex: 'customerName',
      key: 'customerName',
    },
    {
      title: 'ADDRESS',
      dataIndex: 'shippingAddress',
      key: 'address',
      render: (address: OrderShippingAddress) => <span style={{ color: '#595959' }}>{address?.fullAddress || ''}</span>,
    },
    {
      title: 'DATE',
      dataIndex: 'orderDate',
      key: 'orderDate',
    },
    {
      title: 'TYPE',
      dataIndex: 'type',
      key: 'type',
    },
    {
      title: 'STATUS',
      key: 'status',
      dataIndex: 'status',
      render: (status: string) => {
        let color = '#F3F4F6';
        let textColor = '#6B7280';
        
        switch (status) {
          case 'Completed':
          case 'Delivered':
             color = '#D1FAE5';
             textColor = '#10B981';
             break;
          case 'In Transit':
             color = '#FEF3C7';
             textColor = '#D97706';
             break;
          case 'Packing':
          case 'Picked':
             color = '#DBEAFE';
             textColor = '#1D4ED8';
             break;
          default:
             break;
        }
        return (
          <Tag style={{ background: color, color: textColor, border: 'none', borderRadius: 12, padding: '4px 12px', fontWeight: 500 }}>
            {status}
          </Tag>
        );
      },
    },
  ];

  return (
    <div style={{ padding: '0px' }}>
      <Title level={2} style={{ marginTop: 0, marginBottom: 24, fontSize: 28 }}>Order Lists</Title>
      
      <div style={{ 
        display: 'flex', 
        background: '#fff', 
        padding: '16px 24px', 
        borderRadius: 8, 
        marginBottom: 24,
        alignItems: 'center',
        border: '1px solid #f0f0f0' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Space size={24}>
            <FilterOutlined style={{ fontSize: 18 }} />
            <span style={{ fontWeight: 600 }}>Filter By</span>
          </Space>
          
          <DatePicker placeholder="Date" style={{ width: 140, border: 'none' }} suffixIcon={<span dangerouslySetInnerHTML={{__html: `<svg viewBox="64 64 896 896" focusable="false" data-icon="down" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z"></path></svg>`}}></span>} />
          
          <Select placeholder="Order Type" style={{ width: 140 }} bordered={false}>
            <Option value="screen">Screen</Option>
            <Option value="laptop">Laptop</Option>
            <Option value="smartphone">Smartphone</Option>
            <Option value="watch">Watch</Option>
          </Select>
          
          <Select placeholder="Order Status" style={{ width: 140 }} bordered={false}>
            <Option value="completed">Completed</Option>
            <Option value="intransit">In Transit</Option>
          </Select>

        </div>
        <div style={{ marginLeft: 'auto' }}>
          <Button type="text" icon={<ReloadOutlined />} style={{ color: '#ff4d4f' }}>
            Reset Filter
          </Button>
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 8, border: '1px solid #f0f0f0' }}>
        <Table 
          columns={columns} 
          dataSource={orders} 
          pagination={false} 
          loading={loading}
          scroll={{ x: 800 }}
          style={{ width: '100%' }}
        />
        <div style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f0f0f0' }}>
          <span style={{ color: '#8c8c8c' }}>Showing {orders.length} items</span>
          <Space>
            <Button size="small" type="default" style={{ width: 32 }}>{'<'}</Button>
            <Button size="small" type="default" style={{ width: 32 }}>{'>'}</Button>
          </Space>
        </div>
      </div>
    </div>
  );
};

export default OrderLists;
