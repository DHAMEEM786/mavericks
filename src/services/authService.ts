import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  signOut, 
  sendPasswordResetEmail,
  User as FirebaseUser
} from "firebase/auth";
import { auth, googleProvider } from "../lib/firebase";
import { userService } from "./userService";
import { UserRole } from "../types";

export const authService = {
  async signUp(email: string, pass: string, name: string, role: UserRole = 'provider') {
    try {
      const res = await createUserWithEmailAndPassword(auth, email, pass);
      const user = res.user;
      await userService.createUserProfile(user.uid, {
        name,
        email,
        role,
        language: 'en',
        location: 'Salem, Tamil Nadu',
        seniorMode: false,
      });
      return user;
    } catch (err: any) {
      console.error("SignUp error:", err);
      throw err;
    }
  },

  async login(email: string, pass: string) {
    try {
      const res = await signInWithEmailAndPassword(auth, email, pass);
      return res.user;
    } catch (err: any) {
      console.error("Login error:", err);
      throw err;
    }
  },

  async loginWithGoogle(role: UserRole = 'customer') {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const user = res.user;
      // Check if profile exists, if not create
      const existing = await userService.getUserProfile(user.uid);
      if (!existing) {
        await userService.createUserProfile(user.uid, {
          name: user.displayName || "SilverHands User",
          email: user.email || "",
          role,
          language: 'en',
          location: 'Salem, Tamil Nadu',
          photoURL: user.photoURL || undefined,
          seniorMode: false,
        });
      }
      return user;
    } catch (err: any) {
      console.error("Google login error:", err);
      throw err;
    }
  },

  async logout() {
    return await signOut(auth);
  },

  async resetPassword(email: string) {
    return await sendPasswordResetEmail(auth, email);
  },

  getCurrentUser(): FirebaseUser | null {
    return auth.currentUser;
  }
};
