import { collection, query, where, getDocs, addDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Review } from "../types";

export const reviewService = {
  async getProviderReviews(providerId: string): Promise<Review[]> {
    if (!providerId) return [];
    try {
      const q = query(collection(db, "reviews"), where("providerId", "==", providerId));
      const snap = await getDocs(q);
      const list: Review[] = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Review));
      return list;
    } catch (err) {
      console.warn("Firestore getProviderReviews note:", err);
      return [];
    }
  },

  async addReview(reviewData: Omit<Review, "id">): Promise<Review> {
    const newRev: Omit<Review, "id"> = {
      ...reviewData,
      createdAt: new Date().toISOString()
    };

    let id = "rev_" + Date.now();
    try {
      const ref = await addDoc(collection(db, "reviews"), newRev);
      id = ref.id;
    } catch (e) {
      console.warn("Firestore addReview note:", e);
    }
    return { id, ...newRev };
  }
};
