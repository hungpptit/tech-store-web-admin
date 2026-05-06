import React, { useState, useEffect } from 'react';
import { 
  Form, 
  Input, 
  Button, 
  Select, 
  Card, 
  Table, 
  Tag, 
  Space, 
  Typography, 
  Divider, 
  message, 
  Upload, 
  DatePicker,
  Tooltip
} from 'antd';
import { 
  SendOutlined, 
  HistoryOutlined, 
  PictureOutlined, 
  UsergroupAddOutlined, 
  InfoCircleOutlined,
  CalendarOutlined,
  DeleteOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { db, auth } from '../../services/firebase/config';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,
  deleteDoc,
  doc
} from 'firebase/firestore';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { TextArea } = Input;

const CampaignsPage: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [leftWidth, setLeftWidth] = useState(40); // percentage

  useEffect(() => {
    const q = query(collection(db, 'global_announcements'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setHistory(data);
    });
    return () => unsubscribe();
  }, []);

  const handleFinish = async (values: any) => {
    setLoading(true);
    try {
      const announcementData = {
        title: values.title,
        content: values.content,
        imageUrl: values.imageUrl || '',
        type: values.type,
        targetGroup: values.targetGroup,
        adminId: auth.currentUser?.uid || 'unknown',
        scheduledAt: values.scheduledAt ? values.scheduledAt.toDate() : serverTimestamp(),
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'global_announcements'), announcementData);
      message.success('Chiến dịch đã được tạo và gửi thành công!');
      form.resetFields();
    } catch (error) {
      console.error('Error creating campaign:', error);
      message.error('Lỗi khi tạo chiến dịch');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'global_announcements', id));
      message.success('Đã xóa thông báo');
    } catch (error) {
      message.error('Lỗi khi xóa');
    }
  };

  const columns = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      render: (text: string) => <Text strong>{text}</Text>
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={type === 'Promotion' ? 'gold' : 'blue'}>
          {type}
        </Tag>
      )
    },
    {
      title: 'Target',
      dataIndex: 'targetGroup',
      key: 'targetGroup',
      render: (group: string) => (
        <Tag icon={<UsergroupAddOutlined />} color="purple">
          {group}
        </Tag>
      )
    },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (ts: any) => ts ? dayjs(ts.toDate()).format('DD/MM/YYYY HH:mm') : '-'
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Tooltip title="View detail">
            <Button type="text" icon={<EyeOutlined />} />
          </Tooltip>
          <Tooltip title="Delete">
            <Button 
              type="text" 
              danger 
              icon={<DeleteOutlined />} 
              onClick={() => handleDelete(record.id)} 
            />
          </Tooltip>
        </Space>
      )
    }
  ];

  // Resizable logic
  const handleMouseDown = (e: React.MouseEvent) => {
    const startX = e.clientX;
    const startWidth = leftWidth;
    
    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const newWidth = startWidth + (deltaX / window.innerWidth) * 100;
      if (newWidth > 20 && newWidth < 80) {
        setLeftWidth(newWidth);
      }
    };
    
    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div style={{ height: 'calc(100vh - 112px)', display: 'flex', gap: 4 }}>
      {/* Column 1: Create */}
      <div style={{ width: `${leftWidth}%`, minWidth: 300, display: 'flex', flexDirection: 'column' }}>
        <Card 
          title={<Space><SendOutlined style={{ color: '#1890ff' }} /> <Title level={5} style={{ margin: 0 }}>Create New Campaign</Title></Space>}
          bordered={false}
          style={{ height: '100%', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
          bodyStyle={{ overflowY: 'auto' }}
        >
          <Form 
            form={form} 
            layout="vertical" 
            onFinish={handleFinish}
            initialValues={{ type: 'Promotion', targetGroup: 'All' }}
          >
            <Form.Item 
              name="title" 
              label="Campaign Title" 
              rules={[{ required: true, message: 'Please enter title' }]}
            >
              <Input placeholder="e.g. Summer Mega Sale 50%" size="large" />
            </Form.Item>

            <Form.Item 
              name="content" 
              label="Notification Content"
              rules={[{ required: true, message: 'Please enter content' }]}
            >
              <TextArea rows={4} placeholder="Type your message here..." />
            </Form.Item>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="type" label="Category">
                  <Select size="large">
                    <Select.Option value="Promotion">Promotion</Select.Option>
                    <Select.Option value="System">System</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="targetGroup" label="Target Audience">
                  <Select size="large">
                    <Select.Option value="All">All Users</Select.Option>
                    <Select.Option value="Member">Regular Members</Select.Option>
                    <Select.Option value="VIP">VIP Customers</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Form.Item name="imageUrl" label="Banner Image URL">
              <Input 
                prefix={<PictureOutlined style={{ color: '#bfbfbf' }} />} 
                placeholder="https://example.com/banner.jpg" 
                size="large"
              />
            </Form.Item>

            <Form.Item name="scheduledAt" label="Schedule (Optional)">
              <DatePicker 
                showTime 
                style={{ width: '100%' }} 
                size="large" 
                placeholder="Select time to broadcast"
                prefix={<CalendarOutlined />}
              />
            </Form.Item>

            <Divider />

            <Button 
              type="primary" 
              htmlType="submit" 
              icon={<SendOutlined />} 
              loading={loading}
              size="large"
              block
              style={{ height: 48, borderRadius: 8, fontWeight: 600, fontSize: 16 }}
            >
              Broadcast Now
            </Button>
          </Form>
        </Card>
      </div>

      {/* Resize Handle */}
      <div 
        onMouseDown={handleMouseDown}
        style={{ 
          width: 8, 
          cursor: 'col-resize', 
          background: 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'background 0.3s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = '#1890ff44'}
        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
      >
        <div style={{ width: 2, height: 40, background: '#d9d9d9', borderRadius: 1 }} />
      </div>

      {/* Column 2: History */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 400 }}>
        <Card 
          title={<Space><HistoryOutlined style={{ color: '#1890ff' }} /> <Title level={5} style={{ margin: 0 }}>Campaign History</Title></Space>}
          bordered={false}
          style={{ height: '100%', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
          bodyStyle={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
        >
          <Table 
            columns={columns} 
            dataSource={history} 
            rowKey="id"
            pagination={{ pageSize: 10 }}
            scroll={{ y: 'calc(100vh - 280px)' }}
          />
        </Card>
      </div>
    </div>
  );
};

// Import Row/Col from antd for layout
import { Row, Col } from 'antd';

export default CampaignsPage;
