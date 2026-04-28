import React, { useState } from 'react';
import { 
  Layout, 
  Menu, 
  Input, 
  Button, 
  List, 
  Checkbox, 
  Typography, 
  Space, 
  Tooltip,
  Avatar
} from 'antd';
import { 
  PlusOutlined, 
  InboxOutlined, 
  StarOutlined, 
  StarFilled,
  SendOutlined, 
  FileOutlined, 
  WarningOutlined, 
  InfoCircleOutlined,
  DeleteOutlined, 
  ContainerOutlined,
  SearchOutlined,
  LeftOutlined,
  RightOutlined,
  MailOutlined,
  PrinterOutlined,
  MoreOutlined,
  AudioOutlined,
  PaperClipOutlined,
  PictureOutlined
} from '@ant-design/icons';

const { Sider, Content } = Layout;
const { Text, Title } = Typography;

interface Message {
  id: string;
  text: string;
  time: string;
  isSender: boolean;
}

interface EmailItem {
  id: string;
  sender: string;
  subject: string;
  preview: string;
  time: string;
  isStarred: boolean;
  isRead: boolean;
  messages?: Message[];
}

const initialEmails: EmailItem[] = [
  { 
    id: '1', 
    sender: 'Han Dao', 
    subject: 'Application Status', 
    preview: 'Our Bachelor of Commerce program is ACBSP-accredited.', 
    time: '8:38 AM', 
    isStarred: false, 
    isRead: true,
    messages: [
      { id: 'm1', text: 'It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout. The point of using Lorem Ipsum is that it has a more-or-less normal distribution of letters.', time: '6:30 pm', isSender: false },
      { id: 'm2', text: 'There are many variations of passages of Lorem Ipsum available, but the majority have suffered alteration in some form, by injected humour.', time: '6:34 pm', isSender: true },
      { id: 'm3', text: 'The point of using Lorem Ipsum is that it has a more-or-less normal distribution of letters, as opposed to using \'Content here, content here\', making it look like readable English. Many desktop publishing packages and web page editors now use Lorem Ipsum as their default. Contrary to popular belief, Lorem Ipsum is not simply random text is the model text for your company.', time: '6:38 pm', isSender: false },
    ]
  },
  { id: '2', sender: 'Xuan Dao', subject: 'Marketing Proposal', preview: 'Get Best Advertiser In Your Side Pocket', time: '8:13 AM', isStarred: false, isRead: false },
  { id: '3', sender: 'Do Khoa', subject: 'Vacation Inquiry', preview: 'Vacation Home Rental Success', time: '7:52 AM', isStarred: false, isRead: true },
  { id: '4', sender: 'To Han', subject: 'Free Classifieds', preview: 'Free Classifieds Using Them To Promote Your Stuff Online', time: '7:52 AM', isStarred: true, isRead: true },
  { id: '5', sender: 'Hong Nhun', subject: 'Brand Potential', preview: 'Enhance Your Brand Potential With Giant Advertising Blimps', time: '4:13 PM', isStarred: false, isRead: false },
  { id: '6', sender: 'Kim Yen', subject: 'Optimism', preview: 'Always Look On The Bright Side Of Life', time: '3:52 PM', isStarred: false, isRead: true },
  { id: '7', sender: 'Kim Thoa', subject: 'Curling Irons', preview: 'Curling Irons Are As Individual As The Women Who Use Them', time: '2:30 PM', isStarred: true, isRead: true },
  { id: '8', sender: 'Kim Xuan', subject: 'Program Details', preview: 'Our Bachelor of Commerce program is ACBSP-accredited.', time: '8:38 AM', isStarred: false, isRead: true },
  { id: '9', sender: 'Xuan Mai', subject: 'Advertising', preview: 'Get Best Advertiser In Your Side Pocket', time: '8:13 AM', isStarred: false, isRead: true },
  { id: '10', sender: 'Le Thu', subject: 'Classifieds Promo', preview: 'Free Classifieds Using Them To Promote Your Stuff Online', time: '7:52 AM', isStarred: true, isRead: false },
  { id: '11', sender: 'My Phung', subject: 'Advertising Blimps', preview: 'Enhance Your Brand Potential With Giant Advertising Blimps', time: '4:13 PM', isStarred: false, isRead: true },
  { id: '12', sender: 'Mai Van Manh', subject: 'Rental Success', preview: 'Vacation Home Rental Success', time: '7:52 AM', isStarred: false, isRead: true },
];

