import React, { useState, useEffect } from 'react';
import { Layout, Menu, Input, Badge, Avatar, Select, Dropdown, Space, Button, message } from 'antd';
import {
  DashboardOutlined,
  AppstoreOutlined,
  InboxOutlined,
  UnorderedListOutlined,
  StockOutlined,
  TeamOutlined,
  TableOutlined,
  SettingOutlined,
  LogoutOutlined,
  BellOutlined,
  SearchOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SoundOutlined
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { authService } from '../../services/authService';
import { auth } from '../../services/firebase/config';

const { Header, Sider, Content } = Layout;

const AdminLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(auth.currentUser);

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChange((u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await authService.logout();
      message.success('Đã đăng xuất thành công');
      navigate('/login');
    } catch (error) {
      message.error('Lỗi khi đăng xuất');
    }
  };

  const menuItems = [
    { key: '/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
    { key: '/products', icon: <AppstoreOutlined />, label: 'Products' },
    { key: '/inbox', icon: <InboxOutlined />, label: 'Inbox' },
    { key: '/orders', icon: <UnorderedListOutlined />, label: 'Order Lists' },
    { key: '/stock', icon: <StockOutlined />, label: 'Product Stock' },
    { key: '/notifications', icon: <SoundOutlined />, label: 'Campaigns' },
    { type: 'divider' as const },
    { type: 'group' as const, label: 'PAGES' },
    { key: '/team', icon: <TeamOutlined />, label: 'Team' },
    { key: '/table', icon: <TableOutlined />, label: 'Table' },
    { type: 'divider' as const },
    { key: '/settings', icon: <SettingOutlined />, label: 'Settings' },
    { 
      key: 'logout-menu', 
      icon: <LogoutOutlined />, 
      label: 'Logout',
      onClick: handleLogout
    },
  ];

  return (
    <Layout style={{ height: '100vh', overflow: 'hidden' }}>
      <Sider 
        trigger={null} 
        collapsible 
        collapsed={collapsed}
        theme="light"
        width={250}
        style={{ 
          borderRight: '1px solid #f0f0f0',
          height: '100vh',
          position: 'sticky',
          left: 0,
          top: 0,
          bottom: 0,
          overflow: 'auto'
        }}
      >
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 'bold', color: '#1890ff' }}>
          {collapsed ? 'TS' : 'TechStore'}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          onClick={({ key }) => {
            if (key !== 'logout-menu') {
              navigate(key);
            }
          }}
          items={menuItems}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Header style={{ padding: '0 24px', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f0f0f0', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{ fontSize: '16px', width: 64, height: 64, marginLeft: -24 }}
            />
            <Input 
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />} 
              placeholder="Search" 
              style={{ width: 300, borderRadius: 20, background: '#f5f5f5', border: 'none' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Badge count={6} size="small">
              <BellOutlined style={{ fontSize: 20, cursor: 'pointer', color: '#1890ff' }} />
            </Badge>
            <Select defaultValue="en" variant="borderless" style={{ width: 100 }}>
              <Select.Option value="en">
                 🇬🇧 English
              </Select.Option>
              <Select.Option value="vi">
                 🇻🇳 Tiếng Việt
              </Select.Option>
            </Select>
            <Dropdown 
              menu={{ 
                items: [
                  { key: 'profile', label: 'Profile' }, 
                  { key: 'logout', label: 'Logout', onClick: handleLogout }
                ] 
              }} 
              placement="bottomRight"
            >
              <Space style={{ cursor: 'pointer' }}>
                <Avatar src={user?.photoURL || `https://api.dicebear.com/7.x/miniavs/svg?seed=${user?.uid || '8'}`} />
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.2' }}>
                  <span style={{ fontWeight: 600, fontSize: 13 }}>{user?.displayName || user?.email?.split('@')[0] || 'Admin'}</span>
                  <span style={{ fontSize: 11, color: '#8c8c8c' }}>Admin</span>
                </div>
              </Space>
            </Dropdown>
          </div>
        </Header>
        <Content style={{ 
          margin: 0, 
          overflowY: 'auto', 
          background: '#f0f2f5',
          padding: '24px'
        }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
