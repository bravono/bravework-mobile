# Bravework Mobile Applications - Comprehensive Manual Testing Plan

## Overview

This document provides an exhaustive, step-by-step manual testing procedure for all features built across the Bravework Mobile monorepo:
1. **Workspace App (`apps/workspace-app`)**: Professional hub for Creative Studio, Academy Student LMS, Hardware Rentals Marketplace, Hub Lounge, Digital Wallet, and AI Customer Service.
2. **Kids App (`apps/kids-app`)**: Playful edutainment hub featuring free multilingual streaming, interactive post-lesson quizzes, database-backed child profiles, kids courses, community projects showcase, AI customer support, and parental security gates.

---

## Testing Prerequisites and Environment Setup

### 1. Backend Server Setup
- Ensure the Bravework Studio backend API server is running (default: `http://localhost:3000` or local network IP).
- Note on Expo SDK 58 Environment Loading:
  - Expo SDK 58 loads `.env.local` or `.env.development.local` to override `.env`.
  - For local simulator / web: `EXPO_PUBLIC_API_URL=http://localhost:3000` in `.env` (or `.env.local`).
  - For Android emulator: `EXPO_PUBLIC_API_URL=http://10.0.2.2:3000`
  - For physical device on local Wi-Fi: `EXPO_PUBLIC_API_URL=http://<YOUR_LAN_IP>:3000`

### 2. Launching Applications
- Terminal 1 (Workspace App):
  ```bash
  npm run dev:workspace
  ```
- Terminal 2 (Kids App):
  ```bash
  npm run dev:kids
  ```
- Clear bundler cache if needed:
  ```bash
  npm run dev:workspace -- --clear
  ```

### 3. Test Credentials and Personas
- **Standard Creator / Student User**: `student@braveworkstudio.com` / `password123`
- **Hardware Owner / Instructor**: `instructor@braveworkstudio.com` / `password123`
- **Administrator**: `admin@braveworkstudio.com` / `password123`
- **Parent Account (Kids App)**: `parent@braveworkstudio.com` / `password123`
- **Unauthenticated / Guest Explorer**: No login (testing intent capture and guest gating)

---

## Module 1: Authentication, Session Continuity and Intent Routing

### Test Case 1.1: Unauthenticated Guest State and Access Restrictions
- **Target Screen**: Workspace App - Dashboard (`/(tabs)`)
- **Preconditions**: User is logged out / storage cleared.
- **Steps**:
  1. Launch Workspace App.
  2. Tap the bottom tab **Dashboard**.
  3. Observe the screen presentation.
- **Expected Results**:
  - Member Workspace guest banner is displayed: "Your Creative Command Center".
  - Feature highlights list is shown (Track studio projects, Access courses, Hardware rentals, Wallet balance).
  - Two primary action buttons are visible: "Sign In To Dashboard" and "Create Free Account".
  - Private user data (orders, courses, wallet, bookings) remains protected.

### Test Case 1.2: New User Registration and OTP Verification
- **Target Screen**: `/auth/signup`
- **Steps**:
  1. From the guest screen, tap **Create Free Account** (or navigate to `/auth/signup`).
  2. Enter Full Name: `Test Explorer`.
  3. Enter Email: `newuser_test@braveworkstudio.com`.
  4. Enter Password: `SecurePassword123!`.
  5. Select role / interests if prompted and tap **Create Account**.
  6. On the OTP verification screen, enter the 6-digit OTP code received.
  7. Tap **Verify & Continue**.
- **Expected Results**:
  - Validations enforce email format, required fields, and minimum password length.
  - OTP screen displays countdown and resend button.
  - Upon successful verification, user session is automatically established and redirected to the main dashboard.

### Test Case 1.3: User Login, Password Toggle and 2FA/MFA Handling
- **Target Screen**: `/auth/login`
- **Steps**:
  1. Open `/auth/login`.
  2. Enter valid email: `student@braveworkstudio.com`.
  3. Enter password: `password123`.
  4. Tap the Eye icon in the password field to toggle password visibility.
  5. Verify text switches between masked bullets and plain text.
  6. If testing an account with Two-Factor Authentication enabled:
     - Observe the MFA code input field displaying with pink accent border.
     - Enter 6-digit MFA OTP.
  7. Tap **Sign In**.
- **Expected Results**:
  - Password visibility toggles cleanly without layout shifts.
  - Spinner displays during network authentication.
  - Invalid credentials show an explicit red error banner without crashing.
  - Successful login resolves the user profile and loads the dashboard.

### Test Case 1.4: Intent-Driven Routing (Action Preservation Flow)
- **Target Screen**: Studio (`/studio`) or Rentals (`/rentals`) or Academy (`/learn`)
- **Preconditions**: Logged out / guest user.
- **Steps**:
  1. While logged out, navigate to the **Rentals** tab.
  2. Select any hardware item and tap **Book Hardware**.
  3. Observe redirection to `/auth/login`.
  4. Note the top banner: "Pending Action Saved: Book Hardware".
  5. Enter valid credentials and tap **Sign In**.
- **Expected Results**:
  - The login screen explicitly indicates the saved action intent.
  - Upon successful login, the app redirects back to the **Rentals** tab.
  - The booking modal automatically reopens with the previously selected device ready for checkout.
  - Intent state is cleared from the auth context so it does not re-trigger.

### Test Case 1.5: Persistent Session across App Reload
- **Steps**:
  1. Sign in as an authenticated user.
  2. Force-close the app or reload the Expo bundle (`r` in Metro bundler).
  3. Reopen the application.
- **Expected Results**:
  - The app automatically restores the session from storage without requiring re-login.
  - Profile name and avatar immediately render in the dashboard header.

