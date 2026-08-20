export type UserRole = 'provider' | 'customer';

export type Language = 'en' | 'ta' | 'hi' | 'ml' | 'te' | 'kn';

export interface User {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  language: Language;
  location: string;
  photoURL?: string;
  seniorMode: boolean;
  createdAt: string;
  updatedAt: string;
  education?: string;
  skills?: string[];
  interests?: string[];
  experience?: string;
  bio?: string;
  about?: string;
  languages?: string[];
  availability?: string;
  preferredWorkType?: 'digital' | 'local' | 'both';
  portfolio?: string[];
  achievements?: string[];
}

export interface ProviderProfile {
  userId: string;
  bio: string;
  age?: number;
  experienceYears: number;
  availability: string;
  workType: 'online' | 'offline' | 'both';
  expectedIncome?: string;
  verificationStatus: 'pending' | 'verified' | 'unverified';
  rating: number;
  totalReviews: number;
  about: string;
  hasPartners?: boolean;
  partnerDetails?: string;
  languagesSpoken?: string[];
  specialization?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Skill {
  id?: string;
  providerId: string;
  skillName: string;
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  experienceYears: number;
  aiConfidence?: number;
  category: string;
  createdAt: string;
}

export interface Product {
  id: string;
  providerId: string;
  providerName?: string;
  providerPhoto?: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  imageUrl: string;
  location: string;
  deliveryOption: 'pickup' | 'delivery' | 'both';
  status: 'active' | 'out_of_stock' | 'draft';
  createdAt: string;
  updatedAt: string;
}

export interface Service {
  id: string;
  providerId: string;
  providerName?: string;
  providerPhoto?: string;
  title: string;
  description: string;
  category: string;
  price: number;
  duration: string;
  location: string;
  workMode: 'online' | 'offline' | 'both';
  availability: string;
  status: 'active' | 'paused' | 'draft';
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  customerId: string;
  customerName?: string;
  providerId: string;
  providerName?: string;
  productId?: string;
  serviceId?: string;
  itemTitle: string;
  type: 'product' | 'service';
  amount: number;
  status: OrderStatus;
  bookingDate: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  orderId: string;
  customerId: string;
  customerName?: string;
  providerId: string;
  rating: number;
  review: string;
  createdAt: string;
}

export interface Opportunity {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  requirements: string[];
  type: 'product_demand' | 'service_gig' | 'training';
  createdAt: string;
}

export interface Match {
  id: string;
  providerId: string;
  customerId?: string;
  opportunityId?: string;
  matchScore: number; // 0 - 100
  reason: string[];
  createdAt: string;
}

export interface Business {
  id: string;
  providerId: string;
  businessName: string;
  description: string;
  targetCustomers: string;
  marketStrategy: string;
  pricingSuggestion: string;
  products: string[];
  services: string[];
  marketingMessage: string;
  socialCaption: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'order' | 'booking' | 'review' | 'opportunity' | 'system';
  read: boolean;
  createdAt: string;
}

export type ProjectStatus = 'OPEN' | 'APPLIED' | 'SELECTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface Project {
  id: string;
  title: string;
  description: string;
  requiredSkills: string[];
  budget: number;
  deadline: string;
  client: string;
  status: ProjectStatus;
  applicants: string[];
  selectedWorker?: string;
  createdAt: string;
}

export interface ProjectApplication {
  id: string;
  projectId: string;
  projectTitle: string;
  userId: string;
  userName: string;
  status: ProjectStatus;
  appliedDate: string;
}

export type PaymentStatus = 'PENDING' | 'PROCESSING' | 'PAID' | 'FAILED';

export interface EarningTransaction {
  id: string;
  userId: string;
  projectOrServiceId: string;
  description: string;
  amount: number;
  status: PaymentStatus;
  transactionId: string;
  date: string;
}

export interface SkillProgress {
  id: string;
  userId: string;
  skillName: string;
  currentLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  targetLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  progressPercentage: number;
  learnNext: string[];
  projectsToBuild: string[];
  courses: string[];
  roadmap: string[];
  lastPracticedDate?: string;
}
