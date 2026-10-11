# Bravework Mobile Applications - Comprehensive Manual Testing Plan

## Overview

This document provides an exhaustive, step-by-step manual testing procedure for all features built across the Bravework Mobile monorepo:
1. **Workspace App (`apps/workspace-app`)**: Professional hub for Creative Studio, Academy Student LMS, Hardware Rentals Marketplace, Hub Lounge, Digital Wallet, and AI Customer Service.
2. **Kids App (`apps/kids-app`)**: Playful edutainment hub featuring free multilingual streaming, interactive post-lesson quizzes, multi-child profiles, and parental security gates.

---

## Testing Prerequisites and Environment Setup

### 1. Backend Server Setup
- Ensure the Bravework Studio backend API server is running (default: `http://localhost:3000` or local network IP).
- In `c:\Users\USER\bravework-mobile\.env`:
  - For local simulator: `EXPO_PUBLIC_API_URL=http://localhost:3000`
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
  2. Select any hardware item (e.g. "Mobile Studio Workstation Pro") and tap **Book Hardware**.
  3. Observe redirection to `/auth/login`.
  4. Note the top banner: "Pending Action Saved: Book Hardware".
  5. Enter valid credentials and tap **Sign In**.
- **Expected Results**:
  - The login screen explicitly indicates the saved action intent.
  - Upon successful login, the app redirects back to the **Rentals** tab (or target tab).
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

### Test Case 2.1: Dynamic Dashboard Header and Unread Badge
- **Target Screen**: Dashboard (`/(tabs)`)
- **Steps**:
  1. Verify the authenticated user's full name, email, and role badges (`Member`, `Instructor`, or `Admin`).
  2. Verify KYC badge (`Verified` in green or `Unverified` in amber).
  3. Observe the notification bell icon.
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

## Module 3: Creative Studio and Project Proposals

### Test Case 3.1: Service Catalog and Sub-Service Accordion
- **Target Screen**: Studio Tab (`/studio`)
- **Steps**:
  1. Open the **Studio** tab.
  2. Browse through service disciplines (3D Animation, Software Development, Branding, Motion Graphics, Game Assets, AI Consultation).
  3. Tap any service card to expand its sub-service offerings, included deliverables, and production pipeline.
  4. Tap again to collapse.
- **Expected Results**:
  - Smooth expansion and collapse.
  - Shows verified starting prices in Naira (e.g. `From ₦250,000`).

### Test Case 3.2: Interactive Studio Scope Configurator
- **Target Screen**: Studio Tab -> Scope Configurator Section
- **Steps**:
  1. Select Service Discipline: `3D Animation & VFX`.
  2. Select Sub-Scope: e.g. `Character Modeling & Rigging`.
  3. Select Complexity Tier:
     - Tap `Standard (1.0x)` -> note estimate.
     - Tap `High-Fidelity (1.5x)` -> verify estimate increases by 50%.
     - Tap `Enterprise Pipeline (2.2x)` -> verify estimate scales by 2.2x.
  4. Select Turnaround Speed:
     - Toggle from `Standard Delivery` to `Expedited Rush (+25%)`.
     - Verify 25% surcharge applies to the estimate.
  5. Currency Conversion:
     - Tap currency pills: `NGN`, `USD`, `GBP`, `EUR`.
     - Verify numeric value updates based on exchange rates (`/api/exchange-rate`).
  6. Tap **Request Formal Proposal**.
- **Expected Results**:
  - Real-time calculations update instantly with zero delay.
  - Tapping "Request Formal Proposal" launches `StudioWizardModal` pre-populated with the chosen discipline, complexity, and budget.

### Test Case 3.3: Multi-Step Studio Inquiry Wizard
- **Target Screen**: `StudioWizardModal`
- **Steps**:
  1. **Stage 1 (Service & Scope)**: Confirm pre-filled service and sub-scope. Tap **Continue to Timeline & Budget**.
  2. **Stage 2 (Timeline & Budget)**:
     - Select target completion timeline (e.g. `2-4 Weeks`).
     - Select a budget preset or enter custom Min/Max amounts.
     - Tap **Continue to Project Brief**.
  3. **Stage 3 (Project Brief & Attachments)**:
     - Enter project description: `High-poly superhero character model for animated teaser`.
     - Enter technical requirements: `Blender format, 4K textures, humanoid rig`.
     - Attach reference URL or mock file.
     - Fill contact name and email.
     - Tap **Submit Project Brief**.
