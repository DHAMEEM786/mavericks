import { collection, addDoc } from "firebase/firestore";
import { db } from "../lib/firebase";

export const seedService = {
  async seedUserCatalog(userId: string, userName: string, userPhoto?: string) {
    if (!userId) return;

    const photo = userPhoto || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80";
    const name = userName || "SilverHands Provider";

    const starterProducts = [
      {
        providerId: userId,
        providerName: name,
        providerPhoto: photo,
        name: "Grandma's Authentic Avakaya Mango Pickle (500g)",
        description: "Prepared using traditional 25-year-old family recipe with pure sesame oil, home-ground spices, and sun-dried raw mangoes from Salem orchards.",
        category: "Food & Beverage",
        price: 250,
        stock: 25,
        imageUrl: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500&auto=format&fit=crop&q=80",
        location: "Salem, Tamil Nadu",
        deliveryOption: "both",
        status: "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        providerId: userId,
        providerName: name,
        providerPhoto: photo,
        name: "Crispy Homemade Murukku & Snack Combo (500g)",
        description: "Crunchy traditional South Indian snacks prepared with pure butter and freshly ground rice flour. Zero preservatives or artificial colors.",
        category: "Food & Beverage",
        price: 180,
        stock: 40,
        imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500&auto=format&fit=crop&q=80",
        location: "Salem, Tamil Nadu",
        deliveryOption: "delivery",
        status: "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        providerId: userId,
        providerName: name,
        providerPhoto: photo,
        name: "Handcrafted Zardozi Blouse Embroidery",
        description: "Intricate hand embroidery and custom blouse stitching with customized thread designs, pearls, and stonework.",
        category: "Tailoring & Fashion",
        price: 1200,
        stock: 10,
        imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&auto=format&fit=crop&q=80",
        location: "Salem, Tamil Nadu",
        deliveryOption: "pickup",
        status: "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        providerId: userId,
        providerName: name,
        providerPhoto: photo,
        name: "Organic Herbal Hair Oil & Bath Powder (250ml)",
        description: "Traditional Ayurvedic hair oil infused with amla, bhringraj, neem, and pure coconut oil, handcrafted at home.",
        category: "Home & Garden",
        price: 320,
        stock: 30,
        imageUrl: "https://images.unsplash.com/photo-1608248597262-838d1a1005f0?w=500&auto=format&fit=crop&q=80",
        location: "Salem, Tamil Nadu",
        deliveryOption: "delivery",
        status: "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    const starterServices = [
      {
        providerId: userId,
        providerName: name,
        providerPhoto: photo,
        title: "1-on-1 Spoken Tamil & Academic Tutoring",
        description: "Personalized Tamil reading, writing, and school exam preparation for primary & high school students backed by 20+ years of teaching experience.",
        category: "Tutoring & Education",
        price: 350,
        duration: "1 hour",
        location: "Salem, Tamil Nadu",
        workMode: "both",
        availability: "Mon - Fri (4 PM - 7 PM)",
        status: "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        providerId: userId,
        providerName: name,
        providerPhoto: photo,
        title: "Custom Traditional Festival Cooking & Catering",
        description: "Authentic Brahmin-style traditional breakfast and lunch catering for small family functions, housewarmings, and pujas.",
        category: "Cooking & Catering",
        price: 500,
        duration: "1 meal batch",
        location: "Salem, Tamil Nadu",
        workMode: "offline",
        availability: "Weekends & Holidays",
        status: "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        providerId: userId,
        providerName: name,
        providerPhoto: photo,
        title: "Blouse Stitching & Pattern Masterclass",
        description: "Learn basic to advanced blouse pattern cutting and saree pleating techniques in a friendly 1-on-1 online masterclass.",
        category: "Tailoring & Fashion",
        price: 450,
        duration: "1 hour",
        location: "Salem, Tamil Nadu",
        workMode: "online",
        availability: "Flexible Timings",
        status: "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    const starterProjects = [
      {
        title: "React Landing Page for Organic Store",
        description: "Need a modern, fast React landing page to showcase organic crops, farm pictures, and allow customers to call or WhatsApp orders directly.",
        requiredSkills: ["React", "HTML", "CSS", "JavaScript"],
        budget: 5000,
        deadline: new Date(Date.now() + 7 * 24 * 3600 * 1000).toLocaleDateString(),
        client: "Greenfield Farms",
        status: "OPEN",
        applicants: [],
        createdAt: new Date().toISOString()
      },
      {
        title: "Bespoke Bridal Embroidery Blouses",
        description: "Looking for an expert tailoring specialist to design and apply handcrafted Zardozi embroidery on 3 bridal blouses.",
        requiredSkills: ["Embroidery", "Custom Tailoring & Stitching", "Zardozi & Embroidery"],
        budget: 7500,
        deadline: new Date(Date.now() + 14 * 24 * 3600 * 1000).toLocaleDateString(),
        client: "Priya Wedding Planners",
        status: "OPEN",
        applicants: [],
        createdAt: new Date().toISOString()
      },
      {
        title: "Primary School Math Home Tutor",
        description: "Tutoring required for 5th grade student. Needs to cover basic fractions, multiplication tables, and word math puzzles in friendly local language.",
        requiredSkills: ["Tutoring", "Mathematics", "Tamil"],
        budget: 4000,
        deadline: new Date(Date.now() + 3 * 24 * 3600 * 1000).toLocaleDateString(),
        client: "Rajesh Kumar",
        status: "OPEN",
        applicants: [],
        createdAt: new Date().toISOString()
      },
      {
        title: "Traditional South Indian Lunch Catering",
        description: "Need an experienced home cook to prepare traditional Tamil festival lunch (Sambar, Rasam, 2 Poriyals, Payasam) for a gathering of 12 people.",
        requiredSkills: ["Traditional Cooking", "Cooking", "Home Cooking"],
        budget: 3200,
        deadline: new Date(Date.now() + 5 * 24 * 3600 * 1000).toLocaleDateString(),
        client: "Karthik Pillai",
        status: "OPEN",
        applicants: [],
        createdAt: new Date().toISOString()
      }
    ];

    const starterOpportunities = [
      {
        title: "Home Cooked Meal Delivery Service",
        category: "Food & Cooking",
        description: "High local demand for home-delivered meals and pickles in urban hubs.",
        requiredSkills: ["Home Cooking", "Pickle Making", "Traditional Cooking"],
        estimatedEarning: "₹15,000 - ₹25,000 / month",
        difficulty: "Medium",
        duration: "Recurring monthly",
        locationType: "Local/Home delivery",
        whyRecommended: "Highly matches your cooking & pickle specialization.",
        matchPercentage: 95
      },
      {
        title: "Custom Embroidery & Blouse Tailoring",
        category: "Tailoring & Fashion",
        description: "Wedding season brings high demand for custom Zardozi blouses and alteration works.",
        requiredSkills: ["Custom Tailoring & Stitching", "Zardozi & Embroidery", "Embroidery"],
        estimatedEarning: "₹20,000 - ₹35,000 / month",
        difficulty: "Hard",
        duration: "Project-based",
        locationType: "Local/At home",
        whyRecommended: "Wedding dressmaking expertise commands high custom pricing.",
        matchPercentage: 92
      },
      {
        title: "Private Language & Math Tutoring",
        category: "Education & Mentoring",
        description: "Local neighborhood kids seeking evening home tuition for language and math classes.",
        requiredSkills: ["Tutoring", "Culinary Training & Mentoring", "Tamil"],
        estimatedEarning: "₹8,000 - ₹12,000 / month",
        difficulty: "Easy",
        duration: "Part-time (Daily 2 hrs)",
        locationType: "At student's home / online",
        whyRecommended: "Matches teaching and language mentoring background.",
        matchPercentage: 85
      }
    ];

    try {
      for (const p of starterProducts) {
        await addDoc(collection(db, "products"), p);
      }
      for (const s of starterServices) {
        await addDoc(collection(db, "services"), s);
      }
      for (const proj of starterProjects) {
        await addDoc(collection(db, "projects"), proj);
      }
      // Also update local storage for safety/no-network tests
      localStorage.setItem("silverhands_projects", JSON.stringify(starterProjects));
      localStorage.setItem("silverhands_opportunities", JSON.stringify(starterOpportunities));
    } catch (e) {
      console.warn("Error seeding catalog to Firestore:", e);
    }
  }
};
