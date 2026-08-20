import { collection, query, where, getDocs, addDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Order, OrderStatus } from "../types";

export const orderService = {
  async getOrders(): Promise<Order[]> {
    try {
      const col = collection(db, "orders");
      const snap = await getDocs(col);
      const list: Order[] = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Order));
      return list;
    } catch (err) {
      console.warn("Firestore getOrders note:", err);
      return [];
    }
  },

  async getCustomerOrders(customerId: string): Promise<Order[]> {
    if (!customerId) return [];
    try {
      const q = query(collection(db, "orders"), where("customerId", "==", customerId));
      const snap = await getDocs(q);
      const list: Order[] = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Order));
      return list;
    } catch (err) {
      console.warn("Firestore getCustomerOrders note:", err);
      return [];
    }
  },

  async getProviderOrders(providerId: string): Promise<Order[]> {
    if (!providerId) return [];
    try {
      const q = query(collection(db, "orders"), where("providerId", "==", providerId));
      const snap = await getDocs(q);
      const list: Order[] = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Order));
      return list;
    } catch (err) {
      console.warn("Firestore getProviderOrders note:", err);
      return [];
    }
  },

  async createOrder(orderData: Omit<Order, "id">): Promise<Order> {
    const newOrd: Omit<Order, "id"> = {
      ...orderData,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    let id = "ord_" + Date.now();
    try {
      const ref = await addDoc(collection(db, "orders"), newOrd);
      id = ref.id;
    } catch (err) {
      console.warn("Firestore createOrder note:", err);
    }
    return { id, ...newOrd };
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    if (!orderId) return;
    try {
      const ref = doc(db, "orders", orderId);
      await updateDoc(ref, { status, updatedAt: new Date().toISOString() });
    } catch (e) {
      console.warn("Firestore updateOrderStatus note:", e);
    }
  }
};
