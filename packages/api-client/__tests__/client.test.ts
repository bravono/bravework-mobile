import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { ApiClient } from "../client";

describe("ApiClient Dashboard Methods", () => {
  const originalFetch = globalThis.fetch;
  let client: ApiClient;

  beforeEach(() => {
    client = new ApiClient({ baseUrl: "https://api.test.braveworkstudio.com" });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("should fetch user profile from /api/user/profile", async () => {
    const mockProfile = { fullName: "Test User", email: "test@example.com", isVerified: true };
    globalThis.fetch = (async (url: string, options: any) => {
      assert.match(url, /\/api\/user\/profile$/);
      assert.equal(options.method, undefined);
      return {
        ok: true,
        headers: new Headers(),
        json: async () => mockProfile,
      } as any;
    }) as any;

    const res = await client.getUserProfile();
    assert.deepEqual(res, mockProfile);
  });

  it("should update user profile with PATCH /api/user/profile", async () => {
    const updatePayload = { fullName: "Updated User", phone: "+2348012345678" };
    globalThis.fetch = (async (url: string, options: any) => {
      assert.match(url, /\/api\/user\/profile$/);
      assert.equal(options.method, "PATCH");
      assert.equal(options.body, JSON.stringify(updatePayload));
      return {
        ok: true,
        headers: new Headers(),
        json: async () => ({ ...updatePayload, success: true }),
      } as any;
    }) as any;

    const res = await client.updateUserProfile(updatePayload);
    assert.equal(res.fullName, "Updated User");
  });

  it("should fetch user orders and courses", async () => {
    const mockOrders = [{ id: 1, amount: 50000, status: "paid" }];
    const mockCourses = [{ id: "c1", title: "Blender 3D", progress: 60 }];
    const mockOrderDetail = { id: 1, amount: 50000, status: "paid", files: [{ fileName: "model.blend" }] };

    globalThis.fetch = (async (url: string, options: any) => {
      if (url.endsWith("/api/user/orders/1/files") && options?.method === "POST") {
        return { ok: true, headers: new Headers(), json: async () => ({ success: true, fileUrl: "https://example.com/file.png" }) } as any;
      }
      if (url.endsWith("/api/user/orders/1")) {
        return { ok: true, headers: new Headers(), json: async () => mockOrderDetail } as any;
      }
      if (url.endsWith("/api/user/orders")) {
        return { ok: true, headers: new Headers(), json: async () => mockOrders } as any;
      }
      if (url.endsWith("/api/user/courses")) {
        return { ok: true, headers: new Headers(), json: async () => mockCourses } as any;
      }
      throw new Error(`Unexpected url: ${url}`);
    }) as any;

    const orders = await client.getUserOrders();
    assert.deepEqual(orders, mockOrders);

    const orderDetail = await client.getOrderDetails(1);
    assert.deepEqual(orderDetail, mockOrderDetail);

    const uploadRes = await client.uploadOrderFile(1, { file: "test" });
    assert.equal(uploadRes.success, true);

    const courses = await client.getUserCourses();
    assert.deepEqual(courses, mockCourses);
  });

  it("should handle course progress, session completion, and intro video tracking", async () => {
    const mockProgress = {
      courseId: "101",
      completedSessions: [1, 2],
      totalSessions: 4,
      progressPercentage: 50,
      allSessionsComplete: false,
    };

    globalThis.fetch = (async (url: string, options: any) => {
      if (url.endsWith("/api/user/courses/101/progress")) {
        return { ok: true, headers: new Headers(), json: async () => mockProgress } as any;
      }
      if (url.endsWith("/api/user/sessions/1/complete") && options?.method === "POST") {
        const body = JSON.parse(options.body);
        assert.equal(body.finished, true);
        return { ok: true, headers: new Headers(), json: async () => ({ success: true, session: { sessionId: 1, finished: true } }) } as any;
      }
      if (url.endsWith("/api/user/courses/101/intro-watched") && options?.method === "POST") {
        const body = JSON.parse(options.body);
        assert.equal(body.watched, true);
        return { ok: true, headers: new Headers(), json: async () => ({ success: true, watched: true }) } as any;
      }
      throw new Error(`Unexpected url: ${url}`);
    }) as any;

    const progress = await client.getCourseProgress("101");
    assert.deepEqual(progress, mockProgress);
    assert.equal(progress.progressPercentage, 50);

    const sessionRes = await client.completeSession(1, true);
    assert.equal(sessionRes.success, true);
    assert.equal(sessionRes.session.finished, true);

    const introRes = await client.updateIntroWatched("101", true);
    assert.equal(introRes.success, true);
    assert.equal(introRes.watched, true);

    const certUrl = client.getCertificateDownloadUrl("101");
    assert.equal(certUrl, "https://api.test.braveworkstudio.com/api/user/courses/101/certificate");
  });

  it("should handle custom offers operations (fetch, create, accept, reject)", async () => {
    globalThis.fetch = (async (url: string, options: any) => {
      if (url.endsWith("/api/user/custom-offers") && !options?.method) {
        return { ok: true, headers: new Headers(), json: async () => [{ id: "off-1", offerAmount: 25000 }] } as any;
      }
      if (url.endsWith("/api/user/custom-offers") && options?.method === "POST") {
        return { ok: true, headers: new Headers(), json: async () => ({ id: "off-2", success: true }) } as any;
      }
      if (url.endsWith("/api/user/custom-offers/off-1/accept")) {
        return { ok: true, headers: new Headers(), json: async () => ({ success: true, status: "accepted" }) } as any;
      }
      if (url.endsWith("/api/user/custom-offers/off-1/reject")) {
        const body = JSON.parse(options.body);
        assert.equal(body.rejectionReason, "Budget exceeded");
        return { ok: true, headers: new Headers(), json: async () => ({ success: true, status: "rejected" }) } as any;
      }
      throw new Error(`Unexpected url: ${url}`);
    }) as any;

    const offers = await client.getUserCustomOffers();
    assert.equal(offers.length, 1);

    const created = await client.createCustomOffer({ offer_amount_in_kobo: 30000, description: "3D Animation" });
    assert.equal(created.id, "off-2");

    const accepted = await client.acceptCustomOffer("off-1");
    assert.equal(accepted.status, "accepted");

    const rejected = await client.rejectCustomOffer("off-1", "Budget exceeded");
    assert.equal(rejected.status, "rejected");
  });

  it("should handle rental listings and bookings operations", async () => {
    globalThis.fetch = (async (url: string, options: any) => {
      if (url.includes("/api/rentals?deviceType=PC&city=Lagos")) {
        return { ok: true, headers: new Headers(), json: async () => [{ id: 1, deviceName: "RTX 4090 Workstation" }] } as any;
      }
      if (url.endsWith("/api/user/rentals/book") && options?.method === "POST") {
        const body = JSON.parse(options.body);
        assert.equal(body.rentalId, 1);
        assert.equal(body.totalAmount, 700000);
        return { ok: true, headers: new Headers(), json: async () => ({ bookingId: 201 }) } as any;
      }
      if (url.endsWith("/api/user/rentals")) {
        return { ok: true, headers: new Headers(), json: async () => [{ id: 10, deviceName: "Dell RTX 4070" }] } as any;
      }
      if (url.includes("/api/user/bookings?role=renter")) {
        return { ok: true, headers: new Headers(), json: async () => [{ id: 101, status: "accepted" }] } as any;
      }
      if (url.endsWith("/api/user/bookings/101/release")) {
        return { ok: true, headers: new Headers(), json: async () => ({ success: true }) } as any;
      }
      throw new Error(`Unexpected url: ${url}`);
    }) as any;

    const publicRentals = await client.getRentals({ deviceType: "PC", city: "Lagos" });
    assert.equal(publicRentals[0].deviceName, "RTX 4090 Workstation");

    const bookingResult = await client.bookRental({
      rentalId: 1,
      startTime: "2026-09-01T10:00:00.000Z",
      endTime: "2026-09-01T12:00:00.000Z",
      totalAmount: 700000,
    });
    assert.equal(bookingResult.bookingId, 201);

    const rentals = await client.getUserRentals();
    assert.equal(rentals[0].deviceName, "Dell RTX 4070");

    const bookings = await client.getUserBookings("renter");
    assert.equal(bookings[0].id, 101);

    const released = await client.releaseBookingFunds(101);
    assert.equal(released.success, true);
  });

  it("should fetch wallet balance and submit payout request", async () => {
    globalThis.fetch = (async (url: string, options: any) => {
      if (url.endsWith("/api/user/wallet")) {
        return {
          ok: true,
          headers: new Headers(),
          json: async () => ({ balance: 750000, breakdown: { referral: 250000, rental: 500000, used: 0 } }),
        } as any;
      }
      if (url.endsWith("/api/user/wallet/payout")) {
        return { ok: true, headers: new Headers(), json: async () => ({ success: true, message: "Payout queued" }) } as any;
      }
      throw new Error(`Unexpected url: ${url}`);
    }) as any;

    const wallet = await client.getUserWallet();
    assert.equal(wallet.balance, 750000);

    const payout = await client.requestPayout({ amountKobo: 500000 });
    assert.equal(payout.success, true);
  });

  it("should handle payment details, coupon validation, wallet pay, and paystack verify", async () => {
    globalThis.fetch = (async (url: string, options: any) => {
      if (url.endsWith("/api/courses/c1/payment-details")) {
        return { ok: true, headers: new Headers(), json: async () => ({ type: "course", data: { id: "c1", price: 5000000 } }) } as any;
      }
      if (url.includes("/api/courses/bundle/payment-details?ids=c1%2Cc2")) {
        return { ok: true, headers: new Headers(), json: async () => ({ type: "bundle", totalAmount: 9000000 }) } as any;
      }
      if (url.endsWith("/api/user/bookings/101/payment-details")) {
        return { ok: true, headers: new Headers(), json: async () => ({ type: "rental", data: { id: 101, amount: 2500000 } }) } as any;
      }
      if (url.endsWith("/api/user/custom-offers/off-1/payment-details")) {
        return { ok: true, headers: new Headers(), json: async () => ({ type: "custom-offer", data: { id: "off-1", amount: 15000000 } }) } as any;
      }
      if (url.endsWith("/api/coupons/validate") && options?.method === "POST") {
        const body = JSON.parse(options.body);
        assert.equal(body.code, "SAVE20");
        return { ok: true, headers: new Headers(), json: async () => ({ valid: true, id: 1, code: "SAVE20", discountPercentage: 20 }) } as any;
      }
      if (url.endsWith("/api/user/wallet/pay") && options?.method === "POST") {
        const body = JSON.parse(options.body);
        assert.equal(body.amountKobo, 5000000);
        return { ok: true, headers: new Headers(), json: async () => ({ success: true }) } as any;
      }
      if (url.endsWith("/api/paystack-verify") && options?.method === "POST") {
        const body = JSON.parse(options.body);
        assert.equal(body.reference, "BW_123456");
        return { ok: true, headers: new Headers(), json: async () => ({ success: true, message: "Payment verified" }) } as any;
      }
      throw new Error(`Unexpected url: ${url}`);
    }) as any;

    const courseDetails = await client.getCoursePaymentDetails("c1");
    assert.equal(courseDetails.type, "course");

    const bundleDetails = await client.getBundlePaymentDetails("c1,c2");
    assert.equal(bundleDetails.type, "bundle");

    const bookingDetails = await client.getBookingPaymentDetails(101);
    assert.equal(bookingDetails.type, "rental");

    const offerDetails = await client.getCustomOfferPaymentDetails("off-1");
    assert.equal(offerDetails.type, "custom-offer");

    const couponRes = await client.validateCoupon("SAVE20");
    assert.equal(couponRes.valid, true);
    assert.equal(couponRes.discountPercentage, 20);

    const walletPayRes = await client.payWithWallet({ amountKobo: 5000000 });
    assert.equal(walletPayRes.success, true);

    const verifyRes = await client.verifyPaystackPayment({ reference: "BW_123456" });
    assert.equal(verifyRes.success, true);
  });

  it("should manage notifications and mark them as read", async () => {
    globalThis.fetch = (async (url: string, options: any) => {
      if (url.endsWith("/api/user/notifications") && !options?.method) {
        return { ok: true, headers: new Headers(), json: async () => [{ id: "n1", isRead: false }, { id: "n2", isRead: false }] } as any;
      }
      if (url.includes("/api/user/notifications?id=") && options?.method === "PATCH") {
        return { ok: true, headers: new Headers(), json: async () => ({ success: true }) } as any;
      }
      throw new Error(`Unexpected url: ${url}`);
    }) as any;

    const notifs = await client.getUserNotifications();
    assert.equal(notifs.length, 2);

    const marked = await client.markNotificationAsRead("n1");
    assert.equal(marked.success, true);

    const markedAll = await client.markAllNotificationsAsRead(["n1", "n2"]);
    assert.equal(markedAll.success, true);
  });

  it("should fetch categories from /api/categories", async () => {
    const mockCategories = [
      {
        category_id: 3,
        category_name: "3D Modeling & Animation",
        category_description: "Professional 3D modeling and animation.",
        accepted_files: ".blend,.fbx,.obj",
        budget_ranges: [{ budget_range_id: 1, range_value: "700000-1500000", product_category_id: 3 }],
        timelines: [{ timeline_id: 1, timeline_value: "Standard (1-3 months)", product_category_id: 3 }],
      },
    ];

    globalThis.fetch = (async (url: string) => {
      assert.match(url, /\/api\/categories$/);
      return {
        ok: true,
        headers: new Headers(),
        json: async () => mockCategories,
      } as any;
    }) as any;

    const res = await client.getCategories();
    assert.deepEqual(res, mockCategories);
  });

  it("should fetch exchange rates from /api/exchange-rate", async () => {
    const mockRates = { rates: { USD: 1, NGN: 1500, EUR: 0.92, GBP: 0.79 }, base: "USD" };

    globalThis.fetch = (async (url: string) => {
      assert.match(url, /\/api\/exchange-rate\?amount=1$/);
      return {
        ok: true,
        headers: new Headers(),
        json: async () => mockRates,
      } as any;
    }) as any;

    const res = await client.getExchangeRates(1);
    assert.deepEqual(res, mockRates);
  });

  it("should submit studio inquiry with wizard data to /api/contact", async () => {
    const payload = {
      name: "Test Client",
      email: "client@example.com",
      phone: "+2348011223344",
      subject: "Order For 3D Modeling & Animation",
      department: "Studio",
      message: "Looking for high quality character rigging.",
      wizardData: {
        category: "3D Modeling & Animation",
        scope: "Character Rigging",
        description: "Need realistic rigging for game character.",
        budgetAmount: "700000-1500000",
        budgetCurrency: "NGN",
        timeline: "Standard (1-3 months)",
      },
    };

    globalThis.fetch = (async (url: string, options: any) => {
      assert.match(url, /\/api\/contact$/);
      assert.equal(options.method, "POST");
      const body = JSON.parse(options.body);
      assert.equal(body.name, "Test Client");
      assert.equal(body.wizardData.category, "3D Modeling & Animation");
      return {
        ok: true,
        headers: new Headers(),
        json: async () => ({ message: "Message sent successfully" }),
      } as any;
    }) as any;

    const res = await client.submitStudioInquiry(payload);
    assert.equal(res.message, "Message sent successfully");
  });

  it("should upload files to /api/upload", async () => {
    const mockFormData = new FormData();
    mockFormData.append("category", "orders");

    globalThis.fetch = (async (url: string, options: any) => {
      assert.match(url, /\/api\/upload$/);
      assert.equal(options.method, "POST");
      return {
        ok: true,
        headers: new Headers(),
        json: async () => ({ url: "https://blob.test/file.pdf", success: true }),
      } as any;
    }) as any;

    const res = await client.uploadBlob(mockFormData);
    assert.equal(res.url, "https://blob.test/file.pdf");
    assert.equal(res.success, true);
  });

  it("should submit academy application with wizard data to /api/contact", async () => {
    const payload = {
      name: "Chidi Obi",
      email: "chidi@example.com",
      phone: "+2348099887766",
      subject: "Application for Unreal Engine 5 Real-Time Environments",
      department: "Academy",
      message: "Looking forward to joining the upcoming cohort.",
      wizardData: {
        courseTitle: "Unreal Engine 5 Real-Time Environments",
        learningFormat: "Live Mentor Cohort",
        schedule: "Next Cohort (Starting 1st of Next Month)",
        tuitionAmount: "₦55,000",
        tuitionCurrency: "NGN",
        paymentOption: "Full Tuition",
        experienceLevel: "Intermediate",
        softwareExperience: "Blender, Maya",
        goalsStatement: "Want to transition to AAA game environment art.",
        portfolioUrl: "https://artstation.com/chidiobi",
      },
    };

    globalThis.fetch = (async (url: string, options: any) => {
      assert.match(url, /\/api\/contact$/);
      assert.equal(options.method, "POST");
      const body = JSON.parse(options.body);
      assert.equal(body.name, "Chidi Obi");
      assert.equal(body.department, "Academy");
      assert.equal(body.wizardData.courseTitle, "Unreal Engine 5 Real-Time Environments");
      assert.equal(body.wizardData.learningFormat, "Live Mentor Cohort");
      return {
        ok: true,
        headers: new Headers(),
        json: async () => ({ message: "Academy application submitted successfully" }),
      } as any;
    }) as any;

    const res = await client.submitAcademyApplication(payload);
    assert.equal(res.message, "Academy application submitted successfully");
  });

  it("should fetch academy courses and course details", async () => {
    const mockCourses = [
      { id: "c1", title: "Blender 3D", price: 3500000 },
      { id: "c2", title: "Unreal Engine 5", price: 5500000 },
    ];
    const mockDetail = { id: "c1", title: "Blender 3D", modules: [{ title: "Modeling Basics" }] };

    globalThis.fetch = (async (url: string) => {
      if (url.endsWith("/api/courses")) {
        return { ok: true, headers: new Headers(), json: async () => mockCourses } as any;
      }
      if (url.endsWith("/api/courses?audience=adult")) {
        return { ok: true, headers: new Headers(), json: async () => [mockCourses[0]] } as any;
      }
      if (url.endsWith("/api/courses?audience=kids")) {
        return { ok: true, headers: new Headers(), json: async () => [mockCourses[1]] } as any;
      }
      if (url.endsWith("/api/courses/c1")) {
        return { ok: true, headers: new Headers(), json: async () => mockDetail } as any;
      }
      throw new Error(`Unexpected url: ${url}`);
    }) as any;

    const courses = await client.getAcademyCourses();
    assert.deepEqual(courses, mockCourses);

    const adultCourses = await client.getAcademyCourses("adult");
    assert.deepEqual(adultCourses, [mockCourses[0]]);

    const kidsCourses = await client.getAcademyCourses("kids");
    assert.deepEqual(kidsCourses, [mockCourses[1]]);

    const detail = await client.getAcademyCourseDetails("c1");
    assert.deepEqual(detail, mockDetail);
  });

  it("should enroll in a course via /api/academy/enroll", async () => {
    globalThis.fetch = (async (url: string, options: any) => {
      assert.match(url, /\/api\/academy\/enroll$/);
      assert.equal(options.method, "POST");
      const body = JSON.parse(options.body);
      assert.equal(body.courseId, "c1");
      return {
        ok: true,
        headers: new Headers(),
        json: async () => ({ success: true, enrollmentId: "enr_123" }),
      } as any;
    }) as any;

    const res = await client.enrollCourse({ courseId: "c1", paymentPlan: "full" });
    assert.equal(res.success, true);
    assert.equal(res.enrollmentId, "enr_123");
  });

  it("should throw informative error on non-ok status code", async () => {
    globalThis.fetch = (async () => {
      return {
        ok: false,
        status: 400,
        json: async () => ({ error: "Invalid booking parameters" }),
      } as any;
    }) as any;

    await assert.rejects(
      async () => {
        await client.getUserOrders();
      },
      {
        message: "Invalid booking parameters",
      }
    );
  });
});