const InboxPage: React.FC = () => {
  const [emails, setEmails] = useState(initialEmails);
  const [selectedFolder, setSelectedFolder] = useState('inbox');
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);

  const toggleStar = (id: string) => {
    setEmails(emails.map(email => 
      email.id === id ? { ...email, isStarred: !email.isStarred } : email
    ));
  };

  const folderItems = [
    { key: 'inbox', icon: <InboxOutlined />, label: 'Inbox', count: 1253 },
    { key: 'starred', icon: <StarOutlined />, label: 'Starred', count: 245 },
    { key: 'sent', icon: <SendOutlined />, label: 'Sent', count: 24532 },
    { key: 'draft', icon: <FileOutlined />, label: 'Draft', count: 9 },
    { key: 'spam', icon: <WarningOutlined />, label: 'Spam', count: 14 },
    { key: 'important', icon: <MailOutlined />, label: 'Important', count: 18 },
    { key: 'bin', icon: <DeleteOutlined />, label: 'Bin', count: 9 },
  ];

  const getFilteredEmails = () => {
    switch (selectedFolder) {
      case 'starred':
        return emails.filter(email => email.isStarred);
      case 'sent':
      case 'draft':
      case 'spam':
      case 'bin':
        return emails.slice(0, 3);
      default:
        return emails;
    }
  };

  const filteredEmails = getFilteredEmails();
  const selectedEmail = emails.find(e => e.id === selectedEmailId);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Title level={2} style={{ margin: 0, marginBottom: 12 }}>Inbox</Title>
      
      <Layout style={{ background: 'transparent', height: '100%' }}>
        <Sider width={280} style={{ background: '#fff', borderRadius: 12, marginRight: 24, padding: '24px 0' }} className="inbox-sider">
          <div style={{ padding: '0 24px 24px' }}>
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              block 
              size="large"
              style={{ background: '#202224', border: 'none', height: 48, borderRadius: 8, fontSize: 16, fontWeight: 600 }}
            >
              Compose
            </Button>
          </div>
          
          <div style={{ padding: '0 24px 8px' }}>
            <Text type="secondary" style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.05em' }}>MY EMAIL</Text>
          </div>
          
          <Menu
            mode="inline"
            selectedKeys={[selectedFolder]}
            onSelect={({ key }) => setSelectedFolder(key)}
            style={{ borderRight: 0 }}
            items={folderItems.map(item => ({
              key: item.key,
              icon: item.icon,
              label: (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span style={{ fontSize: 14 }}>{item.label}</span>
                  <Text type="secondary" style={{ fontSize: 12 }}>{item.count.toLocaleString()}</Text>
                </div>
              )
            }))}
          />
        </Sider>

        <Content style={{ background: '#fff', borderRadius: 12, display: 'flex', flexDirection: 'column', border: '1px solid #f0f0f0', overflow: 'hidden' }}>
          {!selectedEmailId ? (
            <>
              {/* Action Bar */}
              <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
                <Input 
                  prefix={<SearchOutlined style={{ color: '#8c8c8c' }} />} 
                  placeholder="Search mail" 
                  style={{ width: 300, background: '#f5f6f8', border: 'none', borderRadius: 8 }}
                />
                <Space size={16}>
                  <Tooltip title="Archive">
                    <Button type="text" icon={<ContainerOutlined style={{ fontSize: 16 }} />} />
                  </Tooltip>
                  <Tooltip title="Spam">
                    <Button type="text" icon={<InfoCircleOutlined style={{ fontSize: 16 }} />} />
                  </Tooltip>
                  <Tooltip title="Delete">
                    <Button type="text" icon={<DeleteOutlined style={{ fontSize: 16 }} />} />
                  </Tooltip>
                </Space>
              </div>

              {/* Email List */}
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <List
                  dataSource={filteredEmails}
                  renderItem={(item) => (
                    <List.Item 
                      style={{ 
                        padding: '12px 24px', 
                        cursor: 'pointer',
                        background: item.isRead ? '#fff' : '#f9fafb',
                        borderBottom: '1px solid #f0f0f0'
                      }}
                      className="email-item-hover"
                      onClick={() => setSelectedEmailId(item.id)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                        <div onClick={(e) => e.stopPropagation()}>
                          <Checkbox style={{ marginRight: 16 }} />
                        </div>
                        <div 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleStar(item.id);
                          }} 
                          style={{ marginRight: 16, cursor: 'pointer' }}
                        >
                          {item.isStarred ? 
                            <StarFilled style={{ color: '#faad14', fontSize: 18 }} /> : 
                            <StarOutlined style={{ color: '#d9d9d9', fontSize: 18 }} />
                          }
                        </div>
                        <div style={{ width: 140, marginRight: 24 }}>
                          <Text style={{ fontWeight: item.isRead ? 400 : 700, fontSize: 14 }}>{item.sender}</Text>
                        </div>
                        <div style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <Text style={{ fontWeight: item.isRead ? 400 : 600, fontSize: 14 }}>{item.subject} - </Text>
                          <Text type="secondary" style={{ fontSize: 14 }}>{item.preview}</Text>
                        </div>
                        <div style={{ width: 80, textAlign: 'right' }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>{item.time}</Text>
                        </div>
                      </div>
                    </List.Item>
                  )}
                />
              </div>

              {/* Pagination Footer */}
              <div style={{ padding: '12px 24px', borderTop: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
                <Text type="secondary" style={{ fontSize: 13 }}>Showing 1-12 of 1,253</Text>
                <Space>
                  <Button size="small" icon={<LeftOutlined />} style={{ borderRadius: 6 }} />
                  <Button size="small" icon={<RightOutlined />} style={{ borderRadius: 6 }} />
                </Space>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              {/* Message Header */}
              <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <Button 
                    type="text" 
                    icon={<LeftOutlined style={{ fontSize: 14 }} />} 
                    onClick={() => setSelectedEmailId(null)} 
                    style={{ background: '#f5f6f8', borderRadius: 8, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  />
                  <Text style={{ fontWeight: 700, fontSize: 18 }}>{selectedEmail?.sender}</Text>
                </div>
                <Space size={12}>
                  <Button type="text" icon={<PrinterOutlined style={{ fontSize: 18 }} />} style={{ background: '#f5f6f8', borderRadius: 8 }} />
                  <Button 
                    type="text" 
                    icon={selectedEmail?.isStarred ? <StarFilled style={{ color: '#faad14', fontSize: 18 }} /> : <StarOutlined style={{ fontSize: 18 }} />} 
                    style={{ background: '#f5f6f8', borderRadius: 8 }} 
                  />
                  <Button type="text" icon={<DeleteOutlined style={{ fontSize: 18 }} />} style={{ background: '#f5f6f8', borderRadius: 8 }} />
                </Space>
              </div>

              {/* Message Content Area */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#fff' }}>
                <div style={{ maxWidth: '850px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 32 }}>
                  {selectedEmail?.messages?.map((msg) => (
                    <div 
                      key={msg.id} 
                      style={{ 
                        display: 'flex', 
                        flexDirection: msg.isSender ? 'row-reverse' : 'row', 
                        alignItems: 'flex-start',
                        gap: 12
                      }}
                    >
                      {!msg.isSender && <Avatar size={40} style={{ background: '#d9d9d9', flexShrink: 0 }} src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${msg.id}`} />}
                      <div 
                        style={{ 
                          maxWidth: '70%', 
                          background: msg.isSender ? '#4a85f6' : '#f1f2f4', 
                          color: msg.isSender ? '#fff' : '#202224',
                          padding: '16px 24px',
                          borderRadius: 16,
                          position: 'relative',
                          borderTopLeftRadius: !msg.isSender ? 0 : 16,
                          borderTopRightRadius: msg.isSender ? 0 : 16,
                        }}
                      >
                        <Text style={{ color: 'inherit', fontSize: 14, lineHeight: '1.6', display: 'block' }}>
                          {msg.text}
                        </Text>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, marginTop: 8 }}>
                          <Text style={{ color: 'inherit', fontSize: 11, opacity: 0.7 }}>{msg.time}</Text>
                          <MoreOutlined style={{ cursor: 'pointer', opacity: 0.7 }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Action Bar */}
              <div style={{ padding: '16px 24px', borderTop: '1px solid #f0f0f0', flexShrink: 0 }}>
                <div style={{ background: '#f1f2f4', borderRadius: 12, display: 'flex', alignItems: 'center', padding: '8px 16px', gap: 12 }}>
                  <AudioOutlined style={{ fontSize: 20, color: '#8c8c8c', cursor: 'pointer' }} />
                  <Input 
                    placeholder="Write massage" 
                    bordered={false} 
                    style={{ flex: 1, background: 'transparent' }}
                  />
                  <Space size={16}>
                    <PaperClipOutlined style={{ fontSize: 20, color: '#8c8c8c', cursor: 'pointer' }} />
                    <PictureOutlined style={{ fontSize: 20, color: '#8c8c8c', cursor: 'pointer' }} />
                    <Button 
                      type="primary" 
                      icon={<SendOutlined />} 
                      style={{ borderRadius: 8, height: 40, width: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}
                    >
                      Send
                    </Button>
                  </Space>
                </div>
              </div>
            </div>
          )}
        </Content>
      </Layout>
    </div>
  );
};

export default InboxPage;
