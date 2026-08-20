import { collection, doc, getDocs, query, setDoc, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import { EarningTransaction, PaymentStatus } from "../types";

export const earningService = {
  // Fetch user transactions
  async getUserEarnings(userId: string): Promise<EarningTransaction[]> {
    try {
      const q = query(collection(db, "earnings"), where("userId", "==", userId));
      const snap = await getDocs(q);
      const list: EarningTransaction[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as EarningTransaction);
      });
      if (list.length > 0) return list;
    } catch (e) {
      console.warn("Firestore getUserEarnings note:", e);
    }
    const local = JSON.parse(localStorage.getItem("silverhands_earnings") || "[]") as EarningTransaction[];
    return local.filter(e => e.userId === userId);
  },

  // Save new earning transaction
  async addEarning(earning: Omit<EarningTransaction, 'id' | 'date'>): Promise<EarningTransaction> {
    const id = doc(collection(db, "earnings")).id;
    const newEarning: EarningTransaction = {
      id,
      ...earning,
      date: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, "earnings", id), newEarning);
    } catch (e) {
      console.warn("Firestore addEarning note:", e);
    }

    const localObj = JSON.parse(localStorage.getItem("silverhands_earnings") || "[]");
    localObj.push(newEarning);
    localStorage.setItem("silverhands_earnings", JSON.stringify(localObj));
    return newEarning;
  }
};
