import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { ProviderProfile } from "../types";

export const profileService = {
  async getProviderProfile(userId: string): Promise<ProviderProfile | null> {
    if (!userId) return null;
    try {
      const snap = await getDoc(doc(db, "providerProfiles", userId));
      if (snap.exists()) {
        return snap.data() as ProviderProfile;
      }
    } catch (err) {
      console.warn("Firestore getProviderProfile note:", err);
    }
    const local = localStorage.getItem(`silverhands_provider_profile_${userId}`);
    if (local) {
      try { return JSON.parse(local); } catch (e) {}
    }
    return null;
  },

  async saveProviderProfile(userId: string, data: Partial<ProviderProfile>): Promise<ProviderProfile> {
    const existing = await this.getProviderProfile(userId);
    const profile: ProviderProfile = {
      userId,
      bio: data.bio || existing?.bio || "SilverHands provider profile.",
      age: data.age || existing?.age || 50,
      experienceYears: data.experienceYears ?? existing?.experienceYears ?? 5,
      availability: data.availability || existing?.availability || "Flexible",
      workType: data.workType || existing?.workType || "both",
      expectedIncome: data.expectedIncome || existing?.expectedIncome || "₹10,000 - ₹20,000 / month",
      verificationStatus: data.verificationStatus || existing?.verificationStatus || "verified",
      rating: data.rating || existing?.rating || 5.0,
      totalReviews: data.totalReviews || existing?.totalReviews || 0,
      about: data.about || existing?.about || "Sharing lifelong skills and experience.",
      hasPartners: data.hasPartners !== undefined ? data.hasPartners : (existing?.hasPartners || false),
      partnerDetails: data.partnerDetails !== undefined ? data.partnerDetails : (existing?.partnerDetails || ""),
      languagesSpoken: data.languagesSpoken !== undefined ? data.languagesSpoken : (existing?.languagesSpoken || ["Tamil"]),
      specialization: data.specialization !== undefined ? data.specialization : (existing?.specialization || ""),
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, "providerProfiles", userId), profile, { merge: true });
    } catch (err) {
      console.warn("Firestore saveProviderProfile note:", err);
    }
    localStorage.setItem(`silverhands_provider_profile_${userId}`, JSON.stringify(profile));
    return profile;
  }
};