### Test Case 1.6: User Sign Out
- **Target Screen**: Dashboard -> Header -> Profile -> Sign Out
- **Steps**:
  1. From the dashboard header, tap the user profile avatar or navigate to profile options.
  2. Tap **Sign Out**.
- **Expected Results**:
  - Auth token and session data are cleared from storage.
  - Dashboard immediately transitions back to the unauthenticated guest view.

---

## Module 2: Creator Dashboard and Profile Management

### Test Case 2.1: Dynamic Dashboard Header, Logo and Unread Badge
- **Target Screen**: Dashboard (`/(tabs)`)
- **Steps**:
  1. Observe the top header: verify the official brand logo (`BraveworkLogo`) and tab badge pill displayed alongside it.
  2. Verify the authenticated user's full name, email, and role badges (`Member`, `Instructor`, or `Admin`).
  3. Verify KYC badge (`Verified` in green or `Unverified` in amber).
  4. Observe the notification bell icon.
- **Expected Results**:
  - If unread notifications exist, a red badge counter indicates the exact count.
  - Tapping the bell icon jumps directly to the **Notifications** module tab.

### Test Case 2.2: Global User Status Bar (`UserStatusBar`)
- **Target Screen**: Tabs: Studio (`/studio`), Learn (`/learn`), Rentals (`/rentals`), Hub (`/hub`)
- **Steps**:
  1. While authenticated, switch to the **Studio** tab.
  2. Observe the top status bar.
  3. Repeat for **Learn**, **Rentals**, and **Hub** tabs.
  4. Tap the user name or "Dashboard" link in the status bar.
- **Expected Results**:
  - Status bar shows "Logged in as [User Name]".
  - Tapping the status bar smoothly routes the user back to the main Dashboard tab.

### Test Case 2.3: Edit Profile Modal
- **Target Screen**: Dashboard -> Edit Profile Modal (`EditProfileModal`)
- **Steps**:
  1. In the Dashboard Overview section, tap **Edit Profile**.
  2. Modify Full Name: e.g. `Adewale Johnson`.
  3. Update Phone Number: `+234 801 234 5678`.
  4. Update Bio / Professional summary.
  5. Tap **Save Profile**.
- **Expected Results**:
  - Modal shows loading spinner while dispatching `PATCH /api/user/profile`.
  - Upon success, modal dismisses and the dashboard updates with the new user details immediately.

### Test Case 2.4: KYC Identity Verification Modal
- **Target Screen**: Dashboard -> Verification Modal (`VerificationModal`)
- **Steps**:
  1. In Overview section, tap **Verify Identity** (or tap Unverified badge).
  2. Select ID Type from the picker: `NIN`, `Driver's License`, `Voter's Card`, or `International Passport`.
  3. Tap **Attach Front of ID** -> verify simulated document is attached with file size formatted.
  4. Tap **Attach Back of ID** (if dual-sided ID selected).
  5. Tap **Attach Selfie Holding ID**.
  6. Tap **Submit Verification**.
- **Expected Results**:
  - Validation blocks submission if mandatory documents (front or selfie) are missing.
  - Attached cards display file name, formatted size (e.g. `1.2 MB`), and delete/replace buttons.
  - Submission packages a multi-part payload to `/api/user/verify`.
  - Alert confirms submission: "Verification Submitted - Pending review (24-48 hours)".

---

## Module 3: Creative Studio, 3-Step Planner and Dynamic Portfolio

### Test Case 3.1: Service Disciplines and Scope Selection
- **Target Screen**: Studio Tab (`/studio`)
- **Steps**:
  1. Open the **Studio** tab.
  2. In the 3-Step Project Planner, observe Step 1: "What are you making?".
  3. Select from discipline cards (3D Animation, Software Development, Branding, Motion Graphics, Game Assets, AI Consultation).
  4. Verify the starting price dynamically reflects the service starting price from the backend catalog.
- **Expected Results**:
  - Selected card highlights cleanly with green brand border.
  - Base price dynamically updates.

### Test Case 3.2: 3-Step Project Planner and Currency Conversion
- **Target Screen**: Studio Tab -> Project Planner Section
- **Steps**:
  1. **Step 1 (Discipline)**: Select `3D Animation & VFX`.
  2. **Step 2 (Project Description)**: In "Tell us about your project", type: `Character model and 15-second teaser animation for mobile game`.
  3. **Step 3 (Timeline)**: Choose from the timeline buttons:
     - `Rush (1-2 Weeks)`: Verify rush surcharge (+25%) applies to the estimate.
     - `Standard (3-4 Weeks)`: Verify standard calculation (1.0x).
     - `Flexible (1-2 Months)`: Verify flexible timeline calculation.
  4. **Multi-Currency Conversion**:
     - Tap currency pills: `NGN`, `USD`, `GBP`, `EUR`.
     - Verify numeric value updates based on exchange rates (`/api/exchange-rate`).
  5. Tap **Request Formal Proposal**.
- **Expected Results**:
  - Summary card updates in real time with the selected discipline, timeline, and estimated budget.
  - Tapping "Request Formal Proposal" launches `StudioWizardModal` pre-populated with all planner selections.

### Test Case 3.3: Dynamic Featured Work and Project Details Modal (`StudioWorkDetailsModal`)
- **Target Screen**: Studio Tab -> Featured Work Section
- **Steps**:
  1. Scroll down to the "Featured Work" showcase section.
  2. Verify projects load from `/api/studio/portfolio` (with loading spinner and empty state handling).
  3. Tap **View Details** on a project card.
  4. In `StudioWorkDetailsModal`, verify:
     - High-resolution hero image or render.
     - Project Title and Client Name.
     - Discipline badge and completion date.
     - Full project narrative description.
     - Deliverable tags (e.g. `Character Model`, `4K Textures`, `Rigging`).
     - Live Project Link button (if available) triggering external browser.
  5. Tap the close icon to dismiss the modal.