- **Expected Results**:
  - Stepper indicators reflect current stage (1 of 3, 2 of 3, 3 of 3).
  - Validation requires mandatory brief text.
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

## Module 6: LMS Academy Portal and Interactive Classroom

### Test Case 6.1: Course Catalog Browsing, Search and Multi-Filtering
- **Target Screen**: Academy Tab (`/(tabs)/learn`)
- **Steps**:
  1. Open the **Learn** tab.
  2. Type in search bar: e.g. `Blender` or `React`.
  3. Filter by Category: `All`, `3D & Animation`, `Software Dev`, `Design`.
  4. Filter by Level: `All`, `Beginner`, `Intermediate`, `Advanced`.
  5. Clear filters and observe reset.
- **Expected Results**:
  - Course cards filter in real-time as search terms or chips change.
  - Results show course thumbnail, instructor name, duration, rating, and tuition fee.

### Test Case 6.2: Multi-Course Bundles Browsing
- **Target Screen**: Academy Tab -> Sub-tab: **Bundles**
- **Steps**:
  1. Tap the **Bundles** sub-tab.
  2. Browse curated course packages (e.g. "Full-Stack Creative Suite").
  3. Check bundled courses list, total original price, and bundled discounted price.
  4. Tap **Enroll in Bundle**.
- **Expected Results**:
  - Bundle discount is explicitly highlighted.
  - Enrollment launches `PaymentCheckoutModal` configured with bundle item IDs.

### Test Case 6.3: Course Enrollment Flow (Guest vs Authenticated)
- **Target Screen**: Academy Tab -> Course Card
- **Steps**:
  1. While logged out, tap **Enroll Now** on any course.
  2. Verify intent capture redirects to login with intent: `enroll_course`.
  3. After logging in, verify checkout modal automatically opens for that course.
- **Expected Results**:
  - Seamless redirection preserves user course selection.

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

### Test Case 7.1: Rental Catalog Search and Category Filtering
- **Target Screen**: Rentals Tab (`/(tabs)/rentals`)
- **Steps**:
  1. Open the **Rentals** tab.
  2. Browse available inventory.
  3. Filter by Category: `All`, `Laptops`, `Workstations`, `Cameras`, `Studios`, `Audio Gear`.
  4. Search by keyword: e.g. `RTX` or `MacBook`.
- **Expected Results**:
  - Inventory updates dynamically.
  - Hardware cards show hourly rate, CPU, RAM, GPU, OS, and location.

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
     - Select booking start date.
     - Select start time (e.g. `10:00 AM`).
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
  3. If verified, fill in the rental form:
     - Device Name: `Dell Precision 5820 Workstation`.
     - Device Type: `Workstation`.
     - Hourly Rate: `₦3,500`.
     - Processor: `Intel Xeon W-2245`.
     - RAM: `64GB DDR4`.
     - Storage: `2TB NVMe SSD`.
     - OS: `Windows 11 Pro`.
     - Description: `High-performance 3D rendering and simulation workstation`.
  4. Tap **Save Listing**.
- **Expected Results**:
  - New device listing appears in user's listed hardware and in marketplace catalog.

### Test Case 7.5: Hardware Handover Inspection Flow (`HandoverModal`)
- **Target Screen**: Dashboard -> Bookings Tab -> Active Paid Booking
- **Sub-flow A: Pick-Up Inspection (Equipment Handover)**:
  1. Locate an accepted, paid booking. Tap **Inspect & Pick Up**.
  2. Observe the 5-point pick-up checklist:
     - Item 1: Power On & OS Boot Check.
     - Item 2: Screen & Display Quality.
     - Item 3: Chassis & Cosmetic Condition.
     - Item 4: Charging Cable & Ports.
     - Item 5: Hardware Specification Matching.
  3. Attempt to confirm with only 3 items checked -> verify error: "Incomplete Inspection - Please complete all mandatory inspection items".
  4. Check all 5 items.
  5. Add optional notes: `Power adapter and mouse received in good condition`.
  6. Tap **Confirm Pick-Up**.
