import { collection, query, where, getDocs, addDoc, doc, getDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Product } from "../types";

export const productService = {
  async getProducts(category?: string): Promise<Product[]> {
    try {
      const col = collection(db, "products");
      let snap;
      if (category && category !== 'All') {
        const q = query(col, where("category", "==", category));
        snap = await getDocs(q);
      } else {
        snap = await getDocs(col);
      }
      const list: Product[] = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Product));
      return list;
    } catch (err) {
      console.warn("Firestore getProducts note:", err);
      return [];
    }
  },

  async getProviderProducts(providerId: string): Promise<Product[]> {
    if (!providerId) return [];
    try {
      const q = query(collection(db, "products"), where("providerId", "==", providerId));
      const snap = await getDocs(q);
      const list: Product[] = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Product));
      return list;
    } catch (err) {
      console.warn("Firestore getProviderProducts note:", err);
      return [];
    }
  },

  async getProductById(id: string): Promise<Product | null> {
    if (!id) return null;
    try {
      const snap = await getDoc(doc(db, "products", id));
      if (snap.exists()) {
        return { id: snap.id, ...snap.data() } as Product;
      }
    } catch (err) {
      console.warn("Firestore getProductById note:", err);
    }
    return null;
  },

  async createProduct(product: Omit<Product, "id">): Promise<Product> {
    const newProd: Omit<Product, "id"> = {
      ...product,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    let id = "prod_" + Date.now();
    try {
      const ref = await addDoc(collection(db, "products"), newProd);
      id = ref.id;
    } catch (err) {
      console.warn("Firestore createProduct note:", err);
    }
    return { id, ...newProd };
  },

  async updateProduct(id: string, product: Partial<Product>): Promise<void> {
    try {
      const ref = doc(db, "products", id);
      await updateDoc(ref, {
        ...product,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.warn("Firestore updateProduct note:", err);
    }
  },

  async deleteProduct(id: string): Promise<void> {
    try {
      const ref = doc(db, "products", id);
      await deleteDoc(ref);
    } catch (err) {
      console.warn("Firestore deleteProduct note:", err);
    }
  }
};