- **Expected Results**:
  - Real database portfolio items render without hardcoded mock fallbacks.
  - Modal provides deep project specifications and link handling.

### Test Case 3.4: Multi-Step Studio Inquiry Wizard
- **Target Screen**: `StudioWizardModal`
- **Steps**:
  1. **Stage 1 (Service & Scope)**: Confirm pre-filled service and sub-scope. Tap **Continue to Timeline & Budget**.
  2. **Stage 2 (Timeline & Budget)**:
     - Select target completion timeline.
     - Select budget preset or enter custom Min/Max amounts.
     - Tap **Continue to Project Brief**.
  3. **Stage 3 (Project Brief & Attachments)**:
     - Enter project description and technical requirements.
     - Attach reference URL or file.
     - Fill contact name and email.
     - Tap **Submit Project Brief**.
- **Expected Results**:
  - Stepper indicators reflect current stage (1 of 3, 2 of 3, 3 of 3).
  - Submitting dispatches payload to backend `/api/contact`.
  - Alert displays submission confirmation.

---

## Module 4: Studio Orders and Production Deliverables

### Test Case 4.1: Orders Section Overview
- **Target Screen**: Dashboard -> Orders Tab
- **Steps**:
  1. Navigate to **Orders** section in the Dashboard.
  2. Observe list of active and completed orders.
  3. Verify status badges: `pending` (amber), `in_progress` (blue), `completed` (green), `cancelled` (red).
  4. Verify budget breakdown: Total Amount, Amount Paid, and Remaining Balance.
- **Expected Results**:
  - Orders list matches user records.
  - If balance remains unpaid, an outstanding balance warning badge is visible.

### Test Case 4.2: Order Details Modal (`OrderDetailsModal`)
- **Target Screen**: Dashboard -> Orders -> Tap any Order Card
- **Steps**:
  1. Tap an order to open `OrderDetailsModal`.
  2. Verify project header: Service Title, Order ID, Status, Start Date, Delivery Date.
  3. Check the **Deliverables** tab:
     - Verify files are grouped and formatted with appropriate icons (3D model icon for `.blend`/`.fbx`, Video icon for `.mp4`, Image icon for `.png`, Archive icon for `.zip`).
     - Verify file size formatting (e.g. `45.2 MB`, `1.2 GB`).
     - Tap **Download File** on any asset -> confirm download trigger / deep link.
  4. Check the **Client Brief & Attachments** tab:
     - View original brief specifications.
     - Tap **Upload Revision Attachment** -> select test file -> verify it appends to the brief list.
  5. Check Financial Settlement:
     - If order has an unpaid balance, observe **Pay Outstanding Balance** button.
     - Tap **Pay Outstanding Balance** -> verify `PaymentCheckoutModal` launches with the exact balance amount pre-configured.
- **Expected Results**:
  - All asset types render correct category badges and icons.
  - Balance calculation matches `order.amount - order.amountPaid`.
  - File upload simulation succeeds and persists locally in session.

---

## Module 5: Multi-Purpose Payment Gateway and In-App Checkout

### Test Case 5.1: Milestone Payment Plans (Custom Project Offers)
- **Target Screen**: `PaymentCheckoutModal` launched from Custom Offer
- **Steps**:
  1. In Dashboard, go to **Custom Offers** tab.
  2. Tap **Accept Offer** on an available offer.
  3. In `PaymentCheckoutModal`, locate the **Milestone Payment Plan** selector:
     - Select **Full Payment (100%)**: Verify **10% Discount** is applied to total.
     - Select **70% Deposit**: Verify **5% Discount** is applied to the 70% installment.
     - Select **50% Deposit**: Verify 50% split without discount.
  4. Observe the summary breakdown updating dynamically.
- **Expected Results**:
  - Discounts calculate accurately in Kobo and Naira.
  - Breakdown displays: Base Amount, Plan Discount, Net Payable.

### Test Case 5.2: Promotional Voucher / Coupon Code
- **Target Screen**: `PaymentCheckoutModal` -> Promo Code Section
- **Steps**:
  1. In the checkout modal, enter an invalid coupon code: `INVALID99` and tap **Apply**.
  2. Verify error: "Invalid or expired coupon code."
  3. Enter valid coupon code: `BRAVE20` (or active promotion) and tap **Apply**.
  4. Verify green coupon badge appears with percentage discount (e.g. `20% OFF`).
  5. Tap the **X** icon next to the coupon badge to remove it.
- **Expected Results**:
  - Invalid codes fail gracefully without crashing.
  - Valid codes apply discount to subtotal immediately.
  - Removing the coupon restores the original balance.

### Test Case 5.3: Creator and Team Tipping
- **Target Screen**: `PaymentCheckoutModal` -> Tip Option Selector
- **Steps**:
  1. In checkout modal, observe the tip selector:
     - Tap `5%` -> verify 5% calculated and added to total.
     - Tap `10%` -> verify 10% calculated.
     - Tap `15%` -> verify 15% calculated.
     - Tap `Custom` -> enter custom Naira amount (e.g. `₦2,500`).
     - Tap `No Tip` -> tip resets to ₦0.
- **Expected Results**:
  - Tip updates the final checkout amount transparently in the breakdown card.

