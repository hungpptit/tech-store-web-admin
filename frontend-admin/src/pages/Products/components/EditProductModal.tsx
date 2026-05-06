import React, { useEffect } from 'react';
import {
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  Row,
  Col,
  Space,
  Divider,
  Typography,
} from 'antd';
import {
  InfoCircleOutlined,
  DollarOutlined,
  StockOutlined,
  BgColorsOutlined,
  TagOutlined,
} from '@ant-design/icons';
import { stockService } from '../../../services/stockService';

const { TextArea } = Input;
const { Title, Text } = Typography;

interface EditProductModalProps {
  visible: boolean;
  onCancel: () => void;
  onSave: (values: any) => void;
  product: any;
  loading?: boolean;
}

const EditProductModal: React.FC<EditProductModalProps> = ({
  visible,
  onCancel,
  onSave,
  product,
  loading = false,
}) => {
  const [form] = Form.useForm();
  const [categories, setCategories] = React.useState<any[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await stockService.getCategories();
        setCategories(data);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCategories();
  }, []);

  // Update form values when product changes or modal becomes visible
  useEffect(() => {
    if (visible && product) {
      form.setFieldsValue(product);
    } else if (!visible) {
      form.resetFields();
    }
  }, [product, form, visible]);

  const handleValuesChange = (changedValues: any, allValues: any) => {
    // Calculate final price automatically
    if (changedValues.basePrice !== undefined || changedValues.discountPercentage !== undefined) {
      const basePrice = allValues.basePrice || 0;
      const discount = allValues.discountPercentage || 0;
      const finalPrice = basePrice * (1 - discount / 100);
      form.setFieldsValue({ finalPrice: Number(finalPrice.toFixed(2)) });
    }
  };

  const handleFinish = (values: any) => {
    onSave({ ...product, ...values });
  };

  return (
    <Modal
      title={
        <Space>
          <Title level={4} style={{ margin: 0 }}>
            {product ? 'Edit Product' : 'Add Product'}
          </Title>
          {product && <Text type="secondary">(ID: {product.productId})</Text>}
        </Space>
      }
      open={visible}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={loading}
      width={800}
      centered
      okText="Save Changes"
      cancelText="Cancel"
      destroyOnClose={true}
      bodyStyle={{ padding: '24px' }}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        onValuesChange={handleValuesChange}
        initialValues={{
          discountPercentage: 0,
          isNew: false,
          isBestSeller: false,
          colors: [],
          searchKeywords: [],
        }}
      >
        <Divider orientation="left">
          <Space>
            <InfoCircleOutlined />
            Basic Information
          </Space>
        </Divider>
        <Row gutter={16}>
          <Col span={16}>
            <Form.Item
              name="productName"
              label="Product Name"
              rules={[{ required: true, message: 'Please enter product name' }]}
            >
              <Input placeholder="e.g. iPhone 15 Pro Max" size="large" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="brand"
              label="Brand"
              rules={[{ required: true, message: 'Please enter brand' }]}
            >
              <Input placeholder="e.g. Apple" size="large" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="categoryId"
              label="Category"
              rules={[{ required: true, message: 'Please select category' }]}
            >
              <Select 
                placeholder="Select category" 
                size="large"
                options={categories.map(c => ({ label: c.categoryName, value: c.id }))}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="imageUrl" label="Image URL">
              <Input placeholder="https://example.com/image.png" size="large" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="description" label="Description">
          <TextArea rows={4} placeholder="Product detailed description..." />
        </Form.Item>

        <Divider orientation="left">
          <Space>
            <DollarOutlined />
            Pricing & Inventory
          </Space>
        </Divider>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              name="basePrice"
              label="Base Price ($)"
              rules={[{ required: true, message: 'Required' }]}
            >
              <InputNumber
                style={{ width: '100%' }}
                formatter={(value) => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                size="large"
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="discountPercentage" label="Discount (%)">
              <InputNumber
                min={0}
                max={100}
                style={{ width: '100%' }}
                formatter={(value) => `${value}%`}
                parser={(value) => (value ? value.replace('%', '') : '') as any}
                size="large"
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="finalPrice" label="Final Price ($)">
              <InputNumber
                disabled
                style={{ width: '100%', backgroundColor: '#f5f5f5', color: '#52c41a', fontWeight: 'bold' }}
                formatter={(value) => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                size="large"
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              name="stockQuantity"
              label="Stock Quantity"
              rules={[{ required: true, message: 'Required' }]}
            >
              <InputNumber min={0} style={{ width: '100%' }} size="large" prefix={<StockOutlined />} />
            </Form.Item>
          </Col>
          <Col span={8} style={{ display: 'flex', alignItems: 'center', paddingTop: '8px' }}>
            <Form.Item name="isNew" label="New Arrival" valuePropName="checked">
              <Switch checkedChildren="Yes" unCheckedChildren="No" />
            </Form.Item>
          </Col>
          <Col span={8} style={{ display: 'flex', alignItems: 'center', paddingTop: '8px' }}>
            <Form.Item name="isBestSeller" label="Best Seller" valuePropName="checked">
              <Switch checkedChildren="Yes" unCheckedChildren="No" />
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation="left">
          <Space>
            <BgColorsOutlined />
            Attributes & Search
          </Space>
        </Divider>
        <Form.Item name="colors" label="Colors (HEX or Name)">
          <Select
            mode="tags"
            style={{ width: '100%' }}
            placeholder="Add colors (e.g. #FFFFFF, Space Gray)"
            size="large"
            tokenSeparators={[',']}
          />
        </Form.Item>

        <Form.Item name="searchKeywords" label="Search Keywords">
          <Select
            mode="tags"
            style={{ width: '100%' }}
            placeholder="Add keywords for search optimization"
            size="large"
            tokenSeparators={[',']}
            suffixIcon={<TagOutlined />}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default EditProductModal;