- **Sub-flow B: Return Inspection and Escrow Release**:
  1. At end of rental period, tap **Verify Return**.
  2. Observe the 4-point return checklist:
     - Item 1: Personal Accounts Signed Out.
     - Item 2: Hardware Undamaged.
     - Item 3: All Accessories Returned.
     - Item 4: Normal Operating State.
  3. Check all 4 items and tap **Confirm Return & Release Deposit**.
- **Expected Results**:
  - Enforces 100% completion before handover transitions.
  - Pick-up transitions booking to `in_progress`.
  - Return transitions booking to `completed` and triggers deposit refund to renter and net payout to owner.

### Test Case 7.6: Booking Reschedule, Escrow Dispute and Cancellation
- **Target Screen**: Dashboard -> Bookings Tab
- **Steps**:
  1. **Reschedule**: Tap **Reschedule** on a booking -> select new start time and duration -> submit -> verify booking updates.
  2. **Cancel**: Tap **Cancel Booking** -> enter cancellation reason in `ReasonModal` -> verify cancellation logs.
  3. **Dispute**: Tap **File Dispute** -> enter dispute explanation in `ReasonModal` -> submit -> verify booking status transitions to disputed and notifies support.
- **Expected Results**:
  - Mandatory justification reasons required for destructive actions.

---

## Module 8: Hub Lounge and Starlink Wi-Fi Booster

### Test Case 8.1: Lounge Refreshment Menu
- **Target Screen**: Hub Tab (`/(tabs)/hub`)
- **Steps**:
  1. Open the **Hub** tab.
  2. Browse refreshment catalog.
  3. Filter by category: `All`, `Snacks`, `Beverages`, `Meals`, `Wi-Fi Passes`.
  4. Verify item details: name, price, prep time, dietary tags.
- **Expected Results**:
  - Category filters update the displayed menu items instantly.

### Test Case 8.2: Refreshment Ordering and In-App Checkout
- **Target Screen**: Hub Tab -> Menu Card
- **Steps**:
  1. Tap **Order** on any refreshment (e.g. "Artisan Espresso" or "Lounge Club Sandwich").
  2. Verify `PaymentCheckoutModal` launches with the item title and exact price in Kobo.
  3. Complete payment with Digital Wallet or Paystack.
- **Expected Results**:
  - Order completes and displays digital receipt.

### Test Case 8.3: Standalone Starlink Wi-Fi Passes
- **Target Screen**: Hub Tab -> Wi-Fi Booster Section
- **Steps**:
  1. View available Wi-Fi passes:
     - 1 Hour Pass (₦500)
     - 3 Hours Pass (₦1,200)
     - Full Day Unlimited Pass (₦2,500)
  2. Tap **Purchase Pass** on the 1 Hour Pass.
  3. Complete checkout.
- **Expected Results**:
  - Wi-Fi voucher code is generated upon purchase.

### Test Case 8.4: Voucher Claim and Code Redemption
- **Target Screen**: Hub Tab -> Claim Section
- **Steps**:
  1. Enter contact phone number to claim free welcome pass.
  2. Enter generated or issued Wi-Fi Voucher Code into the code input.
  3. Tap **Activate Internet Session**.
- **Expected Results**:
  - Active session activates.

### Test Case 8.5: Live Session HUD and Countdown Timer
- **Target Screen**: Hub Tab -> Active Session HUD
- **Steps**:
  1. Observe the Active Internet Session HUD banner:
     - Remaining minutes countdown.
     - Bandwidth rate limit (e.g. `Starlink High-Speed - 150 Mbps`).
     - MAC address binding.
  2. Wait 60 seconds and observe the minute counter decrementing.
- **Expected Results**:
  - Timer decrements every minute without freezing UI.

---

## Module 9: Digital Wallet and Nigerian Bank Settlements

### Test Case 9.1: Wallet Balance and Earnings Breakdown
- **Target Screen**: Dashboard -> Wallet Tab (`WalletSection`)
- **Steps**:
  1. In Dashboard, navigate to **Wallet** tab.
  2. Verify Available Balance card in Naira.
  3. Check Earnings Breakdown:
     - Referral Commission Earnings.
     - Equipment Rental Earnings.
     - Disbursed / Used Amount.
  4. Verify linked bank account display with masked account number (e.g. `•••• 6789`).
