import { Skill, Business } from "../types";

export interface AIExtractedSkills {
  skills: Array<{
    name: string;
    experience: number;
    level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
    category: string;
    aiConfidence: number;
  }>;
}

export interface AIBusinessIdea {
  title: string;
  category: string;
  startingEffort: 'Low' | 'Medium' | 'High';
  suggestedProducts: string[];
  suggestedServices: string[];
  targetCustomers: string;
  pricingIdea: string;
}

export interface AICustomerSearchAnalysis {
  requirement: string;
  location: string;
  category: string;
  targetGroup?: string;
  preference: string;
}

export interface AIMatchResult {
  score: number;
  reasons: string[];
}

export const aiService = {
  // 1. AI Skill Extraction from voice/text input
  async extractSkills(userPrompt: string): Promise<AIExtractedSkills> {
    // Simulate AI model latency
    await new Promise((resolve) => setTimeout(resolve, 800));

    const lower = userPrompt.toLowerCase();
    
    // Pattern matching logic for realistic AI response
    if (lower.includes("cook") || lower.includes("pickle") || lower.includes("snack") || lower.includes("food") || lower.includes("tamil")) {
      return {
        skills: [
          {
            name: "Traditional Cooking",
            experience: 25,
            level: "Expert",
            category: "Food & Cooking",
            aiConfidence: 98
          },
          {
            name: "Pickle Making",
            experience: 25,
            level: "Expert",
            category: "Food & Cooking",
            aiConfidence: 96
          },
          {
            name: "Culinary Training & Mentoring",
            experience: 10,
            level: "Advanced",
            category: "Education & Mentoring",
            aiConfidence: 89
          }
        ]
      };
    } else if (lower.includes("tailor") || lower.includes("stitch") || lower.includes("embroidery") || lower.includes("dress") || lower.includes("cloth")) {
      return {
        skills: [
          {
            name: "Custom Tailoring & Stitching",
            experience: 18,
            level: "Expert",
            category: "Tailoring & Fashion",
            aiConfidence: 97
          },
          {
            name: "Zardozi & Embroidery",
            experience: 15,
            level: "Advanced",
            category: "Handicrafts",
            aiConfidence: 94
          },
          {
            name: "Alterations & Design",
            experience: 12,
            level: "Expert",
            category: "Tailoring & Fashion",
            aiConfidence: 90
          }
        ]
      };
    } else if (lower.includes("tutor") || lower.includes("math") || lower.includes("teacher") || lower.includes("school") || lower.includes("study")) {
      return {
        skills: [
          {
            name: "Mathematics Tutoring (Classes 1-10)",
            experience: 30,
            level: "Expert",
            category: "Tutoring & Education",
            aiConfidence: 99
          },
          {
            name: "Science & Logic Mentoring",
            experience: 25,
            level: "Expert",
            category: "Tutoring & Education",
            aiConfidence: 95
          }
        ]
      };
    }

    // Default high-quality extraction fallback
    return {
      skills: [
        {
          name: "Traditional Recipe Preparation",
          experience: 20,
          level: "Expert",
          category: "Food & Household",
          aiConfidence: 95
        },
        {
          name: "Home Management & Mentoring",
          experience: 25,
          level: "Expert",
          category: "Care & Mentoring",
          aiConfidence: 92
        }
      ]
    };
  },

  // 2. AI Business Builder ideas
  async generateBusinessIdeas(skills: Skill[]): Promise<AIBusinessIdea[]> {
    await new Promise((resolve) => setTimeout(resolve, 600));

    return [
      {
        title: "Grandma's Authentic Homemade Pickles & Preserves",
        category: "Food & Beverage",
        startingEffort: "Low",
        suggestedProducts: ["Mango Avakaya Pickle", "Lemon Spice Pickle", "Garlic Sesame Pickle"],
        suggestedServices: ["Custom Batch Pickling"],
        targetCustomers: "Local families, working couples & NRI orders",
        pricingIdea: "₹250 - ₹350 per 500g jar"
      },
      {
        title: "Traditional Cooking & Snack Catering",
        category: "Food & Beverage",
        startingEffort: "Medium",
        suggestedProducts: ["Festival Sweet Box", "Crispy Murukku Pack"],
        suggestedServices: ["Weekend Home Catering"],
        targetCustomers: "Nearby residential apartments & small family events",
        pricingIdea: "₹400 per kg / ₹150 per plate"
      },
      {
        title: "Online / Home Culinary Masterclasses",
        category: "Education",
        startingEffort: "Low",
        suggestedProducts: ["Printed Secret Recipe Booklet"],
        suggestedServices: ["Weekend Live Cooking Workshop"],
        targetCustomers: "Young homemakers, students & food enthusiasts",
        pricingIdea: "₹499 per workshop student"
      }
    ];
  },

  // 3. AI Generated Business Profile
  async generateBusinessProfile(selectedIdea: string, providerId: string): Promise<Omit<Business, "id">> {
    await new Promise((resolve) => setTimeout(resolve, 700));

    return {
      providerId,
      businessName: selectedIdea.includes("Pickle") ? "Grandma's Homemade Pickles" : selectedIdea,
      description: "Authentic homemade food products prepared using a 25-year-old traditional family recipe with pure, natural ingredients.",
      targetCustomers: "Families, working professionals, and food lovers seeking authentic homestyle taste near Salem.",
      marketStrategy: "Leverage direct doorstep delivery, local WhatsApp group cataloging, and SilverHands verified profile recommendations.",
      pricingSuggestion: "₹250 for 500g Jar | ₹450 for 1kg Special Pack",
      products: ["Authentic Mango Pickle (500g)", "Spicy Lemon Pickle (500g)", "Homemade Murukku (250g)"],
      services: ["Custom Order Batch Cooking"],
      marketingMessage: "Taste the authentic nostalgia of traditional homemade food, freshly crafted with love. Order on SilverHands today!",
      socialCaption: "✨ Craving authentic home-cooked pickles? Made with 25 years of love and traditional spices! Order now on SilverHands 👵🍲 #SilverHands #HomemadeGoodness #SupportSeniors",
      createdAt: new Date().toISOString()
    };
  },

  // 4. AI Product Description Generator
  async generateProductDescription(productName: string, category: string): Promise<string> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return `Handcrafted ${productName} prepared with premium organic ingredients and traditional techniques. Hygienically packed to retain original freshness and natural aroma. Perfect for daily family enjoyment.`;
  },

  // 5. AI Service Description Generator
  async generateServiceDescription(serviceTitle: string, category: string): Promise<string> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return `Personalized ${serviceTitle} service backed by years of authentic experience. Offered with individual attention, flexible scheduling, and dedicated care. Available both online and home-visit.`;
  },

  // 6. Analyze Customer Query
  async analyzeCustomerRequirement(naturalQuery: string): Promise<AICustomerSearchAnalysis> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    if (!naturalQuery || !naturalQuery.trim()) {
      return {
        requirement: "All Local Products & Services",
        location: "Salem, Tamil Nadu",
        category: "All Categories",
        targetGroup: "All Ages",
        preference: "SilverHands Trusted Local Provider"
      };
    }
    const lower = naturalQuery.toLowerCase();

    let requirement = "Local Skilled Service";
    let category = "General";
    let location = "Salem";

    if (lower.includes("salem")) location = "Salem";
    if (lower.includes("chennai")) location = "Chennai";
    if (lower.includes("coimbatore")) location = "Coimbatore";

    if (lower.includes("tamil") || lower.includes("tutor") || lower.includes("teach") || lower.includes("math")) {
      requirement = "Tamil & Academic Tutoring";
      category = "Tutoring & Education";
    } else if (lower.includes("snack") || lower.includes("pickle") || lower.includes("food") || lower.includes("cook")) {
      requirement = "Traditional Home Cooking & Pickles";
      category = "Food & Beverage";
    } else if (lower.includes("tailor") || lower.includes("stitch") || lower.includes("dress")) {
      requirement = "Custom Tailoring & Blouse Design";
      category = "Tailoring & Fashion";
    }

    return {
      requirement,
      location,
      category,
      targetGroup: lower.includes("child") ? "Children" : "All Ages",
      preference: "SilverHands Trusted Local Provider"
    };
  },

  // 7. Calculate AI Match with strict category and title relevance
  async calculateMatch(
    item: { name?: string; title?: string; category?: string; description?: string; location?: string; experienceYears?: number },
    searchAnalysis: AICustomerSearchAnalysis,
    queryText: string = ""
  ): Promise<AIMatchResult> {
    const rawQuery = queryText.toLowerCase().trim();
    const itemTitle = (item.title || item.name || "").toLowerCase();
    const itemCat = (item.category || "").toLowerCase();
    const itemDesc = (item.description || "").toLowerCase();
    const reqCat = (searchAnalysis.category || "").toLowerCase();

    // If no search query entered (browsing catalog), generate varied, realistic recommendation scores
    if (!rawQuery) {
      // Calculate dynamic score based on text length, category, and location
      const baseHash = (itemTitle.length * 7 + itemCat.length * 13) % 15; // 0..14
      const variedScore = 85 + baseHash; // 85% to 99%
      return {
        score: variedScore,
        reasons: [
          `✓ Available near ${item.location || searchAnalysis.location}`,
          "✓ SilverHands Verified Senior Provider",
          "✓ High community rating (4.8+ ⭐)"
        ]
      };
    }

    // Extract search query keywords (excluding generic stop words)
    const stopWords = new Set(["in", "near", "for", "i", "need", "a", "the", "to", "my", "of", "and", "or", "is", "some", "someone", "who", "can", "want", "show", "me", "all", "see"]);
    const queryTokens = rawQuery.split(/\s+/).filter(w => w.length > 1 && !stopWords.has(w));

    let score = 0;
    const reasons: string[] = [];
    let tokenMatchCount = 0;

    // 1. Direct Keyword / Token Match on Title, Category, or Description
    for (const token of queryTokens) {
      if (itemTitle.includes(token)) {
        score += 35;
        tokenMatchCount++;
        reasons.push(`✓ Direct match for "${token}"`);
      } else if (itemCat.includes(token)) {
        score += 25;
        tokenMatchCount++;
        reasons.push(`✓ Category matches "${token}"`);
      } else if (itemDesc.includes(token)) {
        score += 15;
        tokenMatchCount++;
        reasons.push(`✓ Mentioned in description ("${token}")`);
      }
    }

    // Strict Relevance Check:
    // If specific search keywords were typed, but NOT A SINGLE KEYWORD matched the item's title, category, or description, return 0% match!
    if (queryTokens.length > 0 && tokenMatchCount === 0) {
      return { score: 0, reasons: [] };
    }

    // 2. Category Match Bonus
    if (reqCat && reqCat !== "all categories" && itemCat && (reqCat.includes(itemCat) || itemCat.includes(reqCat))) {
      score += 25;
      reasons.push(`✓ Category match: ${item.category}`);
    }

    // 3. Location Bonus
    if (item.location && searchAnalysis.location && item.location.toLowerCase().includes(searchAnalysis.location.toLowerCase())) {
      score += 10;
      reasons.push(`✓ Located in ${searchAnalysis.location}`);
    } else {
      score += 5;
    }

    // 4. Verification & Rating
    score += 10;
    reasons.push("✓ SilverHands Verified Provider");

    const finalScore = Math.min(Math.max(score, 0), 99);
    return {
      score: finalScore,
      reasons: reasons.slice(0, 3)
    };
  },

  // 8. AI Growth Assistant Recommendations for Provider
  async generateRecommendations(providerName: string, location: string): Promise<Array<{ title: string; description: string; actionText: string; actionType: 'product' | 'service' | 'explore' }>> {
    return [
      {
        title: "High Demand Alert near " + (location || "Salem"),
        description: "Customers in your area are searching for festival snack combos. You could add a Murukku + Pickle combo for ₹250.",
        actionText: "Create Snack Combo",
        actionType: "product"
      },
      {
        title: "Online Class Opportunity",
        description: "Your 20+ years of cooking experience can be offered as weekend 1-on-1 virtual sessions for ₹499/hr.",
        actionText: "Create Online Service",
        actionType: "service"
      },
      {
        title: "Bulk Order Potential",
        description: "2 local apartment societies posted requirements for weekly traditional breakfast delivery.",
        actionText: "Explore Opportunity",
        actionType: "explore"
      }
    ];
  }
};