### Test Case 5.4: Digital Wallet Deduction and Zero-Charge Settlement
- **Target Screen**: `PaymentCheckoutModal` -> Wallet Offset
- **Preconditions**: User has available wallet balance (e.g. ₦15,000).
- **Steps**:
  1. Launch checkout for an item costing ₦10,000.
  2. Toggle **Use Wallet Balance**:
     - Observe full coverage: "100% Covered by Digital Wallet - Zero gateway charges".
     - Notice Paystack button changes to **Pay with Digital Wallet**.
     - Tap **Pay with Digital Wallet**.
  3. Launch checkout for an item costing ₦25,000:
     - Toggle **Use Wallet Balance**:
     - Observe partial deduction: Wallet applies ₦15,000 offset; remaining ₦10,000 routed to Paystack.
- **Expected Results**:
  - 100% wallet payments call `/api/user/wallet/pay` and bypass card gateway.
  - Partial wallet offsets accurately reduce the Paystack transaction amount.

### Test Case 5.5: Paystack Gateway Simulation and Confirmation Receipt
- **Target Screen**: `PaymentCheckoutModal` -> Completion
- **Steps**:
  1. Initiate payment via Paystack checkout.
  2. Verify payment execution triggers `/api/paystack-verify`.
  3. Upon verification success, observe the **Digital Receipt**:
     - Reference number (e.g. `BW_PAY_...`).
     - Amount paid in Naira.
     - Item title.
     - Timestamp.
     - Payment method badge (`Paystack Checkout` or `Bravework Digital Wallet`).
  4. Tap **Done**.
- **Expected Results**:
  - Receipt displays all transaction metadata clearly.
  - Closing the receipt updates the originating module (order, booking, or course).

---

## Module 6: LMS Academy Portal, Course Details and Classroom

### Test Case 6.1: Database-Backed Course Catalog & Empty State
- **Target Screen**: Academy Tab (`/(tabs)/learn`)
- **Steps**:
  1. Open the **Learn** tab.
  2. Observe loading state while courses fetch from `/api/courses`.
  3. If no courses are published on the backend:
     - Verify explicit empty state card: "No courses currently available" with refresh action.
  4. When courses are loaded:
     - Verify the first course card sits above the fold.
     - Search by keyword and filter by category (3D, Dev, Design) and level (Beginner, Intermediate, Advanced).
- **Expected Results**:
  - Clean database-driven catalog without static fallback fixtures.
  - Search and filter chips update displayed items in real time.

### Test Case 6.2: Comprehensive Course Details Modal (`CourseDetailsModal`)
- **Target Screen**: Academy Tab -> Tap any Course Card
- **Steps**:
  1. In the course catalog, tap a course card (or "View Course Details").
  2. In `CourseDetailsModal`, verify:
     - Course title, subtitle, and category tag.
     - Tuition fee and format options (Online, In-Person, Hybrid).
     - Instructor name, title, and bio.
     - Syllabus breakdown (sessions, duration, and topics).
     - Prerequisites and key learning outcomes.
     - Bundle recommendations (if part of an existing bundle).
     - Share course button (triggers native OS share sheet).
  3. Tap **Enroll in Course**.
- **Expected Results**:
  - Modal launches smoothly and renders all course curriculum details.
  - Tapping "Enroll in Course" triggers the checkout flow.

### Test Case 6.3: Course Bundles and Sharing
- **Target Screen**: Academy Tab -> Sub-tab: **Bundles**
- **Steps**:
  1. Tap the **Bundles** sub-tab.
  2. Browse available course bundles.
  3. Verify bundled courses list, total original price, and bundled discounted price.
  4. Tap the share icon to test bundle sharing.
  5. Tap **Enroll in Bundle** to verify checkout modal launches.
- **Expected Results**:
  - Dynamic bundles load properly with bundled savings highlighted.

### Test Case 6.4: Interactive Course Classroom Modal (`CourseClassroomModal`)
- **Target Screen**: Dashboard -> Enrolled Courses -> Tap Enrolled Course
- **Steps**:
  1. In Dashboard, go to **Courses** section.
  2. Tap an enrolled course to open `CourseClassroomModal`.
  3. **Orientation / Intro Video**:
     - Tap **Watch Course Orientation**.
     - Verify intro video watched state is marked and synced via `/api/user/courses/[id]/intro-watched`.
  4. **Session Curriculum and Live Classroom**:
     - Browse session list (Session 1, 2, 3...).
     - Check live meeting deep link (`session.link`).
     - Check recorded replay deep link (`session.recordingLink`).
  5. **Progress Tracking**:
     - Tap checkbox on Session 1 to mark it complete.
     - Observe progress percentage update (e.g. from 0% to 25%).
     - Complete all remaining sessions in the course.
  6. **Official Certificate Generation**:
     - When progress reaches 100%, observe the **Official Certificate** card unlock.
     - Tap **Download Certificate (PDF)**.
     - Confirm certificate PDF generation request to `/api/user/courses/[id]/certificate`.
  7. **Career Pathway Recommendations**:
     - Scroll to bottom to view next-tier course recommendations.
- **Expected Results**:
  - Progress bar dynamically recalculates upon every session check.
  - Certificate remains locked until 100% completion.
  - Unlocked certificate triggers download action without error.

---

## Module 7: Hardware Rentals Marketplace and Escrow Protection

### Test Case 7.1: Database-Driven Catalog and Empty State
- **Target Screen**: Rentals Tab (`/(tabs)/rentals`)
- **Steps**:
  1. Open the **Rentals** tab.
  2. Verify inventory loads exclusively from `/api/rentals`.
  3. If no hardware is available on backend:
     - Verify explicit empty state: "No rental equipment found" with "List Your Hardware" CTA.
  4. When inventory exists:
     - Filter by category: `All`, `Laptops`, `Workstations`, `Cameras`, `Studios`, `Audio Gear`.
     - Search by keyword (e.g. `RTX`, `MacBook`).