- **Expected Results**:
  - Numbers format cleanly in Naira with comma separators.

### Test Case 9.2: Bank Selection and Real-Time NUBAN Resolution (`PayoutModal`)
- **Target Screen**: Dashboard -> Wallet -> **Request Payout**
- **Steps**:
  1. Tap **Request Payout**.
  2. In `PayoutModal`, tap the Destination Bank selector:
     - Verify catalog of Nigerian banks (GTBank, Access, Zenith, First Bank, UBA, FCMB, Kuda, OPay, PalmPay, Moniepoint, etc.).
     - Select `Guaranty Trust Bank (GTBank)`.
  3. In the Account Number field, type 9 digits: `012345678`.
     - Notice account name remains empty.
  4. Type the 10th digit: `0123456789`.
     - Observe resolving indicator spinner.
     - Notice verified account holder name resolves automatically (e.g. `Adewale O. Johnson`).
- **Expected Results**:
  - Strict 10-digit NUBAN validation.
  - Automatic debounce triggers account name resolution.

### Test Case 9.3: Minimum Withdrawal Enforcement and Transfer Fee Breakdown
- **Target Screen**: `PayoutModal`
- **Steps**:
  1. Enter an amount below minimum: `₦2,000`.
  2. Verify error indicator: Minimum withdrawal is ₦5,000.
  3. Enter valid amount: `₦10,000` (or tap **Max** button).
  4. Observe the payout breakdown:
     - Withdrawal Amount: `₦10,000`
     - Flat Transfer Fee: `₦100`
     - Total Wallet Debit: `₦10,100`
     - Net Bank Deposit: `₦10,000`
  5. Tap **Confirm Payout Request**.
- **Expected Results**:
  - Validations block payouts under ₦5,000 and payouts exceeding available balance.
  - Successful payout dispatches `POST /api/user/wallet/payout` and deducts balance.

---

## Module 10: In-App Notifications Center

### Test Case 10.1: Category Filtering
- **Target Screen**: Dashboard -> Notifications Tab (`NotificationsSection`)
- **Steps**:
  1. In Dashboard, open **Notifications** tab.
  2. Tap category chips:
     - `All`: Shows all notifications.
     - `Unread`: Shows only unread items.
     - `Offers`: Shows custom offer notifications.
     - `Projects & Bookings`: Shows orders and rental updates.
- **Expected Results**:
  - Notification items filter accurately.

### Test Case 10.2: Individual Read Toggle and Bulk "Mark All as Read"
- **Target Screen**: `NotificationsSection`
- **Steps**:
  1. Tap the checkmark icon on an unread notification item.
     - Verify it transitions to read state (removes unread dot).
  2. Tap **Mark All as Read** at the top right.
- **Expected Results**:
  - All notifications immediately update to read state.
  - Unread badge counter in header resets to 0.

### Test Case 10.3: Deep-Link Click-Through Navigation
- **Target Screen**: `NotificationsSection`
- **Steps**:
  1. Tap an order notification -> verify it switches to Orders module and opens `OrderDetailsModal`.
  2. Tap an offer notification -> verify it switches to Offers module and opens `CustomOfferModal`.
  3. Tap a rental notification -> verify it switches to Bookings module.
- **Expected Results**:
  - Direct routing to target entity with pre-loaded details.

### Test Case 10.4: Background Periodic Polling
- **Steps**:
  1. Keep Dashboard open for 35 seconds.
  2. Simulate or trigger a new backend notification.
- **Expected Results**:
  - The 30-second polling interval fetches fresh notifications in the background and updates the bell badge without requiring manual pull-to-refresh.

---

## Module 11: AI Customer Service Assistant

### Test Case 11.1: Persistent Floating Launcher
- **Target Screen**: All Tabs in Workspace App
- **Steps**:
  1. Navigate across all tabs: Studio, Learn, Rentals, Hub, Dashboard.
  2. Observe the green floating AI assistant button (`FloatingAIAssistantButton`) at bottom right.
  3. Tap the floating button.
- **Expected Results**:
  - Button is present and elevated across all primary screens.
  - Tapping it smoothly presents `AICustomerServiceModal`.

