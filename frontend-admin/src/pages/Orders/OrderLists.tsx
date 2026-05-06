import React, { useEffect, useState } from 'react';
import { Typography, Table, Tag, Space, Button, DatePicker, Popover, Checkbox, Select, message } from 'antd';
import { FilterOutlined, ReloadOutlined, DownOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import axios from 'axios';
import dayjs, { Dayjs } from 'dayjs';



const { Title } = Typography;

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

interface OrderTypeContent {
  key: string;
  orderId: string;
  userId: string;
  customerName?: string; 
  orderDate: string; // Original date from API
  status: 'Packing' | 'Picked' | 'In Transit' | 'Delivered' | 'Completed';
  items: OrderItem[];
  summary: OrderSummary;
  shippingAddress: {
    fullAddress: string;
    nickname?: string;
  };
  paymentMethod: string;
  trackingHistory?: any[]; 
  type?: string; 
}

const ORDER_TYPES = ['Screen', 'Laptop', 'Smartphone', 'Watch'];
const ORDER_STATUSES = ['Packing', 'Picked', 'In Transit', 'Delivered', 'Completed'];

const OrderLists: React.FC = () => {
  const [orders, setOrders] = useState<OrderTypeContent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [typePopoverOpen, setTypePopoverOpen] = useState(false);
  const [statusPopoverOpen, setStatusPopoverOpen] = useState(false);
  const [selectedOrderTypes, setSelectedOrderTypes] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/orders');
      setOrders(response.data.map((p: any) => ({ ...p, key: p.orderId })));
    } catch (error) {
      console.error("Error fetching orders: ", error);
      message.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await axios.put(`http://localhost:5000/api/orders/${orderId}/status`, { status: newStatus });
      message.success(`Status updated and notification sent for order ${orderId}`);
      fetchOrders(); // Refresh list
    } catch (error) {
      console.error("Error updating status: ", error);
      message.error('Failed to update status');
    }
  };

  const columns: ColumnsType<OrderTypeContent> = [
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
      render: (address: any) => <span style={{ color: '#595959' }}>{address?.fullAddress || ''}</span>,
    },
    {
      title: 'DATE',
      dataIndex: 'orderDate',
      key: 'orderDate',
      render: (date: string) => date ? dayjs(date).format('DD MMM YYYY') : '',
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
      render: (status: string, record: OrderTypeContent) => {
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
          <Select
            value={status}
            onChange={(value) => handleStatusChange(record.orderId, value)}
            bordered={false}
            style={{ 
              background: color, 
              color: textColor, 
              borderRadius: 12, 
              minWidth: 120,
              textAlign: 'center',
              fontWeight: 500
            }}
            dropdownStyle={{ borderRadius: 8 }}
          >
            {ORDER_STATUSES.map(s => (
              <Select.Option key={s} value={s}>
                {s}
              </Select.Option>
            ))}
          </Select>
        );
      },
    },
  ];

  const handleOrderTypeSelect = (type: string) => {
    setSelectedOrderTypes((prev: string[]) =>
      prev.includes(type) ? prev.filter((t: string) => t !== type) : [...prev, type]
    );
  };

  const handleStatusSelect = (status: string) => {
    setSelectedStatuses((prev: string[]) =>
      prev.includes(status) ? prev.filter((s: string) => s !== status) : [...prev, status]
    );
  };

  const handleResetFilters = () => {
    setSelectedOrderTypes([]);
    setSelectedStatuses([]);
    setSelectedDate(null);
  };

  const filteredOrders = orders.filter((order) => {
    const matchesType = selectedOrderTypes.length === 0 || selectedOrderTypes.includes(order.type || '');
    const matchesStatus = selectedStatuses.length === 0 || selectedStatuses.includes(order.status || '');
    const matchesDate = !selectedDate || dayjs(order.orderDate).isSame(selectedDate, 'day');
    return matchesType && matchesStatus && matchesDate;
  });

  const typePopoverContent = (
    <div style={{ width: 200, padding: '8px 4px' }}>
      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 12 }}>Order Type</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
        {ORDER_TYPES.map(type => (
          <div key={type} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13 }}>{type}</span>
            <Checkbox 
              checked={selectedOrderTypes.includes(type)} 
              onChange={() => handleOrderTypeSelect(type)}
            />
          </div>
        ))}
      </div>
      <Button type="link" size="small" danger onClick={() => setSelectedOrderTypes([])} style={{ padding: 0 }}>
        Reset
      </Button>
    </div>
  );

  const statusPopoverContent = (
    <div style={{ width: 200, padding: '8px 4px' }}>
      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 12 }}>Order Status</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
        {ORDER_STATUSES.map(status => (
          <div key={status} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13 }}>{status}</span>
            <Checkbox 
              checked={selectedStatuses.includes(status)} 
              onChange={() => handleStatusSelect(status)}
            />
          </div>
        ))}
      </div>
      <Button type="link" size="small" danger onClick={() => setSelectedStatuses([])} style={{ padding: 0 }}>
        Reset
      </Button>
    </div>
  );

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
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Space size={16} style={{ marginRight: 8 }}>
            <FilterOutlined style={{ fontSize: 18 }} />
            <span style={{ fontWeight: 600 }}>Filter By</span>
          </Space>
          
          <DatePicker 
            placeholder="Date" 
            style={{ width: 130, border: 'none' }} 
            value={selectedDate}
            onChange={(date) => setSelectedDate(date)}
          />
          
          <Popover 
            content={typePopoverContent} 
            trigger="click" 
            open={typePopoverOpen}
            onOpenChange={setTypePopoverOpen}
            placement="bottomLeft"
          >
            <Button
              style={{ width: 130, border: 'none', background: '#fff', borderRadius: 6, boxShadow: 'none', fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <span style={{ color: selectedOrderTypes.length > 0 ? '#1890ff' : 'inherit', fontSize: 13 }}>
                {selectedOrderTypes.length > 0 ? `Type (${selectedOrderTypes.length})` : 'Order Type'}
              </span>
              <DownOutlined style={{ fontSize: 10, color: '#8c8c8c' }} />
            </Button>
          </Popover>

          <Popover 
            content={statusPopoverContent} 
            trigger="click" 
            open={statusPopoverOpen}
            onOpenChange={setStatusPopoverOpen}
            placement="bottomLeft"
          >
            <Button
              style={{ width: 130, border: 'none', background: '#fff', borderRadius: 6, boxShadow: 'none', fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <span style={{ color: selectedStatuses.length > 0 ? '#1890ff' : 'inherit', fontSize: 13 }}>
                {selectedStatuses.length > 0 ? `Status (${selectedStatuses.length})` : 'Order Status'}
              </span>
              <DownOutlined style={{ fontSize: 10, color: '#8c8c8c' }} />
            </Button>
          </Popover>

        </div>
        <div style={{ marginLeft: 'auto' }}>
          <Button 
            type="text" 
            icon={<ReloadOutlined />} 
            style={{ color: '#ff4d4f', fontWeight: 500 }}
            onClick={handleResetFilters}
          >
            Reset Filter
          </Button>
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 8, border: '1px solid #f0f0f0' }}>
        <Table 
          columns={columns} 
          dataSource={filteredOrders} 
          pagination={false} 
          loading={loading}
          scroll={{ x: 800 }}
          style={{ width: '100%' }}
        />
        <div style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f0f0f0' }}>
          <span style={{ color: '#8c8c8c' }}>Showing {filteredOrders.length} items</span>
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