- **Expected Results**:
  - No static hardcoded fallback laptops.
  - Inventory reflects true database state.

### Test Case 7.2: Student Hardware Discount Verification
- **Target Screen**: Rentals Tab -> Inventory Card
- **Steps**:
  1. Sign in as an active student account with verified enrollment.
  2. Observe hardware pricing cards.
- **Expected Results**:
  - "Student Discount Applied" badge appears on eligible hardware with reduced hourly rate.

### Test Case 7.3: Rental Reservation Booking Flow
- **Target Screen**: Rentals Tab -> Tap **Book Hardware**
- **Steps**:
  1. Select a device and tap **Book Hardware**.
  2. In the booking modal:
     - Set duration using +/- stepper (e.g. `4 Hours`).
     - Select booking start date and start time.
  3. Verify Escrow Fee Breakdown:
     - Base Rental Fee (Duration x Hourly Rate).
     - Refundable Security Deposit (20% default, min ₦10,000, capped at 40%).
     - Total Required Payment.
  4. Tap **Confirm & Pay Reservation**.
- **Expected Results**:
  - Booking dispatches to `/api/user/rentals/book`.
  - Redirects to checkout to finalize escrow deposit.

### Test Case 7.4: Hardware Owner Device Listing (`RentalFormModal`)
- **Target Screen**: Dashboard -> Rentals Tab -> **List Device**
- **Steps**:
  1. In Dashboard Rentals tab, tap **List Device**.
  2. If user is unverified, observe verification requirement prompt.
  3. If verified, fill in the rental form (Device Name, Type, Hourly Rate, CPU, RAM, Storage, OS, Description).
  4. Tap **Save Listing**.
- **Expected Results**:
  - New device listing appears in user's listed hardware and in marketplace catalog.

### Test Case 7.5: Hardware Handover Inspection Flow (`HandoverModal`)
- **Target Screen**: Dashboard -> Bookings Tab -> Active Paid Booking
- **Sub-flow A: Pick-Up Inspection (Equipment Handover)**:
  1. Locate an accepted, paid booking. Tap **Inspect & Pick Up**.
  2. Observe the 5-point pick-up checklist (Power On, Screen Quality, Chassis Condition, Cables/Ports, Specification Match).
  3. Confirm validation blocks submission if any item is unchecked.
  4. Check all 5 items, add optional notes, and tap **Confirm Pick-Up**.
- **Sub-flow B: Return Inspection and Escrow Release**:
  1. At end of rental period, tap **Verify Return**.
  2. Observe the 4-point return checklist (Accounts Signed Out, Hardware Undamaged, Accessories Returned, Normal State).
  3. Check all 4 items and tap **Confirm Return & Release Deposit**.
- **Expected Results**:
  - Pick-up transitions booking to `in_progress`.
  - Return transitions booking to `completed` and triggers deposit refund to renter and net payout to owner.

---

## Module 8: Hub Lounge, Item Editor and Starlink Wi-Fi Booster

### Test Case 8.1: Database-Backed Refreshments and Passes
- **Target Screen**: Hub Tab (`/(tabs)/hub`)
- **Steps**:
  1. Open the **Hub** tab.
  2. Verify refreshments load from `/api/hub/snacks` and passes load from `/api/hub/wifi/passes`.
  3. If nothing is returned: verify empty state cards for both menu and passes.
  4. Filter refreshments by category: `All`, `Snacks`, `Beverages`, `Meals`.
- **Expected Results**:
  - Hardcoded fallback items are removed; displays dynamic items.

### Test Case 8.2: In-App Pass and Refreshment Editor (`HubItemEditorModal`)
- **Target Screen**: Hub Tab -> Admin / Staff Controls
- **Preconditions**: Authenticated as Admin or Hub Manager.
- **Steps**:
  1. Locate the **+ Add Pass** or **+ Add Item** button in the Hub header.
  2. **Create Wi-Fi Pass**:
     - Select mode: `Wi-Fi Pass`.
     - Enter Pass Name: e.g. `Weekend Unlimited Pass`.
     - Enter Duration (Minutes): `2880` (48 hours).
     - Enter Price in Naira: `₦4,500`.
     - Enter Badge Label: `Best Value`.
     - Tap **Save Item**.
  3. **Create Refreshment Item**:
     - Select mode: `Refreshment`.
     - Enter Name: `Cold Brew Nitrogen Coffee`.
     - Select Category: `Beverages`.
     - Enter Price: `₦2,000`.
     - Enter Bonus Wi-Fi Minutes: `45`.
     - Enter Dietary Tags: `Vegan, Sugar-Free`.
     - Tap **Save Item**.
  4. **Edit Existing Item**:
     - Tap the edit icon on an existing item -> change price or name -> save.
- **Expected Results**:
  - Modal writes through the API and automatically refreshes the menu and passes list.

### Test Case 8.3: Refreshment Ordering & In-App Checkout
- **Target Screen**: Hub Tab -> Menu Card
- **Steps**:
  1. Tap **Order** on any refreshment.
  2. In `PaymentCheckoutModal`, complete payment via Wallet or Paystack.
- **Expected Results**:
  - Order completes, displays receipt, and credits bonus Wi-Fi minutes if configured.

