import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { User, UserRole, Language } from "../types";

export const userService = {
  async createUserProfile(uid: string, data: Partial<User>): Promise<User> {
    const newUser: User = {
      uid,
      name: data.name || "SilverHands Member",
      email: data.email || "",
      phone: data.phone || "",
      role: data.role || "provider",
      language: data.language || "en",
      location: data.location || "Salem, Tamil Nadu",
      photoURL: data.photoURL || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
      seniorMode: data.seniorMode || false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, "users", uid), newUser, { merge: true });
    } catch (err) {
      console.warn("Firestore createUserProfile note (check Security Rules):", err);
    }
    localStorage.setItem(`silverhands_user_${uid}`, JSON.stringify(newUser));
    return newUser;
  },

  async saveUserProfile(uid: string, data: Partial<User>): Promise<User> {
    const existing = await this.getUserProfile(uid);
    const updatedUser: User = {
      uid,
      name: data.name !== undefined ? data.name : (existing?.name || "SilverHands Member"),
      email: data.email !== undefined ? data.email : (existing?.email || ""),
      phone: data.phone !== undefined ? data.phone : (existing?.phone || ""),
      role: data.role !== undefined ? data.role : (existing?.role || "provider"),
      language: data.language !== undefined ? data.language : (existing?.language || "en"),
      location: data.location !== undefined ? data.location : (existing?.location || "Salem, Tamil Nadu"),
      photoURL: data.photoURL !== undefined ? data.photoURL : (existing?.photoURL || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80"),
      seniorMode: data.seniorMode !== undefined ? data.seniorMode : (existing?.seniorMode || false),
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      education: data.education !== undefined ? data.education : existing?.education,
      skills: data.skills !== undefined ? data.skills : existing?.skills,
      interests: data.interests !== undefined ? data.interests : existing?.interests,
      experience: data.experience !== undefined ? data.experience : existing?.experience,
      bio: data.bio !== undefined ? data.bio : existing?.bio,
      languages: data.languages !== undefined ? data.languages : existing?.languages,
      availability: data.availability !== undefined ? data.availability : existing?.availability,
      preferredWorkType: data.preferredWorkType !== undefined ? data.preferredWorkType : existing?.preferredWorkType,
      portfolio: data.portfolio !== undefined ? data.portfolio : existing?.portfolio,
      achievements: data.achievements !== undefined ? data.achievements : existing?.achievements
    };

    try {
      await setDoc(doc(db, "users", uid), updatedUser, { merge: true });
    } catch (err) {
      console.warn("Firestore saveUserProfile note (check Security Rules):", err);
    }
    localStorage.setItem(`silverhands_user_${uid}`, JSON.stringify(updatedUser));
    return updatedUser;
  },

  async getUserProfile(uid: string): Promise<User | null> {
    if (!uid) return null;
    try {
      const snap = await getDoc(doc(db, "users", uid));
      if (snap.exists()) {
        return snap.data() as User;
      }
    } catch (err) {
      console.warn("Firestore getUserProfile note (check Security Rules):", err);
    }

    const local = localStorage.getItem(`silverhands_user_${uid}`);
    if (local) {
      try { return JSON.parse(local); } catch (e) {}
    }
    return null;
  },

  async updateUserRole(uid: string, role: UserRole): Promise<void> {
    try {
      await updateDoc(doc(db, "users", uid), { role, updatedAt: new Date().toISOString() });
    } catch (err) {
      console.warn("Firestore updateUserRole note:", err);
    }
    const profile = await this.getUserProfile(uid);
    if (profile) {
      localStorage.setItem(`silverhands_user_${uid}`, JSON.stringify({ ...profile, role }));
    }
  },

  async updateSeniorMode(uid: string, seniorMode: boolean): Promise<void> {
    try {
      await updateDoc(doc(db, "users", uid), { seniorMode, updatedAt: new Date().toISOString() });
    } catch (err) {
      console.warn("Firestore updateSeniorMode note:", err);
    }
    const profile = await this.getUserProfile(uid);
    if (profile) {
      localStorage.setItem(`silverhands_user_${uid}`, JSON.stringify({ ...profile, seniorMode }));
    }
  },

  async updateLanguage(uid: string, language: Language): Promise<void> {
    try {
      await updateDoc(doc(db, "users", uid), { language, updatedAt: new Date().toISOString() });
    } catch (err) {
      console.warn("Firestore updateLanguage note:", err);
    }
    const profile = await this.getUserProfile(uid);
    if (profile) {
      localStorage.setItem(`silverhands_user_${uid}`, JSON.stringify({ ...profile, language }));
    }
  }
};
