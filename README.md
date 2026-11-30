# Bravework Mobile Apps Monorepo

Welcome to the mobile applications monorepo for the **Bravework Studio** ecosystem. This repository contains the codebases for our two React Native/Expo applications, styled consistently with the main Bravework Web Application.

---

## 🎨 Consistent Design System & Color Palette

To preserve brand consistency with the Web App ([globals.css](file:///c:/Users/USER/braveworkstudio/app/globals.css)), all mobile apps consume shared color and spacing definitions exported from `packages/theme`. 

Below is the verified HEX color swatch configuration:

### 1. Workspace App (Professional Hub)
Used for **Creative Studio**, **Academy Student Portal**, and the **Rentals Marketplace**.

| Color Token | Variable Name | HEX Value | Visual Swatch Preview | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Primary DEFAULT** | `colors.primary.DEFAULT` | `#008751` | 🟩 `[#008751]` | Core green brand color |
| **Primary Light** | `colors.primary.light` | `#00a66e` | 🟩 `[#00a66e]` | Hover and focus states |
| **Primary Dark** | `colors.primary.dark` | `#006b41` | 🟩 `[#006b41]` | Active states and borders |
| **Secondary DEFAULT**| `colors.secondary.DEFAULT`| `#01365c` | 🟦 `[#01365c]` | Corporate navy header background |
| **Secondary Light** | `colors.secondary.light` | `#1a5580` | 🟦 `[#1a5580]` | Secondary highlights |
| **Secondary Dark** | `colors.secondary.dark` | `#012641` | 🟦 `[#012641]` | Core dark text and buttons |
| **Tertiary DEFAULT** | `colors.tertiary.DEFAULT` | `#f97316` | 🟧 `[#f97316]` | Call-to-action highlights (Orange) |
| **Tertiary Light** | `colors.tertiary.light` | `#fb923c` | 🟧 `[#fb923c]` | Soft CTAs and badges |
| **Tertiary Dark** | `colors.tertiary.dark` | `#ea580c` | 🟧 `[#ea580c]` | Deep accents |

### 2. Kids App (Playful Edutainment Hub)
Used for the **Bravework Kids** animated lessons and roadmaps.

| Color Token | Variable Name | HEX Value | Visual Swatch Preview | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Kids Background** | `colors.kids.bg` | `#FEFCE8` | 🟨 `[#FEFCE8]` | Playful yellow screen canvas |
| **Kids Accent** | `colors.kids.accent` | `#DB2777` | 🟪 `[#DB2777]` | High-contrast pink buttons |
| **Kids Secondary** | `colors.kids.secondary`| `#3B82F6` | 🟦 `[#3B82F6]` | Bright blue cards and headers |
| **Kids Primary** | `colors.kids.primary` | `#22C55E` | 🟩 `[#22C55E]` | Action buttons and success ticks |
| **Kids Orange** | `colors.kids.orange` | `#F97316` | 🟧 `[#F97316]` | Timeline nodes and badges |
| **Kids Pink Light** | `colors.kids.pinkLight`| `#FCE7F3` | 🟪 `[#FCE7F3]` | Playful borders and highlights |

### 3. Official Brand Logo System
The official Bravework Studio shield logo (with embedded "Bravework Studio" typography) is exported as a reusable component from `packages/theme`:
- Component: `BraveworkLogo`
- Available variants:
  - `green`: Primary green logo on transparent background (for light surfaces, cards, and auth screens)
  - `black`: Monochrome black logo on transparent background
  - `white`: White logo on transparent background (for navy/dark header bars)
- Header Integration across all tabs:
  - `apps/workspace-app/app/(tabs)/_layout.tsx`: Every tab (Studio, Academy, Rentals, Hub & Lounge) centers `<BraveworkLogo variant="white" size={56} />` with expanded header height (76dp Android / 104pt iOS) ensuring the embedded brand text is crisp and clear.
  - `apps/workspace-app/components/dashboard/DashboardHeader.tsx`: Renders `<BraveworkLogo variant="white" size={52} />` in the top user status bar.
  - `apps/kids-app/app/(tabs)/_layout.tsx`: Every tab (Kids, Learn, Rentals, Kids Hub, Parents) centers `<BraveworkLogo variant="green" size={56} />`.
  - Auth screens: Auth cards render `<BraveworkLogo variant="green" size={96} />` for prominent legibility.

---

## Repository Workspaces

*   **`apps/workspace-app`**: The main Expo App containing the Creative orders module, LMS Academy view, and rentals page.
*   **`apps/kids-app`**: The Expo App containing kids video player resources.
*   **`packages/theme`**: Shared styling tokens mapped above.
*   **`packages/api-client`**: Abstracted fetch wrapper pointing to the main Next.js backend server.

---

## Centralized Logging and Observability

The mobile applications share a unified logging, distributed tracing, and observability infrastructure located in `packages/api-client/observability`.

### Architecture
- **Centralized Logger** (`packages/api-client/observability/logger.ts`):
  - Structured log levels: `debug`, `info`, `warn`, `error`, `fatal`.
  - Automatic PII and credential redaction for passwords, tokens, API keys, OTPs, MFA codes, credit cards, and authorization headers (`packages/api-client/observability/redact.ts`).
  - Safe error serialization and console formatting across Android, iOS, and Web runtimes.
  - Sentry breadcrumbs forwarding for `info`, `warn`, `error`, and `fatal` log events.
  - Child logger support via `createChildLogger(bindings)` for scoped component or module logging.
- **Sentry Bridge** (`packages/api-client/observability/sentry.ts`):
  - Initialized on boot in `app/_layout.tsx` via `initMobileObservability({ appName, environment, dsn })`.
  - Configurable via `EXPO_PUBLIC_SENTRY_DSN`.
  - Captures unhandled network exceptions and errors with tags (`request_id`, `app_name`).
  - Synchronizes authenticated user identity (`id`, `email`, `username`) via `sentryBridge.setUser` in `context/auth.tsx`.
- **Distributed Request Correlation**:
  - `ApiClient` automatically generates and attaches an `x-request-id` UUID header to every outgoing HTTP request.
  - Correlates with the Next.js backend's request tracking for end-to-end tracing.
  - Automatically times request durations and logs status codes.
- **Client-Side Network Metrics** (`packages/api-client/observability/metrics.ts`):
  - Rolling in-memory window tracking total requests, client/server error counts, error rates, average latency, p95 latency, and per-endpoint breakdowns (`getNetworkMetricsSnapshot()`).

---

## Quick Start Guide

This project is configured for **Expo SDK 58** (React Native 0.88.1, React 19.3.0).

### 1. Installation
Install workspace dependencies at the root of the project (uses React 19 overrides):
```bash
npm install --legacy-peer-deps
```

### 2. Development Servers
To start the applications locally:

*   **Run Workspace App:**
    ```bash
    npm run dev:workspace
    ```
*   **Run Kids App:**
    ```bash
    npm run dev:kids
    ```

*Note: If you run into cached bundles issues on Expo Go, append `-- --clear` to your npm command to purge the Metro bundler cache.*

Both apps also run in the browser (`npm --workspace=apps/workspace-app run web`, or the same with `apps/kids-app`) — `react-dom` and `react-native-web` are installed for that target.

### 3. Environment Files
The mobile apps have no backend of their own — they call the **Bravework Studio web app's** API routes. The host comes from `EXPO_PUBLIC_API_URL`.

Expo SDK 58 loads **only** these files, and the first match wins:

| Mode | Files, in priority order |
| :--- | :--- |
| Development (`npx expo start`) | `.env.development.local` → `.env.local` → `.env.development` → `.env` |
| Production (`npx expo export`, EAS build) | `.env.production.local` → `.env.local` → `.env.production` → `.env` |

| File | Committed? | Purpose |
| :--- | :--- | :--- |
| `.env` | yes | Default host used by `npm run dev:workspace` / `npm run dev:kids` |
| `.env.example` | yes | Template and explanation of the resolution order |
| `.env.local`, `.env*.local` | **no** (git-ignored) | Your machine's real values |

**Switching to staging:** there is no `.env.staging` — SDK 58 does not load it. Put the staging host in `.env.local` (it overrides `.env` in every mode), run the app, then restore your local host. For builds, set it in `eas.json` or the Expo dashboard's environment variables page.

**How the API host is resolved** (`getBaseUrl()` in each app's `context/auth.tsx`):

1. `EXPO_PUBLIC_API_URL`, if set
2. The Metro host IP on port 3000 (so a physical device follows your dev machine automatically)
3. `http://10.0.2.2:3000` on the Android emulator, `http://localhost:3000` otherwise

Because step 2 exists, an empty or missing `EXPO_PUBLIC_API_URL` fails silently — the app talks to whatever Metro is serving from instead of erroring. If data looks wrong, check the `[ApiClient BaseUrl]` line in the Metro logs first.

### 4. Checks
```bash
npm test            # node:test suites across the monorepo (318 tests)
npm run typecheck   # tsc --noEmit for both apps (app source + tests)
npm run lint        # ESLint 9 flat config, both apps, cached by Turbo
npm run build       # Turbo 2; no package defines a build task, so this is a no-op today
```

Lint runs `eslint-config-expo` (flat config). The React Compiler rules that ship with
`eslint-plugin-react-hooks` v7 (`set-state-in-effect`, `purity`, `immutability`,
`preserve-manual-memoization`) are switched off in each app's `eslint.config.js`: the compiler is
not enabled in this project, and those rules only make sense with it. Everything else runs as an
error — currently 0 errors, with the remaining output being warnings (mostly unused imports).

---

## Authentication and User Presence Architecture

### 1. Unified Session Management
- **NextAuth Integration**: The mobile applications interact with the Next.js authentication backend using `@bravework/api-client`.
- **Session Persistence**: `AuthProvider` in `apps/workspace-app/context/auth.tsx` and `apps/kids-app/context/auth.tsx` resolves active user sessions with robust fallback handling to preserve authentication across tab navigation and development environments.
- **Intent-Driven Routing**: `promptAuthWithIntent` captures user actions (such as accessing the Creator Dashboard or Parent Portal) and immediately returns users to their target tab once logged in.
- **Account Sign Out / Logout Flow**:
  - `signOut()` clears the session token and user profile via `apiClient.logout()`, resets local state, and purges saved credentials from storage.
  - In `Workspace App`: Direct sign out is accessible via:
    1. A persistent red Logout button in `DashboardHeader` with confirmation alert dialog.
    2. A "Sign Out of Workspace" button inside `EditProfileModal` (accessible by tapping the avatar in the header).
    3. An embedded "Sign Out of Workspace" trigger and Admin Status Banner inside `OverviewSection`.
  - In `Kids App`: Dedicated Sign Out button in `ParentsScreen` with parental PIN gate verification.

### 2. Strategic Logged-In User Indicators
- **Workspace App**:
  - **Dashboard**: `DashboardHeader` prominently features the authenticated user's name, avatar, verification badges, dynamic role badge (`Admin`, `Instructor`, `Student`, `Client`, `Member`), and header actions (Notifications and Logout).
  - **Studio, Academy, Rentals, and Hub Tabs**: `UserStatusBar` provides a status bar displaying the logged-in user's name with one-tap access back to the Dashboard.
- **Kids App**:
  - **Home Screen**: Personalized hero greeting addressing the child/explorer by name with active Parent Account attribution.
  - **Parents Dashboard**: Dedicated Parent Portal displaying the authenticated parent's name, email, active account status, and control settings, with direct Sign In / Sign Up actions for guest users.

---

## LMS Classroom and Learning Progression Architecture

### 1. Interactive Course Classroom Player
- **Modal Classroom Interface**: `CourseClassroomModal` in `apps/workspace-app/components/academy/CourseClassroomModal.tsx` provides full course syllabus tracking, chapter progression, and video tutorials.
- **Session Progress Tracking**: Synchronizes student session completion with the Next.js backend via `GET /api/user/courses/[id]/progress` and `POST /api/user/sessions/[id]/complete`.
- **Intro Video Walkthrough**: Tracks orientation setup video watched state using `POST /api/user/courses/[id]/intro-watched`.
- **Live Classroom & Replays**: Deep links to live meetings (`session.link`) and processed video recordings (`session.recordingLink`).
- **Official Certificate Generation**: When 100% of sessions are completed, unlocks direct PDF certificate generation via `GET /api/user/courses/[id]/certificate`.
- **Career Pathway Recommendations**: Suggests sequential skill tiers (Beginner to Intermediate to Advance) to guide learner development.

### 2. Kids Courses & Academy Catalog Segregation Architecture
- **Audience API Filtering**: `@bravework/api-client` supports targeted audience parameters (`getCourses("adult")` vs `getCourses("kids")`), delegating to the backend's audience segregation logic.
- **Workspace App (Adult Focus)**:
  - Course catalog strictly filters out `isForKids` courses, maintaining focus on professional certifications and career pathways.
  - Visible cross-promotion callout banner directs parents and young creators to the Kids Hub.
  - Contextual search keyword detection intercepts queries for "kids", "children", or "teen" with immediate navigation hints.
  - Category bar features a persistent `Kids Hub ↗` pill for fast redirection.
- **Kids App (Youth Focus)**:
  - `KidsLearnScreen` features a segmented control switching between interactive multilingual **Animated Lessons** and dedicated **Kids Courses (Ages 7–16)**.
  - Youth courses showcase beginner-friendly 3D, game development, and digital art training with age badges and curriculum previews.
  - **Kids-only catalog**: `normalizeKidCourse` keeps each row's real `isForKids` flag (never forces `true`), and `KidsLearnScreen` drops any row the backend has not published for the kids audience — `filterKidCourses` / `isKidsAudienceCourse` in `apps/kids-app/utils/kidsData.ts`.
  - **Course search**: the Kids courses tab carries the same search box as the workspace academy (icon, clear button, results count) backed by `filterKidCourses()` over title, description, category, level, age group, skills and tools.
  - Top bridge bar enables seamless return navigation to Bravework Academy for adult tracks.

---

## Payment Gateway & In-App Checkout Architecture

### 1. Unified Mobile Checkout Flow
- **`PaymentCheckoutModal`** (`apps/workspace-app/components/payment/PaymentCheckoutModal.tsx`): Multi-purpose checkout modal supporting single courses, course bundles, hardware rentals, custom offers, and invoice settlements.
- **Milestone Payment Plans**: Full payment (10% discount), 70% deposit (5% discount), and 50% deposit for custom project offers.
- **Promo Codes & Coupons**: Validates promotional vouchers with `POST /api/coupons/validate` and applies live discount reductions.
- **Creator & Team Tips**: Selectable presets (5%, 10%, 15%, and custom amounts) to support instructors and artists.
- **Digital Wallet Offsets**: Uses authenticated wallet balance (`/api/user/wallet`) for partial deductions or 100% zero-charge wallet settlements via `POST /api/user/wallet/pay`.
- **Paystack In-App Verification**: Interacts with Paystack gateway and finalizes transaction status via `POST /api/paystack-verify`.
- **Confirmation Receipts**: Renders detailed digital transaction receipts with reference numbers, method, and amount.

---

## Studio Project Deliverables & Order Management Architecture

### 1. Order Details & Production Deliverables
- **`OrderDetailsModal`** (`apps/workspace-app/components/dashboard/modals/OrderDetailsModal.tsx`): Complete project management view for commissioned 3D, animation, and VFX orders.
- **Financial Status & Balance Settlement**: Displays total project budget, amount paid to date, outstanding balance, and one-tap checkout launching to clear balances.
- **Finalized Deliverables Viewing & Downloads**: Categorizes production assets (3D meshes, final renders, audio stems, archives) and triggers file downloads via deep linking.
- **Project Brief & Reference Attachments**: Accesses initial client briefs and allows uploading additional revision attachments directly from mobile.

---

## In-App Notifications & Live Alerts Architecture

### 1. Real-Time Notification Management
- **`NotificationsSection`** (`apps/workspace-app/components/dashboard/NotificationsSection.tsx`): Real-time notification center with category filter chips (`All`, `Unread`, `Offers`, `Projects & Bookings`).
- **One-Tap Mark All as Read**: Bulk update method `markAllNotificationsAsRead()` syncing read states with Next.js backend.
- **Interactive Deep Linking**: Tapping on notifications automatically opens corresponding entities (Custom Offers, Order Deliverables, Rental Bookings, Invoices, LMS Courses).
- **Background Periodic Polling**: 30-second polling interval in the Workspace dashboard ensuring timely updates for incoming project milestones and creator offers.
- **Live Unread Badges**: Dynamic indicators on the Dashboard Header bell icon reflecting unread alerts in real time.

---

## Studio Scope Configurator & Multi-Currency Engine

### 1. Dynamic Project Price Estimator
- **`StudioScopeConfigurator`** (`apps/workspace-app/components/studio/StudioScopeConfigurator.tsx`): Interactive scope configuration embedded in the Studio tab — one card with four blocks: the discipline (with an optional project brief), the complexity tier, the timeline and currency, and a live estimate.
- **Complexity Tier Multipliers**: Standard production (1.0x), Complex high-fidelity (1.5x), and Enterprise pipeline (2.2x).
- **Turnaround Speed Surcharges**: Standard project lifecycle vs Expedited rush delivery (+25% surcharge).
- **Live Multi-Currency Converter**: Real-time conversion across NGN, USD, GBP, and EUR powered by live `/api/exchange-rate` rates.
- **Pre-Configured Proposal Generation**: Seamlessly transfers configured scope, complexity, and estimated budget into `StudioWizardModal` to submit formal project proposals.

---

## Identity Verification & KYC Document Architecture

### 1. Document Registry & Attachment Validation
- **`verificationData.ts`** (`apps/workspace-app/utils/verificationData.ts`):
  - Catalog of accepted government identification cards (`NIN`, `Voter's Card`, `Driver's License`, `International Passport`).
  - Strict document validation (`validateVerificationPayload` & `validateSingleDocument`) enforcing mandatory ID front, selfie holding ID, and back side rules for dual-sided credentials.
  - File size capping (5MB maximum) and extension validation (`.jpg`, `.jpeg`, `.png`, `.webp`, `.pdf`).
  - Multipart `FormData` generator (`createVerificationFormData`) for direct submission to `/api/user/verify`.
- **Enhanced Verification Modal** (`apps/workspace-app/components/dashboard/modals/VerificationModal.tsx`):
  - Interactive document attachment cards for ID Front, ID Back, and Selfie with ID.
  - Document metadata display with file name, size formatting (`formatDocumentSize`), replace, and deletion controls.
  - Verification checklist guidelines explaining requirements to the user.

---

## Hardware Rental Handover Inspection & Escrow Protection Architecture

### 1. Handover Checklist Templates & Validation
- **`handoverData.ts`** (`apps/workspace-app/utils/handoverData.ts`):
  - **Pickup Checklist**: Power On & OS Boot, Screen & Display Quality, Chassis & Cosmetic Condition, Charging Cable & Ports, and Specification Matching.
  - **Return Checklist**: Personal Accounts Signed Out, Hardware Undamaged, All Accessories Returned, and Normal Operating State.
  - **Checklist Validation (`validateHandoverChecklist`)**: Enforces 100% completion of mandatory verification items before handover confirmation.
- **Escrow Security Deposit Calculation (`calculateEscrowBreakdown`)**:
  - Dynamically breaks down rental amounts into Refundable Security Deposit (20% default, min ₦10,000, max 40% cap), Base Rental, 5% Platform Fee, and Owner Net Payout in kobo.

### 2. Interactive Handover Inspection Modal
- **`HandoverModal`** (`apps/workspace-app/components/dashboard/modals/HandoverModal.tsx`):
  - Dual-mode inspection interface supporting both Pick-up Verification and Return & Deposit Release flows.
  - Interactive item checklists with live completion progress indicator (`X of Y items verified`).
  - Escrow Protection guarantee card detailing deposit safety rules.
  - Handover notes input for optional cosmetic or return remarks.
- **Rentals & Dashboard Bookings Integration**:
  - Integrated directly into `RentalsScreen` (`apps/workspace-app/app/(tabs)/rentals.tsx`) and `BookingsSection` (`apps/workspace-app/components/dashboard/BookingsSection.tsx`).
  - Trigger buttons "Inspect & Pick Up" and "Verify Return" for active paid bookings.
- **Web Parity Backend Route** (`braveworkstudio/app/api/user/bookings/[id]/handover/route.ts`):
  - Validates session user authorization (client or owner), transitions booking status between `accepted`, `in_progress`, and `completed`, and records inspection notes.

---

## Digital Wallet Withdrawals & Nigerian Bank Settlement Architecture

### 1. Bank Account Registry & NUBAN Verification
- **`NIGERIAN_BANKS` Registry** (`apps/workspace-app/utils/bankData.ts`): Comprehensive catalog of licensed Nigerian commercial banks (Access Bank, GTBank, Zenith Bank, First Bank, UBA, FCMB, Stanbic IBTC, etc.) and Fintech microfinance banks (Kuda Bank, OPay, PalmPay, Moniepoint) with bank codes.
- **`validateNuban` & `resolveAccountName`**: Validates 10-digit NUBAN numbers and performs instant real-time account name verification.
- **`calculateWithdrawalBreakdown`**: Computes net payout, flat transfer fee (₦100), debit amounts in kobo, and enforces minimum withdrawal threshold (₦5,000) against available wallet balance.

### 2. Payout Modal & Settlement Flow
- **`PayoutModal`** (`apps/workspace-app/components/dashboard/modals/PayoutModal.tsx`): Destination bank selector, NUBAN input with live name verification, amount input with Max shortcut, and transparent transfer fee breakdown.
- **`WalletSection`** (`apps/workspace-app/components/dashboard/WalletSection.tsx`): Displays linked settlement bank account details, masked account number (`•••• 6789`), and direct "Update Bank" trigger.
- **Web App Parity Endpoint** (`braveworkstudio/app/api/user/wallet/payout/route.ts`): Authenticated backend route validating wallet balance, NUBAN format, recording `wallet_usages`, and sending settlement notifications.

---

## Kids App Multilingual Learning, Multi-Child Profiles & Quiz Architecture

### 1. Free & Un-Paywalled Multilingual Learning
- **`KidsHomeScreen` & `KidsLearnScreen`** (`apps/kids-app/app/(tabs)/index.tsx`, `learn.tsx`, and web `app/kids/episodes/page.tsx`): Curated sequential video lessons streamed directly from YouTube without paywalls.
- **4-Language Support**: Complete localized lesson titles, descriptions, and interactive quizzes across **English (`EN`), Hausa (`HA`), Igbo (`IG`), and Yoruba (`YO`)**.
- **Interactive Post-Lesson Quizzes (`LessonQuizModal`)**: Multi-step multiple choice questions with instant validation feedback, explanations, and 1-to-3 star awards.
- **Multi-Child Profile System (`ChildProfileModal`)**: Allows parents to create, switch, and monitor individual child profiles (avatars, age groups, language preference, progress stars, and unlocked badges) with parental math/PIN gate protection.
- **Explorer Badges System**: Unlocks achievements including Alphabet Explorer, Number Navigator, Shape Master, and Nigerian Language Hero.

---

## Hub Lounge Snack Ordering & Wi-Fi Booster Architecture

### 1. Physical Lounge Refreshments & Starlink Internet Tokens
- **`HubScreen`** (`apps/workspace-app/app/(tabs)/hub.tsx` & web `app/hub/wifi/page.tsx`): Full lounge ordering portal with category tabs (`All`, `Snacks`, `Beverages`, `Meals`, `Wi-Fi Passes`).
- **In-App Payment Checkout Integration**: Tapping "Order" on any refreshment or standalone pass launches `PaymentCheckoutModal` for Paystack or Digital Wallet payments.
- **Standalone Starlink Wi-Fi Passes**: 1 Hour Pass (₦500), 3 Hours Pass (₦1,200), and Full Day Unlimited Pass (₦2,500).
- **Tiered Spending Wi-Fi Rewards**: Dynamic floor rewards (Low: 30m, Mid: 60m, High: 120m, Super: 180m).
- **Live Session Countdown Timer**: 60-second decrementing countdown and auto-refresh on active internet minutes.
- **Admin-only menu management**: the "Add a refreshment", "Create a standalone Wi-Fi pass" and per-row "Edit" controls (plus the create/edit sheet, `HubItemEditorModal`) render only for accounts whose `user.roles` include `admin`; customers keep Order / Buy Pass. Creates go to `POST /api/hub/snacks` and `POST /api/hub/wifi-passes`, edits to `PUT /api/hub/snacks/[id]` and `PUT /api/hub/wifi-passes/[id]`, and the backend enforces the same rule.

---

## Offline Content Caching & Storage Persistence Architecture

### 1. Offline Storage Engine & Synchronizer
- **`offlineStorage`** (`apps/workspace-app/utils/offlineStorage.ts` & web `lib/offline-storage.ts`): In-memory + persistent storage engine with TTL expiration policies (Short 5m, Medium 15m, Long 1hr, Day 24hr).
- **Graceful Offline Fallback (`allowStale: true`)**: When internet connectivity drops, screens automatically serve cached courses, enrolled modules, rental hardware catalogs, and lounge snacks with zero crashes.
- **Offline Action Synchronization Queue**: Offline user interactions (progress completions, reviews, bookmarks) are enqueued with unique IDs and replayed upon network reconnection.
- **`OfflineBanner` Component** (`apps/workspace-app/components/common/OfflineBanner.tsx`): Visual indicator alerting users of offline mode with a one-tap retry mechanism.

---

## AI Customer Service & Intelligent Recommendations Architecture

### 1. Interactive Mobile Support & Service Advisor
- **`AICustomerServiceModal`** (`apps/workspace-app/components/common/AICustomerServiceModal.tsx`): Full mobile chat interface connecting with the Next.js backend (`/api/chat` and `/api/chat/history`).
- **Context-Aware Recommendations**: Recommends Bravework Studio capabilities (3D animation, custom software, UI/UX, Academy courses, hardware rentals, Kids Hub).
- **In-App Deep Linking**: Tapping recommendation cards resolves directly to native mobile tabs via `resolveRecommendationRoute` (`/(tabs)/studio`, `/(tabs)/learn`, `/(tabs)/rentals`, `/(tabs)/hub`).
- **Escalation & Trainable Memory**: Unknown inquiries trigger in-app escalation notices with email capture. When resolved by administrators on the web admin dashboard, the AI memory is updated across both web and mobile instantly.

### 2. Global Floating Access & Dashboard Integration
- **`FloatingAIAssistantButton`** (`apps/workspace-app/components/common/FloatingAIAssistantButton.tsx`, `apps/kids-app/components/FloatingAIAssistantButton.tsx`): Persistent floating launcher rendered across all tab views.
- **Dynamic Elevation & Sticky Footer Clearance**:
  - In the Studio and Academy (Learn) tabs, where a sticky CTA footer is pinned above the bottom tab bar, the button is automatically repositioned at `tabBarHeight + stickyFooterHeight + 10` so it sits directly above the footer rather than on top of it.
  - Defaults to reliable fallback clearance (`DEFAULT_STICKY_FOOTER_HEIGHT = 68`) before layout measurement completes.
  - On tabs without sticky footers (Dashboard, Rentals, Hub), the pill hugs the bottom tab bar with clean 10px spacing.
- **Interactive 2D Draggable Capability**:
  - Fully draggable across both X and Y axes using a non-conflicting PanResponder.
  - Distinguishes deliberate drags from taps without triggering modal launch while dragging.
  - Clamped within screen boundaries and bounded by the footer floor so it cannot be dragged over the bottom footer or off screen.
  - Includes a quick-reset action (`RotateCcw` button) when moved from its default tab position.
- **Back to Top stacking**: `resolveBackToTopOffset()` places the "Back to Top" button (workspace Academy and Kids Learn) one pill above Ask AI, so the two never overlap.
- **Dashboard Support Card** (`apps/workspace-app/components/dashboard/OverviewSection.tsx`): Prominent AI assistant support card embedded within the user dashboard overview.

### 3. API Client Integration
- **`ApiClient.sendChatMessage`** (`packages/api-client/client.ts`): Dispatches user queries and receives structured recommendations and escalation flags.
- **`ApiClient.getChatHistory`** (`packages/api-client/client.ts`): Loads past conversation transcripts for session continuity.

---

## Course & Bundle Sharing, Dedicated Details Modal & Bundle Pagination

### 1. Native Course and Bundle Sharing
- **`shareUtils.ts`** (`apps/workspace-app/utils/shareUtils.ts`):
  - **`getCourseSharePayload`**: Constructs clean social share payloads directing students to dedicated web course endpoints (`https://braveworkstudio.com/academy/courses/[courseId]`).
  - **`getBundleSharePayload`**: Constructs rich share messages including course count, value proposition, and dedicated bundle detail URLs (`https://braveworkstudio.com/academy/bundles/[bundleId]`).
  - **`shareCourse` & `shareBundle`**: Invokes native OS share sheets on iOS and Android via pluggable `NativeShareExecutor`.
- **Course Card Integration** (`apps/workspace-app/app/(tabs)/learn.tsx`):
  - Direct share trigger icon button in course card top right header.
  - Secondary share button in course card footer alongside tuition and enrollment actions.

### 2. Dedicated Bundle Details Modal
- **`BundleDetailsModal`** (`apps/workspace-app/components/academy/BundleDetailsModal.tsx`):
  - Dedicated full-sheet modal presenting complete pathway information.
  - Discount badges, comprehensive multi-currency pricing (NGN, USD), and bundle savings calculation.
  - Interactive hardware rental add-on option offering 10% off high-end PC workstations during the cohort.
  - Full curriculum step-by-step course breakdown with durations, software tools, and module outlines.
  - Career outcomes checklist and direct native share action.
  - Direct enrollment initiation triggering the multi-stage cohort application wizard.

### 3. Bundle Page Pagination & Course Preview Limits
- **Pagination Engine (`paginateItems`)**:
  - Paginates composed career bundles with `BUNDLES_PER_PAGE = 4`.
  - Accessible pagination controls: Previous, page number pills, Next, and summary status.
  - Automatic page reset to 1 upon search query input or category filter selection.
- **Bundle Card Course Preview Limits**:
  - Limits initial course list to `COURSES_PER_BUNDLE_PREVIEW = 3` courses per bundle card.
  - Expandable toggle button displaying remaining course count (`+X more courses (Show all)` / `Show Fewer Courses`).

---

## Test Suite Execution

### 1. Automated Tests
Run automated unit and integration tests across all packages and mobile applications:
```bash
npm test
```

### 2. Manual Testing Plan
For comprehensive end-to-end manual verification across all modules, screens, payment flows, and edge cases, consult the dedicated guide:
- **[Manual Testing Plan](file:///c:/Users/USER/bravework-mobile/MANUAL_TESTING_PLAN.md)**: Exhaustive step-by-step procedures covering authentication, intent-driven routing, Studio orders and deliverables, Academy LMS classroom and certificates, hardware rentals and escrow inspections, digital wallet payouts, Starlink Wi-Fi passes, offline caching, and the Kids multilingual learning adventure.