### Test Case 8.4: Standalone Wi-Fi Pass Purchase & Countdown Timer HUD
- **Target Screen**: Hub Tab -> Wi-Fi Booster Section
- **Steps**:
  1. Select a Wi-Fi pass and tap **Purchase Pass**.
  2. Complete checkout -> voucher code is generated and activated.
  3. Observe the Active Internet Session HUD banner:
     - Remaining minutes decrementing countdown.
     - Bandwidth rate limit (e.g. `Starlink High-Speed - 150 Mbps`).
  4. Wait 60 seconds; confirm the countdown timer decrements.
- **Expected Results**:
  - Live session updates without freezing or crashing UI.

---

## Module 9: Digital Wallet and Nigerian Bank Settlements

### Test Case 9.1: Wallet Balance and Earnings Breakdown
- **Target Screen**: Dashboard -> Wallet Tab (`WalletSection`)
- **Steps**:
  1. In Dashboard, navigate to **Wallet** tab.
  2. Verify Available Balance card in Naira and breakdown (Referral, Rental, Used).
  3. Verify linked bank account display with masked account number (e.g. `•••• 6789`).
- **Expected Results**:
  - Numbers format cleanly in Naira with comma separators.

### Test Case 9.2: Bank Selection and Real-Time NUBAN Resolution (`PayoutModal`)
- **Target Screen**: Dashboard -> Wallet -> **Request Payout**
- **Steps**:
  1. Tap **Request Payout**.
  2. Select Destination Bank from catalog of Nigerian banks (GTBank, Access, Zenith, First Bank, UBA, Kuda, OPay, PalmPay, Moniepoint, etc.).
  3. In Account Number, type 10 digits (e.g. `0123456789`).
  4. Observe resolving indicator spinner and verify verified account holder name resolves automatically.
  5. Test minimum withdrawal threshold (₦5,000) and verify ₦100 flat transfer fee breakdown.
  6. Tap **Confirm Payout Request**.
- **Expected Results**:
  - Validations enforce 10-digit NUBAN and minimum threshold.
  - Successful payout dispatches `POST /api/user/wallet/payout` and deducts wallet balance.

---

## Module 10: In-App Notifications Center

### Test Case 10.1: Category Filtering and Read States
- **Target Screen**: Dashboard -> Notifications Tab (`NotificationsSection`)
- **Steps**:
  1. In Dashboard, open **Notifications** tab.
  2. Filter by `All`, `Unread`, `Offers`, `Projects & Bookings`.
  3. Tap checkmark on an unread notification to toggle read state.
  4. Tap **Mark All as Read**; confirm unread badge in header resets to 0.
- **Expected Results**:
  - Filtering and bulk read state updates smoothly.

### Test Case 10.2: Deep-Link Click-Through and Background Polling
- **Target Screen**: `NotificationsSection`
- **Steps**:
  1. Tap an order notification -> verify routing to `OrderDetailsModal`.
  2. Tap an offer notification -> verify routing to `CustomOfferModal`.
  3. Keep Dashboard open for 35 seconds without interaction.
- **Expected Results**:
  - 30-second polling interval polls fresh notifications in the background.

---

## Module 11: AI Customer Service Assistant (Workspace App)

### Test Case 11.1: Persistent Floating Launcher and Tab Clearance
- **Target Screen**: Workspace App - All Tabs
- **Steps**:
  1. Switch across Studio, Learn, Rentals, Hub, and Dashboard tabs.
  2. Verify the floating Ask AI button (`FloatingAIAssistantButton`) is visible and elevated.
  3. Check bottom spacing: verify button is clear of the bottom tab bar and does not block the right-most tab icon.
- **Expected Results**:
  - Optimal visual positioning and elevation.

### Test Case 11.2: Interactive Chat and Deep Linking
- **Target Screen**: `AICustomerServiceModal`
- **Steps**:
  1. Tap the floating AI button to open `AICustomerServiceModal`.
  2. Tap starter chip: "What services does Bravework Studio provide?".
  3. Type custom inquiry: "I want to rent an animation PC in Lagos".
  4. On response, tap the structured recommendation card "Workstation Rentals".
- **Expected Results**:
  - AI modal dismisses and app navigates directly to the Rentals tab (`/(tabs)/rentals`).

### Test Case 11.3: Human Escalation and Conversation Reset
- **Target Screen**: `AICustomerServiceModal`
- **Steps**:
  1. Type an unhandled custom inquiry: "Can you provide custom underwater drone filming?".
  2. Verify escalation prompt requesting contact email.
  3. Submit email and confirm escalation logging.
  4. Tap the reset icon in header to clear conversation.
- **Expected Results**:
  - Escalation captures contact details; reset restores initial greeting.

---

## Module 12: Offline Content Caching and Storage Persistence

### Test Case 12.1: Disconnected / Airplane Mode Simulation
- **Target Screen**: Workspace App - Any Tab
- **Steps**:
  1. Browse Learn, Rentals, and Hub tabs while connected to populate cache.
  2. Enable Airplane Mode or stop local backend.
  3. Switch between Learn, Rentals, and Hub tabs.
- **Expected Results**:
  - Amber `OfflineBanner` displays: "You are browsing in offline mode. Showing cached data."
  - Previously viewed courses, hardware, and lounge items continue to display without crash.

### Test Case 12.2: Reconnection and Cache Refresh
- **Steps**:
  1. Disable Airplane Mode / restore backend.
  2. Tap **Retry** on `OfflineBanner`.
- **Expected Results**:
  - Banner dismisses and fresh database content loads.

---

## Module 13: Kids App Multilingual Edutainment Home Screen

### Test Case 13.1: Child Explorer Greeting and 4-Language Live Switcher
- **Target Screen**: Kids App - Home (`/(tabs)`)
- **Steps**:
  1. Launch Kids App (`npm run dev:kids`).
  2. Verify top greeting addresses the child explorer by name.
  3. Locate 4-Language switcher row: `English (EN)`, `Hausa (HA)`, `Igbo (IG)`, `Yoruba (YO)`.
  4. Tap each language chip and verify episode titles, synopses, and tags translate dynamically.
