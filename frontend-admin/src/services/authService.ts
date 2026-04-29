import { 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "./firebase/config";

export interface UserProfile {
  userId: string;
  role: string;
  fullName: string;
  email: string;
  avatarUrl?: string;
}

export const authService = {
  // Đăng nhập bằng Email/Password
  loginWithEmail: async (email: string, pass: string) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, pass);
    await authService.checkAdminRole(userCredential.user);
    return userCredential.user;
  },

  // Đăng nhập bằng Google
  loginWithGoogle: async () => {
    const result = await signInWithPopup(auth, googleProvider);
    await authService.checkAdminRole(result.user);
    return result.user;
  },

  // Kiểm tra role admin trong Firestore
  checkAdminRole: async (user: User) => {
    const userDoc = await getDoc(doc(db, "users", user.uid));
    if (!userDoc.exists()) {
      await signOut(auth);
      throw new Error("Tài khoản không tồn tại trong hệ thống.");
    }
    
    const userData = userDoc.data();
    if (userData.role !== "admin") {
      await signOut(auth);
      throw new Error("Bạn không có quyền truy cập vào hệ thống Admin.");
    }
    
    return userData as UserProfile;
  },

  // Đăng xuất
  logout: async () => {
    await signOut(auth);
  },

  // Theo dõi trạng thái đăng nhập
  onAuthStateChange: (callback: (user: User | null) => void) => {
    return onAuthStateChanged(auth, callback);
  }
};
