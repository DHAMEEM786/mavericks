# 👵 SilverHands | Mavericks AI

> **Empowering Senior Citizens, Homemakers, & Solopreneurs through AI-Driven Micro-Enterprises & Livelihood Digitization.**

[![React](https://img.shields.io/badge/React-18.2-61DAFB?style=for-the-badge&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.1-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-4.3-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-12.17-FFCA28?style=for-the-badge&logo=firebase)](https://firebase.google.com/)
[![License](https://img.shields.io/badge/License-MIT-green.style=for-the-badge)](#license)

---

## 📌 Executive Summary

**SilverHands** (developed by Team Mavericks) is an AI-powered, multilingual micro-enterprise and livelihood platform. It bridge the digital divide for senior citizens, homemakers, and local micro-service providers by transforming their traditional knowledge, skills (such as cooking, tailoring, tutoring, and handicrafts), and time into sustainable economic opportunities.

With **voice-first skill extraction**, an automated **AI Business Builder & Co-Pilot**, **Senior Accessibility Mode**, and **intelligent semantic matchmaking**, SilverHands enables non-tech-savvy individuals to effortlessly set up micro-businesses, list products and services, manage client requests, and earn a dignified livelihood.

---

## ✨ Key Features & Capabilities

### 🎙️ 1. Voice & Text AI Skill Wizard
- **Natural Language Skill Extraction**: Providers can describe their life experience or hobbies via voice or text input in their native language.
- **Automated Skill & Level Detection**: Converts raw descriptions into structured skill profiles with years of experience, skill level (*Beginner*, *Intermediate*, *Advanced*, *Expert*), and AI Confidence Scores.

### 🚀 2. AI Business Builder & Co-Pilot
- **Micro-Business Generation**: Automatically generates personalized business ideas, pricing recommendations, target audience segmentation, and market entry strategies based on extracted provider skills.
- **AI Content Generator**: Produces ready-to-use product/service descriptions, marketing taglines, and social media captions with one click.
- **AI Growth Assistant**: Recommends high-demand market opportunities, local product combo ideas, and online class opportunities based on local customer search trends.

### 👵 3. Senior-Friendly Accessibility Mode
- **High-Contrast & Large Typography**: One-toggle transition to an ultra-legible, high-contrast, large-font layout optimized for older adults.
- **Voice Assistance & TTS**: Integrated `AudioSpeakButton` and interactive voice assistant modal providing text-to-speech guidance across the app.
- **Simplified Navigation**: Clean, intuitive interfaces with minimal cognitive load and prominent quick-action cards.

### 🌐 4. Multilingual Local Experience (6 Languages)
- Fully localized in **6 Regional Languages**:
  - 🇬🇧 English (`en`)
  - 🇮🇳 Tamil (`ta` - தமிழ்)
  - 🇮🇳 Hindi (`hi` - हिंदी)
  - 🇮🇳 Malayalam (`ml` - മലയാളം)
  - 🇮🇳 Telugu (`te` - తెలుగు)
  - 🇮🇳 Kannada (`kn` - ಕನ್ನಡ)

### 🎯 5. Intent-Aware AI Matchmaking Engine
- **Customer Requirement Parsing**: Analyzes conversational search queries (e.g., *"authentic home-cooked pickles near Salem"*) to extract category, location, and service preferences.
- **Strict Relevance Scoring**: Combines category alignment, title/description token matching, proximity, and verification status into a transparent match score (0-99%) with reasoning highlights.

### 📦 6. Micro-Commerce & Order Lifecycle Management
- **Product & Service Storefronts**: Providers can catalog both tangible handcrafted goods (pickles, embroidery, art) and professional services (tutoring, home cooking, tailoring).
- **Service Request Inbox**: Custom quote/order tracking with status updates (`pending`, `accepted`, `in_progress`, `completed`, `cancelled`).
- **Provider Earnings & Calendar**: Earnings dashboard, monthly income analytics, transaction logs, and interactive appointment calendar.

---

## 🛠️ Tech Stack & Architecture

| Layer | Technology / Library | Purpose |
| :--- | :--- | :--- |
| **Frontend Core** | React 18, TypeScript, Vite | Modern, high-performance Single Page Application |
| **Styling** | Tailwind CSS v4, Lucide React Icons | Responsive, customizable UI design system & icon library |
| **Routing** | React Router v7 | Declarative role-based protected routing |
| **State Management** | React Context API | `AuthContext`, `SeniorModeContext`, `LanguageContext`, `ToastContext` |
| **Backend & Auth** | Firebase Auth & Firestore | Secure user authentication, user profiles, and storage |
| **Server Engine** | Node.js, Express, Cors, Dotenv | Optional companion server for custom API endpoints |
| **AI Integration** | Natural Language Analysis Engine | Simulated & LLM-backed skill parsing, matching & recommendations |

---

## 📂 Directory Structure

```
mavericks/
├── public/                     # Static public assets
├── src/
│   ├── components/             # Reusable UI components
│   │   ├── AudioSpeakButton.tsx   # Text-to-Speech audio reader button
│   │   ├── HelpChatbot.tsx        # Floating AI help chatbot
│   │   ├── LanguageSelector.tsx   # Multilingual dropdown switcher
│   │   ├── MobileBottomNav.tsx    # Mobile navigation bar
│   │   ├── Navbar.tsx             # Main header navbar
│   │   ├── ProtectedRoute.tsx     # Role-based auth route guard
│   │   ├── SeniorModeToggle.tsx   # Accessibility mode switch toggle
│   │   └── Sidebar.tsx            # Provider & Customer sidebars
│   ├── contexts/              # Global React Contexts
│   │   ├── AuthContext.tsx        # Authentication & user role state
│   │   ├── LanguageContext.tsx    # Language state & translation hook
│   │   ├── SeniorModeContext.tsx  # Senior mode high-contrast toggle state
│   │   └── ToastContext.tsx       # Toast notification system
│   ├── data/
│   │   └── translations.ts        # Comprehensive 6-language dictionary
│   ├── layouts/
│   │   └── MainLayout.tsx         # Primary application wrapper layout
│   ├── lib/
│   │   └── firebase.ts            # Firebase initialization & configuration
│   ├── pages/                 # Page components
│   │   ├── customer/              # Customer-specific dashboards & pages
│   │   │   ├── CustomerDashboardPage.tsx
│   │   │   ├── CustomerNewRequestPage.tsx
│   │   │   ├── CustomerOrdersPage.tsx
│   │   │   ├── CustomerProfilePage.tsx
│   │   │   └── CustomerSearchPage.tsx
│   │   ├── provider/              # Provider-specific dashboards & tools
│   │   │   ├── AIGrowthAssistantPage.tsx
│   │   │   ├── AISkillWizardPage.tsx
│   │   │   ├── BusinessBuilderPage.tsx
│   │   │   ├── ProviderCalendarPage.tsx
│   │   │   ├── ProviderDashboardPage.tsx
│   │   │   ├── ProviderEarningsPage.tsx
│   │   │   ├── ProviderOnboardingPage.tsx
│   │   │   ├── ProviderOrdersPage.tsx
│   │   │   ├── ProviderProductsPage.tsx
│   │   │   ├── ProviderProfilePage.tsx
│   │   │   ├── ProviderRequestsInboxPage.tsx
│   │   │   ├── ProviderServicesPage.tsx
│   │   │   └── RequestOrderDetailPage.tsx
│   │   ├── LandingPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── ProviderDetailsPage.tsx
│   │   ├── RoleSelectionPage.tsx
│   │   └── SignupPage.tsx
│   ├── services/              # API & Data service modules
│   │   ├── aiService.ts           # AI skill extraction, business generation, matching
│   │   ├── authService.ts         # User auth service
│   │   ├── earningService.ts      # Provider earnings analytics service
│   │   ├── matchingService.ts     # Customer-provider matchmaking service
│   │   ├── orderService.ts        # Order & booking workflow service
│   │   ├── productService.ts      # Product catalog management
│   │   └── serviceService.ts      # Service offering management
│   ├── types/
│   │   └── index.ts               # Core TypeScript interface definitions
│   ├── App.tsx                    # Main app router setup
│   └── main.tsx                   # Application entry point
├── package.json                   # Project metadata & npm dependencies
├── tsconfig.json                  # TypeScript compiler configuration
└── vite.config.ts                 # Vite bundler configuration
```

---

## 🚦 Getting Started

### Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm**: `v9.0.0` or higher

### 1. Clone the Repository
```bash
git clone https://github.com/your-org/mavericks.git
cd mavericks
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory (or use existing configuration):

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

### 4. Run Development Server
To launch both client and server concurrently:
```bash
npm run dev
```

Or run client individually:
```bash
npm run client
```

Navigate to `http://localhost:5173` in your browser.

---

## 📜 NPM Scripts Reference

| Command | Action |
| :--- | :--- |
| `npm run dev` | Runs client (`vite`) and server concurrently |
| `npm run client` | Starts Vite dev server for frontend (`http://localhost:5173`) |
| `npm run server` | Launches Node.js backend server (`node server/index.js`) |
| `npm run build` | Compiles TypeScript and creates optimized production build |
| `npm run preview` | Locally previews the production build |

---

## 🔄 Core User Workflows

```mermaid
flowchart TD
    A[User Visit / Landing Page] --> B{Choose Role}
    
    %% Provider Path
    B -->|Provider| C[Sign Up / Login]
    C --> D[AI Skill Wizard]
    D -->|Voice / Text Input| E[AI Skill Extraction]
    E --> F[AI Business Builder]
    F --> G[Generate Store & Products/Services]
    G --> H[Provider Dashboard & Inbox]
    H --> I[Manage Orders, Earnings & Calendar]

    %% Customer Path
    B -->|Customer| J[Browse / Search]
    J --> K[AI Natural Language Search]
    K --> L[AI Proximity & Match Scoring]
    L --> M[View Provider Profile & Store]
    M --> N[Place Order / Service Request]
    N --> O[Track Order Status]
```

---

## 🤝 Contributing

Contributions are welcome! If you'd like to improve accessibility features, add new local language translations, or enhance AI matching algorithms:

1. Fork the Project repository
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<p center>
  Made with ❤️ by <b>Team Mavericks</b> for empowering communities & micro-entrepreneurs.
</p>