### Test Case 11.2: Starter Prompts and Interactive Chat
- **Target Screen**: `AICustomerServiceModal`
- **Steps**:
  1. On modal launch, verify initial welcome greeting from the assistant.
  2. Tap starter chip: "What services does Bravework Studio provide?".
  3. Observe user message bubble and loading dots.
  4. Observe AI response detailing 3D animation, web development, Academy, and Rentals.
  5. Type custom message: "I need a high-end workstation for 3D animation in Lagos".
  6. Tap Send.
- **Expected Results**:
  - Messages display in conversational scroll view.
  - Scroll view auto-scrolls to the newest message.

### Test Case 11.3: Service Recommendations and In-App Navigation
- **Target Screen**: `AICustomerServiceModal`
- **Steps**:
  1. In response to a rental inquiry, observe the structured recommendation card: e.g. "Workstation Rentals".
  2. Tap the recommendation card action: "View Hardware Rentals".
- **Expected Results**:
  - AI modal dismisses.
  - App navigates directly to the Rentals tab (`/(tabs)/rentals`).

### Test Case 11.4: Escalation and Human Staff Email Capture
- **Target Screen**: `AICustomerServiceModal`
- **Steps**:
  1. Type an obscure or custom query: "Can you provide custom underwater drone filming?".
  2. Observe AI escalated response: "Your request requires human consultation with our production directors."
  3. Enter contact email in the follow-up capture input and tap Submit.
- **Expected Results**:
  - Inquiry is flagged as escalated.
  - Contact details are submitted to the administrative support queue.

### Test Case 11.5: Conversation Reset
- **Target Screen**: `AICustomerServiceModal`
- **Steps**:
  1. Tap the reset / refresh icon in the chat header.
- **Expected Results**:
  - Chat history clears and resets to initial welcome greeting.

---

## Module 12: Offline Content Caching and Storage Persistence

### Test Case 12.1: Disconnected / Airplane Mode Simulation
- **Target Screen**: Workspace App - Any Tab
- **Steps**:
  1. Browse Learn, Rentals, and Hub tabs while connected to populate cache.
  2. Put mobile device into Airplane Mode (or disable Wi-Fi/data, or stop local backend).
  3. Switch between Learn, Rentals, and Hub tabs.
- **Expected Results**:
  - Screens display amber `OfflineBanner`: "You are browsing in offline mode. Showing cached data."
  - Previously loaded courses, hardware items, and lounge snacks continue to display without blank screens or crashes.
  - Tapping **Retry** when disconnected displays gentle retry feedback without crash.

### Test Case 12.2: Reconnection and Sync
- **Steps**:
  1. Turn off Airplane Mode / reconnect to internet.
  2. Tap **Retry** on the `OfflineBanner`.
- **Expected Results**:
  - `OfflineBanner` automatically hides.
  - Fresh data is retrieved and cache is updated.

---

## Module 13: Kids App Multilingual Edutainment Home Screen

### Test Case 13.1: Child Explorer Hero Greeting and Parent Attribution
- **Target Screen**: Kids App - Home (`/(tabs)`)
- **Steps**:
  1. Launch Kids App (`npm run dev:kids`).
  2. Observe top hero card.
- **Expected Results**:
  - Hero card addresses the active child: e.g. "Welcome Explorer, Kemi!".
  - Active profile avatar chip (e.g. Lion or Star) is displayed with total earned stars.
  - Parent account attribution is visible (e.g. "Managed by Parent: Adewale").

### Test Case 13.2: 4-Language Live Switcher
- **Target Screen**: Kids App - Home and Learn Tabs
- **Steps**:
  1. Locate the 4-Language chips row:
     - `English (EN)`
     - `Hausa (HA)`
     - `Igbo (IG)`
     - `Yoruba (YO)`
  2. Tap `Hausa`: Observe episode titles, subtitles, and lesson tags translate into Hausa.
  3. Tap `Igbo`: Observe episode titles translate into Igbo.
  4. Tap `Yoruba`: Observe episode titles translate into Yoruba.
  5. Tap `English`: Observe return to English text.
- **Expected Results**:
  - Instant UI translation without screen reloads.
  - Active language chip highlights with high-contrast indicator.

### Test Case 13.3: Free Un-Paywalled Video Episodes Streaming
- **Target Screen**: Kids App - Home Tab
- **Steps**:
  1. Browse curated episodes (e.g. Episode 1: "Fun with Yoruba Alphabets", Episode 2: "Counting Numbers").
  2. Tap **Watch Lesson**.