- **Expected Results**:
  - Instant localization across all 4 supported languages.

### Test Case 13.2: Free Un-Paywalled Video Streaming
- **Target Screen**: Kids App - Home Tab
- **Steps**:
  1. Browse curated video lessons.
  2. Tap **Watch Lesson** on any episode.
- **Expected Results**:
  - Video player modal opens immediately with zero paywalls.

### Test Case 13.3: Community Project Showcase
- **Target Screen**: Kids App - Home Tab -> Community Showcase Section
- **Steps**:
  1. Scroll down to Community Showcase section.
  2. Verify published kids projects load from `/api/kids/projects`.
  3. View project cards (creator name, age, title, preview render).
- **Expected Results**:
  - Shows real published community creations.

---

## Module 14: Kids Courses Catalog and Details Modal (`KidCourseDetailsModal`)

### Test Case 14.1: Kids Courses Catalog Browsing
- **Target Screen**: Kids App - Learn Tab (`/(tabs)/learn`)
- **Steps**:
  1. In Kids App, tap the **Learn** tab.
  2. Verify kids courses load from `/api/courses?audience=kids`.
  3. If no courses published: observe clean empty state.
  4. When courses present: observe course cards with age badges, format tags, and lesson counts.
- **Expected Results**:
  - Database-backed kids courses load without inventing mock age ranges or tools.

### Test Case 14.2: Kids Course Details Modal (`KidCourseDetailsModal`)
- **Target Screen**: Kids App -> Learn -> Tap any Kids Course
- **Steps**:
  1. Tap a kids course card to launch `KidCourseDetailsModal`.
  2. Verify:
     - Hero banner and course title.
     - Recommended age group badge (e.g. `Ages 6-10`).
     - Course duration and lesson count.
     - Skills taught tags (e.g. `Creative Coding`, `Digital Art`, `Storytelling`).
     - Curriculum syllabus listing.
  3. Tap **Enroll Explorer** -> confirm action launches enrollment.
- **Expected Results**:
  - Child-friendly modal presents course information clearly.

---

## Module 15: Kids Interactive Lesson Quizzes and Explorer Badges

### Test Case 15.1: Localized Post-Lesson Quiz (`LessonQuizModal`)
- **Target Screen**: Kids App -> Learn -> Tap Episode Quiz
- **Steps**:
  1. Select an episode and tap **Start Quiz**.
  2. Select wrong answer: verify red highlight and explanatory card.
  3. Select correct answer: verify green highlight and celebratory feedback.
  4. Advance through all questions.
- **Expected Results**:
  - Interactive validation with clear educational feedback.

### Test Case 15.2: Star Scoring and Badge Unlocking
- **Target Screen**: `LessonQuizModal` -> Results
- **Steps**:
  1. Score 100%: verify 3 stars awarded.
  2. Score 70%: verify 2 stars awarded.
  3. Complete quiz in Hausa, Igbo, or Yoruba: verify **Nigerian Language Hero** badge unlocks.
  4. Check Home screen badges row: verify unlocked badges display in vibrant colors.
- **Expected Results**:
  - Stars accumulate to child profile; badges unlock accurately.

---

## Module 16: Kids Multi-Child Profiles and Database Persistence

### Test Case 16.1: Database-Backed Profiles and Empty State
- **Target Screen**: Kids App -> Child Profile Chip (top left)
- **Steps**:
  1. Tap active child profile chip to open `ChildProfileModal`.
  2. Verify profiles load from `/api/user/kids/profiles` via `useKidsProfiles`.
  3. If parent has no profiles on backend: verify "No child profiles yet - Add your first explorer" empty state.
- **Expected Results**:
  - Profiles reflect real database records.

### Test Case 16.2: Parental Math Gate Security Challenge
- **Target Screen**: `ChildProfileModal` -> **+ Add Explorer**
- **Steps**:
  1. In `ChildProfileModal`, tap **+ Add Explorer Profile**.
  2. Observe Parental Math Gate prompt: e.g. "What is 8 x 7?".
  3. Enter incorrect answer (`40`) -> confirm rejection: "Incorrect answer. Please try again."
  4. Enter correct answer (`56`) -> confirm profile creation form unlocks.
- **Expected Results**:
  - Math challenge protects profile creation and edits from children.

### Test Case 16.3: Adding a New Child Profile
- **Target Screen**: `ChildProfileModal` (unlocked)
- **Steps**:
  1. Enter child name: `Zainab`.
  2. Select age group: `7-9`.
  3. Select avatar: `Rocket`.
  4. Select preferred language: `Hausa (HA)`.
  5. Tap **Save Explorer Profile**.
- **Expected Results**:
  - Profile saves to `/api/user/kids/profiles` and becomes the active profile.

---

## Module 17: Kids AI Customer Service Assistant

### Test Case 17.1: Floating Ask AI Button in Kids App
- **Target Screen**: Kids App - All Tabs
- **Steps**:
  1. Observe the floating Ask AI assistant button at bottom right in the Kids App layout.
  2. Verify it floats above content and maintains clearance from the bottom tab bar.
  3. Tap the button.
- **Expected Results**:
  - Launches Kids App `AICustomerServiceModal` with child-friendly greeting.

### Test Case 17.2: Kids Support Queries and Course Guidance
- **Target Screen**: Kids App -> `AICustomerServiceModal`
- **Steps**:
  1. Ask: "What animation courses can a 7-year-old learn?".
  2. Observe AI recommendations tailored for young learners.
  3. Tap recommendation link to navigate to the kids course.
