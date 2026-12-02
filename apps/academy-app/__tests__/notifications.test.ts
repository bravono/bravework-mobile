import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  countUnreadNotifications,
  filterNotifications,
  isOfferNotification,
  isProjectNotification,
  resolveNotificationRoute,
} from "../utils/notificationUtils";
import { NotificationItem } from "../types/dashboard";

describe("Notifications & Live Alerts Suite", () => {
  const mockNotifications: NotificationItem[] = [
    {
      id: "n1",
      title: "New Custom Offer Received",
      message: "You have a new offer of 25,000 NGN for 3D Character Rigging.",
      isRead: false,
      createdAt: "2026-08-28T10:00:00Z",
      offerId: "off-101",
      offerAmount: 2500000,
      offerStatus: "pending",
      link: "/user/dashboard/notifications/off-101",
    },
    {
      id: "n2",
      title: "Order Production Milestone",
      message: "Your project deliverables for Order #452 are ready for download.",
      isRead: false,
      createdAt: "2026-08-28T12:00:00Z",
      link: "/user/dashboard/orders/452",
    },
    {
      id: "n3",
      title: "Booking Confirmed",
      message: "Your rental booking #88 for RTX 4090 Workstation has been confirmed.",
      isRead: true,
      createdAt: "2026-08-27T15:00:00Z",
      link: "/user/dashboard/bookings/88",
    },
    {
      id: "n4",
      title: "Wallet Payout Processed",
      message: "Your payout request of 50,000 NGN has been disbursed to your bank account.",
      isRead: true,
      createdAt: "2026-08-26T09:00:00Z",
    },
  ];

  describe("countUnreadNotifications", () => {
    it("should compute exact unread count", () => {
      assert.equal(countUnreadNotifications(mockNotifications), 2);
    });

    it("should return zero for empty or all-read notification arrays", () => {
      assert.equal(countUnreadNotifications([]), 0);
      assert.equal(countUnreadNotifications(undefined), 0);
      assert.equal(
        countUnreadNotifications([
          { id: "1", title: "Read", message: "Read", isRead: true, createdAt: "" },
        ]),
        0
      );
    });
  });

  describe("isOfferNotification and isProjectNotification", () => {
    it("should accurately identify custom offer notifications", () => {
      assert.equal(isOfferNotification(mockNotifications[0]), true);
      assert.equal(isOfferNotification(mockNotifications[1]), false);
    });

    it("should accurately identify project, order, and booking alerts", () => {
      assert.equal(isProjectNotification(mockNotifications[1]), true);
      assert.equal(isProjectNotification(mockNotifications[2]), true);
      assert.equal(isProjectNotification(mockNotifications[3]), false);
    });
  });

  describe("filterNotifications", () => {
    it("should return all notifications when filter is 'all'", () => {
      const result = filterNotifications(mockNotifications, "all");
      assert.equal(result.length, 4);
    });

    it("should return only unread notifications when filter is 'unread'", () => {
      const result = filterNotifications(mockNotifications, "unread");
      assert.equal(result.length, 2);
      assert.equal(result[0].id, "n1");
      assert.equal(result[1].id, "n2");
    });

    it("should return only offers when filter is 'offers'", () => {
      const result = filterNotifications(mockNotifications, "offers");
      assert.equal(result.length, 1);
      assert.equal(result[0].id, "n1");
    });

    it("should return project & booking notifications when filter is 'projects'", () => {
      const result = filterNotifications(mockNotifications, "projects");
      assert.equal(result.length, 2);
      assert.equal(result[0].id, "n2");
      assert.equal(result[1].id, "n3");
    });
  });

  describe("resolveNotificationRoute", () => {
    it("should resolve custom offer notifications to 'offers' module with offerId", () => {
      const route = resolveNotificationRoute(mockNotifications[0]);
      assert.equal(route.module, "offers");
      assert.equal(route.targetId, "off-101");
    });

    it("should resolve order notifications to 'orders' module with order ID", () => {
      const route = resolveNotificationRoute(mockNotifications[1]);
      assert.equal(route.module, "orders");
      assert.equal(route.targetId, "452");
    });

    it("should resolve booking notifications to 'bookings' module with booking ID", () => {
      const route = resolveNotificationRoute(mockNotifications[2]);
      assert.equal(route.module, "bookings");
      assert.equal(route.targetId, 88);
    });

    it("should resolve wallet/payout notifications to 'wallet' module", () => {
      const route = resolveNotificationRoute(mockNotifications[3]);
      assert.equal(route.module, "wallet");
    });

    it("should resolve invoice notifications to 'invoices' module", () => {
      const route = resolveNotificationRoute({
        id: "n5",
        title: "Invoice Generated",
        message: "Invoice #INV-201 has been generated.",
        isRead: false,
        createdAt: "",
        link: "/user/dashboard/invoices/201",
      });
      assert.equal(route.module, "invoices");
    });

    it("should resolve course and certificate notifications to 'courses' module", () => {
      const route = resolveNotificationRoute({
        id: "n6",
        title: "Certificate Issued",
        message: "Your graduation certificate for Unreal Engine 5 is available.",
        isRead: false,
        createdAt: "",
      });
      assert.equal(route.module, "courses");
    });
  });
});
