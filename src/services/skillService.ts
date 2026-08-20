import { collection, query, where, getDocs, addDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Skill } from "../types";

export const skillService = {
  async getProviderSkills(providerId: string): Promise<Skill[]> {
    if (!providerId) return [];
    try {
      const q = query(collection(db, "skills"), where("providerId", "==", providerId));
      const snap = await getDocs(q);
      const list: Skill[] = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Skill));
      return list;
    } catch (err) {
      console.warn("Firestore getProviderSkills note:", err);
      return [];
    }
  },

  async addSkill(skill: Omit<Skill, "id">): Promise<Skill> {
    const newSkill: Omit<Skill, "id"> = {
      ...skill,
      createdAt: new Date().toISOString()
    };

    let id = "skl_" + Date.now();
    try {
      const ref = await addDoc(collection(db, "skills"), newSkill);
      id = ref.id;
    } catch (e) {
      console.warn("Firestore addSkill note:", e);
    }
    return { id, ...newSkill };
  },

  async saveBatchSkills(providerId: string, skills: Array<Partial<Skill>>): Promise<Skill[]> {
    const createdList: Skill[] = [];
    for (const s of skills) {
      const created = await this.addSkill({
        providerId,
        skillName: s.skillName || "General Skill",
        skillLevel: s.skillLevel || "Intermediate",
        experienceYears: s.experienceYears || 10,
        aiConfidence: s.aiConfidence || 92,
        category: s.category || "General",
        createdAt: new Date().toISOString()
      });
      createdList.push(created);
    }
    return createdList;
  }
};
