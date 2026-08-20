import { collection, query, where, getDocs, addDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { NotificationItem } from "../types";

export const notificationService = {
  async getUserNotifications(userId: string): Promise<NotificationItem[]> {
    try {
      const q = query(collection(db, "notifications"), where("userId", "==", userId));
      const snap = await getDocs(q);
      const list: NotificationItem[] = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() } as NotificationItem));
      return list;
    } catch (err) {
      console.error("Firestore getUserNotifications error:", err);
      return [];
    }
  },

  async addNotification(data: Omit<NotificationItem, "id" | "createdAt">): Promise<NotificationItem> {
    const newItem: Omit<NotificationItem, "id"> = {
      ...data,
      createdAt: new Date().toISOString()
    };

    const ref = await addDoc(collection(db, "notifications"), newItem);
    return { id: ref.id, ...newItem };
  },

  async markAsRead(userId: string, notificationId: string): Promise<void> {
    await updateDoc(doc(db, "notifications", notificationId), { read: true });
  }
};