- **Expected Results**:
  - Video player modal opens immediately.
  - Zero paywalls, zero subscription gates.
  - Video stream loads smoothly.

---

## Module 14: Kids Interactive Lesson Quizzes and Explorer Badges

### Test Case 14.1: Localized Post-Lesson Quiz (`LessonQuizModal`)
- **Target Screen**: Kids App -> Learn Tab -> Tap Episode
- **Steps**:
  1. Select an episode and tap **Start Quiz**.
  2. Observe multiple-choice question in the selected language.
  3. Select an incorrect option:
     - Verify option turns red with explanatory feedback.
  4. Select the correct option:
     - Verify option turns green with celebratory feedback and sound/animation cues.
  5. Tap **Next Question** until final question.
- **Expected Results**:
  - Interactive validation with clear visual differentiation.
  - Explanations teach the child why the answer is correct.

### Test Case 14.2: Star Rating and Progress Engine
- **Target Screen**: `LessonQuizModal` -> Results Stage
- **Steps**:
  1. Complete quiz with 100% score -> observe 3 Stars awarded.
  2. Complete quiz with 70% score -> observe 2 Stars awarded.
  3. Complete quiz with 40% score -> observe 1 Star awarded.
  4. Tap **Return to Adventure Map**.
- **Expected Results**:
  - Star count adds to the child's cumulative star total.
  - Adventure map marks episode as completed with checkmark.

### Test Case 14.3: Explorer Badges Unlocking
- **Target Screen**: Kids App - Home Tab -> Badges Section
- **Steps**:
  1. Complete the Alphabet lesson quiz -> observe unlocked **Alphabet Explorer** badge.
  2. Complete a lesson in Yoruba, Hausa, or Igbo -> observe unlocked **Nigerian Language Hero** badge.
  3. Tap an unlocked badge to view its achievement description.
- **Expected Results**:
  - Unlocked badges display in vibrant colors; locked badges remain greyed out.

---

## Module 15: Kids Multi-Child Profiles and Parental Security Gate

### Test Case 15.1: Child Profile Switcher
- **Target Screen**: Kids App -> Tap Child Profile Chip (top left)
- **Steps**:
  1. Tap the active child avatar chip to open `ChildProfileModal`.
  2. Observe list of child profiles (e.g. Kemi, Tunde, Chidi).
  3. Tap a different child profile to switch.
- **Expected Results**:
  - Home screen updates immediately with selected child's name, avatar, earned stars, and language preference.

### Test Case 15.2: Parental Math Gate Security Challenge
- **Target Screen**: `ChildProfileModal` -> **Add Explorer**
- **Steps**:
  1. In `ChildProfileModal`, tap **+ Add Explorer Profile**.
  2. Observe Parental Math Gate prompt: e.g. "Parent Verification: What is 7 x 8?".
  3. Enter an incorrect answer: `50` -> tap Verify.
     - Observe error: "Incorrect answer. Please try again."
  4. Enter the correct answer: `56` -> tap Verify.
     - Observe profile creation form unlocks.
- **Expected Results**:
  - Mathematical challenge prevents young children from modifying family profiles or settings.

### Test Case 15.3: Adding a New Child Profile
- **Target Screen**: `ChildProfileModal` (unlocked)
- **Steps**:
  1. Enter child name: `Zainab`.
  2. Select age group: `7-9`.
  3. Select avatar: `Rocket`.
  4. Select preferred language: `Hausa (HA)`.
  5. Tap **Save Explorer Profile**.
- **Expected Results**:
  - New profile appears in the profile list.
  - It becomes the active profile with 0 stars and starter badges.

---

## Module 16: Kids Parents Dashboard and Family Administration

### Test Case 16.1: Parents Dashboard Entry Gate
- **Target Screen**: Kids App - **Parents** Tab (`/(tabs)/parents`)
- **Steps**:
  1. Tap the bottom tab **Parents**.
  2. Observe entry verification gate: "Grown-Ups Only: Solve this math problem to access parental controls."
  3. Solve the multiplication challenge.
  4. Tap **Unlock Parents Portal**.
- **Expected Results**:
  - Unlocks full parental dashboard upon correct answer.

