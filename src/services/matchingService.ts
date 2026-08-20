import { collection, getDocs, addDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Opportunity } from "../types";
import { aiService } from "./aiService";
import { productService } from "./productService";
import { serviceService } from "./serviceService";

export const matchingService = {
  async getOpportunities(): Promise<Opportunity[]> {
    try {
      const snap = await getDocs(collection(db, "opportunities"));
      const list: Opportunity[] = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Opportunity));
      return list;
    } catch (err) {
      console.error("Firestore getOpportunities error:", err);
      return [];
    }
  },

  async searchProvidersAndProducts(queryText: string = "") {
    const analysis = await aiService.analyzeCustomerRequirement(queryText);
    const products = await productService.getProducts();
    const services = await serviceService.getServices();

    const isFilteredSearch = Boolean(queryText && queryText.trim());

    const matchedProducts = [];
    for (const p of products) {
      const match = await aiService.calculateMatch(p, analysis, queryText);
      if (!isFilteredSearch || match.score > 0) {
        matchedProducts.push({
          ...p,
          matchScore: match.score,
          matchReasons: match.reasons
        });
      }
    }

    const matchedServices = [];
    for (const s of services) {
      const match = await aiService.calculateMatch(s, analysis, queryText);
      if (!isFilteredSearch || match.score > 0) {
        matchedServices.push({
          ...s,
          matchScore: match.score,
          matchReasons: match.reasons
        });
      }
    }

    return {
      analysis,
      products: matchedProducts.sort((a, b) => b.matchScore - a.matchScore),
      services: matchedServices.sort((a, b) => b.matchScore - a.matchScore)
    };
  }
};
