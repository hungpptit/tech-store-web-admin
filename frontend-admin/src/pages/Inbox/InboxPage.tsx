import React, { useState, useEffect } from 'react';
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
  Avatar,
  Badge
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
  TagOutlined,
  AudioOutlined,
  PaperClipOutlined,
  PictureOutlined
} from '@ant-design/icons';
import { chatService, ChatRoom, ChatMessage } from '../../services/chatService';
import dayjs from 'dayjs';

const { Sider, Content } = Layout;
const { Text, Title } = Typography;



const InboxPage: React.FC = () => {
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [selectedFolder, setSelectedFolder] = useState('inbox');
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Lắng nghe danh sách phòng chat
  useEffect(() => {
    const unsubscribe = chatService.getRooms((data) => {
      setRooms(data);
    });
    return () => unsubscribe();
  }, []);

  // Lắng nghe tin nhắn khi chọn phòng
  useEffect(() => {
    if (selectedRoomId) {
      const unsubscribe = chatService.getMessages(selectedRoomId, (data) => {
        setMessages(data);
      });
      chatService.markAsRead(selectedRoomId);
      return () => unsubscribe();
    } else {
      setMessages([]);
    }
  }, [selectedRoomId]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || !selectedRoomId || isSending) return;

    try {
      setIsSending(true);
      const text = inputText;
      setInputText(''); // Clear input ngay lập tức để UX mượt
      await chatService.sendMessage(selectedRoomId, text);
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setIsSending(false);
    }
  };

  const folderItems = [
    { key: 'inbox', icon: <InboxOutlined />, label: 'Inbox', count: rooms.reduce((acc, r) => acc + r.adminUnreadCount, 0) },
    { key: 'starred', icon: <StarOutlined />, label: 'Starred', count: rooms.filter(r => r.isStarredByAdmin).length },
    { key: 'sent', icon: <SendOutlined />, label: 'Sent', count: 0 },
    { key: 'draft', icon: <FileOutlined />, label: 'Draft', count: 0 },
    { key: 'spam', icon: <WarningOutlined />, label: 'Spam', count: rooms.filter(r => r.isSpamByAdmin).length },
    { key: 'important', icon: <MailOutlined />, label: 'Important', count: rooms.filter(r => r.isImportByAdmin).length },
    { key: 'bin', icon: <DeleteOutlined />, label: 'Bin', count: rooms.filter(r => r.isDeletedByAdmin).length },
  ];

  const selectedRoom = rooms.find(r => r.userId === selectedRoomId);

  const formatTime = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return dayjs(date).format('h:mm A');
  };

  const filteredRooms = rooms.filter(room => {
    if (selectedFolder === 'inbox') return !room.isSpamByAdmin && !room.isDeletedByAdmin;
    if (selectedFolder === 'starred') return !!room.isStarredByAdmin && !room.isDeletedByAdmin;
    if (selectedFolder === 'spam') return !!room.isSpamByAdmin && !room.isDeletedByAdmin;
    if (selectedFolder === 'important') return !!room.isImportByAdmin && !room.isDeletedByAdmin;
    if (selectedFolder === 'bin') return !!room.isDeletedByAdmin;
    return true;
  });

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
          {!selectedRoomId ? (
            <>
              {/* Action Bar */}
              <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
                <Input 
                  prefix={<SearchOutlined style={{ color: '#8c8c8c' }} />} 
                  placeholder="Search messages" 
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
                  dataSource={filteredRooms}
                  renderItem={(item) => (
                    <List.Item 
                      style={{ 
                        padding: '12px 24px', 
                        cursor: 'pointer',
                        background: item.adminUnreadCount > 0 ? '#f9fafb' : '#fff',
                        borderBottom: '1px solid #f0f0f0'
                      }}
                      className="email-item-hover"
                      onClick={() => setSelectedRoomId(item.userId)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                        <div onClick={(e) => e.stopPropagation()}>
                          <Checkbox style={{ marginRight: 16 }} />
                        </div>
                        <div style={{ marginRight: 16, cursor: 'pointer' }}>
                          {item.isStarredByAdmin ? (
                            <StarFilled style={{ color: '#fadb14', fontSize: 18 }} />
                          ) : (
                            <StarOutlined style={{ color: '#d9d9d9', fontSize: 18 }} />
                          )}
                        </div>
                        <div style={{ width: 160, marginRight: 24, display: 'flex', alignItems: 'center', gap: 16 }}>
                          <Badge count={item.adminUnreadCount} overflowCount={99}>
                            <Avatar src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${item.userId}`} />
                          </Badge>
                          <Text style={{ fontWeight: item.adminUnreadCount > 0 ? 700 : 400, fontSize: 14 }}>{item.userName}</Text>
                        </div>
                        <div style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <Text style={{ fontWeight: item.adminUnreadCount > 0 ? 600 : 400, fontSize: 14 }}>{item.lastMessage}</Text>
                        </div>
                        <div style={{ width: 80, textAlign: 'right' }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>{formatTime(item.updatedAt)}</Text>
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
                    onClick={() => setSelectedRoomId(null)} 
                    style={{ background: '#f5f6f8', borderRadius: 8, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  />
                  <Text style={{ fontWeight: 700, fontSize: 18 }}>{selectedRoom?.userName}</Text>
                </div>
                <Space size={12}>
                  <Tooltip title="Mark as spam">
                    <Button 
                      type="text" 
                      icon={<InfoCircleOutlined style={{ fontSize: 18, color: selectedRoom?.isSpamByAdmin ? '#faad14' : 'inherit' }} />} 
                      style={{ background: '#f5f6f8', borderRadius: 8 }} 
                      onClick={() => {
                        if (selectedRoomId) {
                          chatService.updateRoomStatus(selectedRoomId, { isSpamByAdmin: !selectedRoom?.isSpamByAdmin });
                          if (!selectedRoom?.isSpamByAdmin) {
                            setSelectedRoomId(null); // Quay lại inbox sau khi đánh dấu spam
                          }
                        }
                      }}
                    />
                  </Tooltip>
                  <Tooltip title="Mark as important">
                    <Button 
                      type="text" 
                      icon={<TagOutlined style={{ fontSize: 18, color: selectedRoom?.isImportByAdmin ? '#fadb14' : 'inherit' }} />} 
                      style={{ background: '#f5f6f8', borderRadius: 8 }} 
                      onClick={() => selectedRoomId && chatService.updateRoomStatus(selectedRoomId, { isImportByAdmin: !selectedRoom?.isImportByAdmin })}
                    />
                  </Tooltip>
                  <Tooltip title="Star">
                    <Button 
                      type="text" 
                      icon={selectedRoom?.isStarredByAdmin ? <StarFilled style={{ fontSize: 18, color: '#fadb14' }} /> : <StarOutlined style={{ fontSize: 18 }} />} 
                      style={{ background: '#f5f6f8', borderRadius: 8 }} 
                      onClick={() => selectedRoomId && chatService.updateRoomStatus(selectedRoomId, { isStarredByAdmin: !selectedRoom?.isStarredByAdmin })}
                    />
                  </Tooltip>
                  <Tooltip title="Delete">
                    <Button 
                      type="text" 
                      icon={<DeleteOutlined style={{ fontSize: 18, color: selectedRoom?.isDeletedByAdmin ? '#ff4d4f' : 'inherit' }} />} 
                      style={{ background: '#f5f6f8', borderRadius: 8 }} 
                      onClick={() => {
                        if (selectedRoomId) {
                          chatService.updateRoomStatus(selectedRoomId, { isDeletedByAdmin: !selectedRoom?.isDeletedByAdmin });
                          if (!selectedRoom?.isDeletedByAdmin) {
                            setSelectedRoomId(null); // Quay lại inbox sau khi xóa
                          }
                        }
                      }}
                    />
                  </Tooltip>
                </Space>
              </div>

              {/* Message Content Area */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#fff' }}>
                <div style={{ maxWidth: '850px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {messages.map((msg) => {
                    const isSender = msg.senderId === 'admin';
                    return (
                      <div 
                        key={msg.id} 
                        style={{ 
                          display: 'flex', 
                          flexDirection: isSender ? 'row-reverse' : 'row', 
                          alignItems: 'flex-start',
                          gap: 12
                        }}
                      >
                        {!isSender && <Avatar size={40} style={{ background: '#d9d9d9', flexShrink: 0 }} src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${selectedRoomId}`} />}
                        <div 
                          style={{ 
                            maxWidth: '70%', 
                            background: isSender ? '#4a85f6' : '#f1f2f4', 
                            color: isSender ? '#fff' : '#202224',
                            padding: '12px 16px',
                            borderRadius: 16,
                            position: 'relative',
                            borderTopLeftRadius: !isSender ? 0 : 16,
                            borderTopRightRadius: isSender ? 0 : 16,
                          }}
                        >
                          <Text style={{ color: 'inherit', fontSize: 14, lineHeight: '1.4', display: 'block' }}>
                            {msg.content}
                          </Text>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, marginTop: 4 }}>
                            <Text style={{ color: 'inherit', fontSize: 10, opacity: 0.7 }}>{formatTime(msg.createdAt)}</Text>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Action Bar */}
              <div style={{ padding: '16px 24px', borderTop: '1px solid #f0f0f0', flexShrink: 0 }}>
                <div style={{ background: '#f1f2f4', borderRadius: 12, display: 'flex', alignItems: 'center', padding: '8px 16px', gap: 12 }}>
                  <AudioOutlined style={{ fontSize: 20, color: '#8c8c8c', cursor: 'pointer' }} />
                  <Input 
                    placeholder="Write message" 
                    variant="borderless" 
                    style={{ flex: 1, background: 'transparent' }}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onPressEnter={handleSendMessage}
                  />
                  <Space size={16}>
                    <PaperClipOutlined style={{ fontSize: 20, color: '#8c8c8c', cursor: 'pointer' }} />
                    <PictureOutlined style={{ fontSize: 20, color: '#8c8c8c', cursor: 'pointer' }} />
                    <Button 
                      type="primary" 
                      icon={<SendOutlined />} 
                      loading={isSending}
                      onClick={handleSendMessage}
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