- **Expected Results**:
  - Responses guide young learners and parents to relevant kids curriculum.

---

## Module 18: Kids Parents Dashboard and Family Administration

### Test Case 18.1: Parents Dashboard Entry Gate
- **Target Screen**: Kids App - **Parents** Tab (`/(tabs)/parents`)
- **Steps**:
  1. Tap the **Parents** tab.
  2. Solve the multiplication challenge to unlock the portal.
- **Expected Results**:
  - Unlocks full parental dashboard upon correct solution.

### Test Case 18.2: Family Overview and Parental Controls
- **Target Screen**: `ParentsDashboardScreen` (unlocked)
- **Steps**:
  1. Verify Total Family Stars and Total Lessons Completed across all children.
  2. Toggle **Screen Time Limit** switch to ON.
  3. Toggle **Sound & Music Effects** switch to OFF.
  4. Test parent account login and logout.
- **Expected Results**:
  - Aggregated metrics reflect all child accounts; settings persist.

---

## Manual Testing Sign-Off Checklist Template

| Module | Feature Area | Test Status | Tester Name | Execution Date | Notes / Observations |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | Auth: Guest View & Signup | [ ] PASS / [ ] FAIL | | | |
| **01** | Auth: Login & MFA OTP | [ ] PASS / [ ] FAIL | | | |
| **01** | Auth: Intent-Driven Routing | [ ] PASS / [ ] FAIL | | | |
| **02** | Dashboard: Profile & KYC Verification | [ ] PASS / [ ] FAIL | | | |
| **02** | Common: UserStatusBar Navigation | [ ] PASS / [ ] FAIL | | | |
| **03** | Studio: 3-Step Planner & Currency | [ ] PASS / [ ] FAIL | | | |
| **03** | Studio: Dynamic Portfolio & Work Details Modal | [ ] PASS / [ ] FAIL | | | |
| **03** | Studio: Multi-Step Inquiry Wizard | [ ] PASS / [ ] FAIL | | | |
| **04** | Orders: Deliverables & Balance Settlement | [ ] PASS / [ ] FAIL | | | |
| **05** | Checkout: Milestone Payment Plans | [ ] PASS / [ ] FAIL | | | |
| **05** | Checkout: Promo Coupons & Tipping | [ ] PASS / [ ] FAIL | | | |
| **05** | Checkout: Digital Wallet Offsets | [ ] PASS / [ ] FAIL | | | |
| **06** | Academy: DB Courses Catalog & Empty State | [ ] PASS / [ ] FAIL | | | |
| **06** | Academy: CourseDetailsModal & Curriculum | [ ] PASS / [ ] FAIL | | | |
| **06** | Academy: Classroom Player & Certificate | [ ] PASS / [ ] FAIL | | | |
| **07** | Rentals: DB Catalog & Empty State | [ ] PASS / [ ] FAIL | | | |
| **07** | Rentals: Pick-up & Return Handover | [ ] PASS / [ ] FAIL | | | |
| **08** | Hub: Lounge Menu & Refreshment Orders | [ ] PASS / [ ] FAIL | | | |
| **08** | Hub: In-App Pass & Item Editor Modal | [ ] PASS / [ ] FAIL | | | |
| **08** | Hub: Starlink Wi-Fi Booster & HUD Timer | [ ] PASS / [ ] FAIL | | | |
| **09** | Wallet: Bank Selection & NUBAN Debounce | [ ] PASS / [ ] FAIL | | | |
| **09** | Wallet: Minimum Threshold & Payout | [ ] PASS / [ ] FAIL | | | |
| **10** | Notifications: Filters, Read & Polling | [ ] PASS / [ ] FAIL | | | |
| **11** | AI Assistant (Workspace): Chat & Deep Links | [ ] PASS / [ ] FAIL | | | |
| **12** | Offline: Cache Fallback & Banner | [ ] PASS / [ ] FAIL | | | |
| **13** | Kids: Multilingual Streaming (4 Langs) | [ ] PASS / [ ] FAIL | | | |
| **13** | Kids: Community Projects Showcase | [ ] PASS / [ ] FAIL | | | |
| **14** | Kids: DB Courses & KidCourseDetailsModal | [ ] PASS / [ ] FAIL | | | |
| **15** | Kids: Lesson Quizzes & Badge Unlocking | [ ] PASS / [ ] FAIL | | | |
| **16** | Kids: DB Profiles, useKidsProfiles & Math Gate | [ ] PASS / [ ] FAIL | | | |
| **17** | Kids: Floating Ask AI Button & Chat Modal | [ ] PASS / [ ] FAIL | | | |
| **18** | Kids: Parents Dashboard & Controls | [ ] PASS / [ ] FAIL | | | |
| **19** | Observability: x-request-id & Sentry Logs | [ ] PASS / [ ] FAIL | | | |

---

## Defect Severity Classification

When reporting bugs or test failures during manual test runs, classify each defect using this matrix:

1. **Blocker (Severity 1)**:
   - Application crashes, infinite loading loops, or complete failure of critical business flows (e.g. inability to login, pay, book hardware, or complete KYC).
2. **Critical (Severity 2)**:
   - A primary feature is non-functional without a workaround (e.g. incorrect deposit calculation, session completion not syncing, or parental gate failure).
3. **Major (Severity 3)**:
   - Feature is functional but yields inconsistent states or visual glitches (e.g. unread badge count mismatch, offline banner stuck after reconnecting).
4. **Minor (Severity 4)**:
   - Cosmetic discrepancies, minor spacing, or localization typo that does not impede usability.
