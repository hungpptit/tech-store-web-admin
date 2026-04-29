import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  serverTimestamp,
  increment,
  getDoc
} from "firebase/firestore";
import { db } from "./firebase/config";
import axios from "axios";

const BACKEND_URL = "https://unsentiently-fattenable-daria.ngrok-free.dev"; // URL ngrok NestJS của bạn

export interface ChatRoom {
  userId: string;
  userName: string;
  lastMessage: string;
  updatedAt: any;
  userUnreadCount: number;
  adminUnreadCount: number;
  isStarredByAdmin?: boolean;
  isSpamByAdmin?: boolean;
  isDeletedByAdmin?: boolean;
  isImportByAdmin?: boolean;
}

export interface ChatMessage {
  id?: string;
  senderId: string;
  receiverId: string;
  content: string;
  type: "text" | "image" | "invoice";
  fileUrl?: string;
  createdAt: any;
}

const userNameCache: Record<string, string> = {};

export const chatService = {
  // Lắng nghe danh sách phòng chat
  getRooms: (callback: (rooms: ChatRoom[]) => void) => {
    const q = query(collection(db, "rooms"), orderBy("updatedAt", "desc"));
    
    return onSnapshot(q, (snapshot) => {
      const roomList = snapshot.docs.map((doc) => ({
        userId: doc.id,
        ...doc.data(),
      })) as ChatRoom[];

      // Bước 1: Trả về danh sách ngay lập tức với tên hiện có (hoặc từ cache)
      const getDisplayRooms = () => roomList.map(room => ({
        ...room,
        userName: userNameCache[room.userId] || room.userName
      }));

      callback(getDisplayRooms());

      // Bước 2: Tìm và fetch những tên còn thiếu hoặc cần cập nhật
      roomList.forEach(async (room) => {
        if (!userNameCache[room.userId]) {
          try {
            const userDoc = await getDoc(doc(db, "users", room.userId));
            if (userDoc.exists()) {
              const fullName = userDoc.data().fullName;
              if (fullName) {
                userNameCache[room.userId] = fullName;
                // Khi có tên mới, cập nhật lại UI
                callback(getDisplayRooms());
              }
            }
          } catch (error) {
            console.error(`Lỗi khi lấy tên cho user ${room.userId}:`, error);
          }
        }
      });
    });
  },

  // Lắng nghe tin nhắn trong một phòng cụ thể
  getMessages: (userId: string, callback: (messages: ChatMessage[]) => void) => {
    const q = query(
      collection(db, "rooms", userId, "messages"),
      orderBy("createdAt", "asc")
    );
    return onSnapshot(q, (snapshot) => {
      const messages = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as ChatMessage[];
      callback(messages);
    });
  },

  // Gửi tin nhắn từ Admin đến User
  sendMessage: async (userId: string, content: string, type: "text" | "image" | "invoice" = "text") => {
    try {
      const messageData: Omit<ChatMessage, "id"> = {
        senderId: "admin", // Hoặc UID của admin nếu có auth
        receiverId: userId,
        content,
        type,
        createdAt: serverTimestamp(),
      };

      // 1. Thêm tin nhắn vào Firestore
      await addDoc(collection(db, "rooms", userId, "messages"), messageData);

      // 2. Cập nhật metadata của phòng chat
      await updateDoc(doc(db, "rooms", userId), {
        lastMessage: content,
        updatedAt: serverTimestamp(),
        userUnreadCount: increment(1), // Tăng số tin nhắn user chưa đọc để app mobile hiện badge
      });

      // 3. Gọi Backend NestJS để gửi thông báo FCM (Push Notification)
      // Bước này quan trọng để "đánh thức" điện thoại user khi họ tắt app
      try {
        await axios.post(`${BACKEND_URL}/notifications/send-chat-notification`, {
          userId,
          title: "Admin đã trả lời",
          body: content,
          data: {
            type: "chat",
            senderId: "admin"
          }
        });
      } catch (error) {
        console.error("Lỗi khi gọi API NestJS để gửi thông báo:", error);
        // Không chặn luồng gửi tin nhắn nếu chỉ lỗi notification
      }

    } catch (error) {
      console.error("Lỗi khi gửi tin nhắn:", error);
      throw error;
    }
  },

  // Đánh dấu đã đọc (khi admin mở phòng chat)
  markAsRead: async (userId: string) => {
    try {
      await updateDoc(doc(db, "rooms", userId), {
        adminUnreadCount: 0,
      });
    } catch (error) {
      console.error("Lỗi khi cập nhật trạng thái đã đọc:", error);
    }
  },

  // Cập nhật trạng thái phòng chat (Starred, Important, Deleted, Spam)
  updateRoomStatus: async (userId: string, data: Partial<ChatRoom>) => {
    try {
      await updateDoc(doc(db, "rooms", userId), data);
    } catch (error) {
      console.error("Lỗi khi cập nhật trạng thái phòng:", error);
    }
  }
};