### Test Case 16.2: Family Overview Metrics
- **Target Screen**: `ParentsDashboardScreen` (unlocked)
- **Steps**:
  1. Verify Total Family Stars count (sum of stars across all kids).
  2. Verify Total Lessons Completed across all family members.
  3. View list of all active explorer profiles with their individual completion status.
- **Expected Results**:
  - Aggregated metrics reflect all child accounts accurately.

### Test Case 16.3: Parental Controls (Screen Time and Sound)
- **Target Screen**: `ParentsDashboardScreen`
- **Steps**:
  1. Toggle **Screen Time Limit** switch to ON.
  2. Toggle **Sound & Music Effects** switch to OFF.
  3. Navigate back to Kids Home and test audio behavior.
- **Expected Results**:
  - Toggles update state smoothly and persist preferences.

### Test Case 16.4: Parent Account Authentication
- **Target Screen**: `ParentsDashboardScreen`
- **Steps**:
  1. If logged out, tap **Sign In with Parent Account**.
  2. Enter parent credentials and log in.
  3. Verify authenticated parent name and email appear in the Parents header.
  4. Tap **Sign Out**.
- **Expected Results**:
  - Smooth login and logout flows without affecting child offline play.

---

## Manual Testing Sign-Off Checklist Template

| Module | Feature Area | Test Status | Tester Name | Execution Date | Notes / Observations |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | Auth: Guest View & Signup | [ ] PASS / [ ] FAIL | | | |
| **01** | Auth: Login & MFA OTP | [ ] PASS / [ ] FAIL | | | |
| **01** | Auth: Intent-Driven Routing | [ ] PASS / [ ] FAIL | | | |
| **02** | Dashboard: Profile & KYC Verification | [ ] PASS / [ ] FAIL | | | |
| **02** | Common: UserStatusBar Navigation | [ ] PASS / [ ] FAIL | | | |
| **03** | Studio: Scope Configurator & Currency | [ ] PASS / [ ] FAIL | | | |
| **03** | Studio: Multi-Step Inquiry Wizard | [ ] PASS / [ ] FAIL | | | |
| **04** | Orders: Deliverables & Balance Settlement | [ ] PASS / [ ] FAIL | | | |
| **05** | Checkout: Milestone Payment Plans | [ ] PASS / [ ] FAIL | | | |
| **05** | Checkout: Promo Coupons & Tipping | [ ] PASS / [ ] FAIL | | | |
| **05** | Checkout: Digital Wallet Offsets | [ ] PASS / [ ] FAIL | | | |
| **06** | Academy: Course Catalog & Bundles | [ ] PASS / [ ] FAIL | | | |
| **06** | Academy: Classroom Player & Certificate | [ ] PASS / [ ] FAIL | | | |
| **07** | Rentals: Catalog & Student Discount | [ ] PASS / [ ] FAIL | | | |
| **07** | Rentals: Pick-up & Return Handover | [ ] PASS / [ ] FAIL | | | |
| **08** | Hub: Lounge Menu & Refreshment Orders | [ ] PASS / [ ] FAIL | | | |
| **08** | Hub: Starlink Wi-Fi Booster & HUD | [ ] PASS / [ ] FAIL | | | |
| **09** | Wallet: Bank Selection & NUBAN Debounce | [ ] PASS / [ ] FAIL | | | |
| **09** | Wallet: Minimum Threshold & Payout | [ ] PASS / [ ] FAIL | | | |
| **10** | Notifications: Filters, Read & Polling | [ ] PASS / [ ] FAIL | | | |
| **11** | AI Assistant: Chat & Deep Linking | [ ] PASS / [ ] FAIL | | | |
| **12** | Offline: Cache Fallback & Banner | [ ] PASS / [ ] FAIL | | | |
| **13** | Kids: Multilingual Streaming (4 Langs) | [ ] PASS / [ ] FAIL | | | |
| **14** | Kids: Lesson Quizzes & Badge Unlocking | [ ] PASS / [ ] FAIL | | | |
| **15** | Kids: Multi-Child Profiles & Math Gate | [ ] PASS / [ ] FAIL | | | |
| **16** | Kids: Parents Dashboard & Controls | [ ] PASS / [ ] FAIL | | | |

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
