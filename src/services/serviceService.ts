import { collection, query, where, getDocs, addDoc, doc, getDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Service } from "../types";

export const serviceService = {
  async getServices(category?: string): Promise<Service[]> {
    try {
      const col = collection(db, "services");
      let snap;
      if (category && category !== 'All') {
        const q = query(col, where("category", "==", category));
        snap = await getDocs(q);
      } else {
        snap = await getDocs(col);
      }
      const list: Service[] = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Service));
      return list;
    } catch (err) {
      console.warn("Firestore getServices note:", err);
      return [];
    }
  },

  async getProviderServices(providerId: string): Promise<Service[]> {
    if (!providerId) return [];
    try {
      const q = query(collection(db, "services"), where("providerId", "==", providerId));
      const snap = await getDocs(q);
      const list: Service[] = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Service));
      return list;
    } catch (err) {
      console.warn("Firestore getProviderServices note:", err);
      return [];
    }
  },

  async getServiceById(id: string): Promise<Service | null> {
    if (!id) return null;
    try {
      const snap = await getDoc(doc(db, "services", id));
      if (snap.exists()) {
        return { id: snap.id, ...snap.data() } as Service;
      }
    } catch (err) {
      console.warn("Firestore getServiceById note:", err);
    }
    return null;
  },

  async createService(service: Omit<Service, "id">): Promise<Service> {
    const newSvc: Omit<Service, "id"> = {
      ...service,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    let id = "svc_" + Date.now();
    try {
      const ref = await addDoc(collection(db, "services"), newSvc);
      id = ref.id;
    } catch (err) {
      console.warn("Firestore createService note:", err);
    }
    return { id, ...newSvc };
  },

  async updateService(id: string, service: Partial<Service>): Promise<void> {
    try {
      const ref = doc(db, "services", id);
      await updateDoc(ref, {
        ...service,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.warn("Firestore updateService note:", err);
    }
  },

  async deleteService(id: string): Promise<void> {
    try {
      const ref = doc(db, "services", id);
      await deleteDoc(ref);
    } catch (err) {
      console.warn("Firestore deleteService note:", err);
    }
  }
};
