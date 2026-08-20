import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../lib/firebase";

export const storageService = {
  async uploadImage(file: File, folder: 'profile-images' | 'product-images' | 'service-images' | 'voice-recordings'): Promise<string> {
    try {
      const fileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
      const storageRef = ref(storage, `${folder}/${fileName}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    } catch (err) {
      console.warn("Firebase Storage upload error, creating object URL fallback:", err);
      return URL.createObjectURL(file);
    }
  }
};
