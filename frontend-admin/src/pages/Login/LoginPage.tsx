import React, { useState } from 'react';
import { Form, Input, Button, Checkbox, Typography, Divider, message, Card } from 'antd';
import { UserOutlined, LockOutlined, GoogleOutlined } from '@ant-design/icons';
import { authService } from '../../services/authService';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      await authService.loginWithEmail(values.email, values.password);
      message.success('Đăng nhập thành công!');
      navigate('/');
    } catch (error: any) {
      console.error(error);
      message.error(error.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      await authService.loginWithGoogle();
      message.success('Đăng nhập Google thành công!');
      navigate('/');
    } catch (error: any) {
      console.error(error);
      message.error(error.message || 'Đăng nhập Google thất bại.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div style={{ 
      height: '100vh', 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center',
      background: '#f0f2f5', // Màu nền nhẹ nhàng
      backgroundImage: 'radial-gradient(circle at 2% 10%, rgba(130, 173, 219, 0.05) 0%, rgba(130, 173, 219, 0.05) 50%,rgba(0, 0, 0,0) 50%, rgba(0, 0, 0,0) 100%),radial-gradient(circle at 98% 90%, rgba(202, 162, 235, 0.05) 0%, rgba(202, 162, 235, 0.05) 50%,rgba(0, 0, 0,0) 50%, rgba(0, 0, 0,0) 100%),linear-gradient(90deg, rgb(255,255,255),rgb(255,255,255))',
    }}>
      <Card 
        style={{ 
          width: 450, 
          borderRadius: 16, 
          boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
          border: 'none'
        }}
        bodyStyle={{ padding: '40px' }}
      >
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ 
            width: 60, 
            height: 60, 
            background: '#202224', 
            borderRadius: 12, 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            margin: '0 auto 16px',
            color: '#fff',
            fontSize: 24,
            fontWeight: 'bold'
          }}>
            T
          </div>
          <Title level={2} style={{ margin: 0, fontWeight: 700 }}>Tech Store Admin</Title>
          <Text type="secondary">Chào mừng bạn trở lại! Vui lòng đăng nhập.</Text>
        </div>

        <Form
          name="login_form"
          initialValues={{ remember: true }}
          onFinish={onFinish}
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="email"
            rules={[{ required: true, message: 'Vui lòng nhập Email!' }, { type: 'email', message: 'Email không hợp lệ!' }]}
          >
            <Input 
              prefix={<UserOutlined style={{ color: '#bfbfbf' }} />} 
              placeholder="Email" 
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Vui lòng nhập Mật khẩu!' }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="Mật khẩu"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox>Ghi nhớ</Checkbox>
              </Form.Item>
              <a href="" style={{ color: '#4a85f6' }}>Quên mật khẩu?</a>
            </div>
          </Form.Item>

          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={loading} 
              block 
              style={{ 
                height: 48, 
                borderRadius: 8, 
                background: '#202224', 
                borderColor: '#202224',
                fontWeight: 600,
                fontSize: 16
              }}
            >
              Đăng nhập
            </Button>
          </Form.Item>
        </Form>

        <Divider style={{ margin: '24px 0' }}>hoặc</Divider>

        <Button 
          icon={<GoogleOutlined />} 
          block 
          size="large"
          loading={googleLoading}
          onClick={handleGoogleLogin}
          style={{ 
            borderRadius: 8, 
            height: 48, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            fontWeight: 500
          }}
        >
          Tiếp tục với Google
        </Button>

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <Text type="secondary">Chưa có tài khoản? </Text>
          <a href="" style={{ color: '#4a85f6' }}>Liên hệ quản trị viên</a>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
