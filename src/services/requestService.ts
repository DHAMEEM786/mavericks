import { collection, query, where, getDocs, getDoc, addDoc, doc, updateDoc, onSnapshot, orderBy } from "firebase/firestore";
import { db } from "../lib/firebase";
import { storageService } from "./storageService";

export interface RequestAddress {
  house: string;
  street: string;
  area: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
}

export interface RequestSchedule {
  date: string;
  startTime: string;
  endTime: string;
  startTimestamp: string; // ISO String
  endTimestamp: string;   // ISO String
  duration: string;       // e.g. "2 hours"
  flexible: boolean;
}

export interface RequestPricing {
  basePrice: number;
  quantity: number;
  subtotal: number;
  additionalCharges: number;
  deliveryCharge: number;
  tax: number;
  discount: number;
  tip: number;
  total: number;
}

export interface RequestPayment {
  method: 'online' | 'upi' | 'qr' | 'cash';
  status: 'PENDING' | 'RECEIPT_UPLOADED' | 'UNDER_VERIFICATION' | 'VERIFIED' | 'FAILED' | 'REFUNDED' | 'PAID';
  amount: number;
  receiptUrl?: string;
  transactionReference?: string;
  paidAt?: string;
  rejectReason?: string;
}

export type RequestStatus = 
  | 'REQUESTED'
  | 'UNDER_REVIEW'
  | 'ACCEPTED'
  | 'SCHEDULED'
  | 'ON_THE_WAY'
  | 'ARRIVED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'PAYMENT_CONFIRMED'
  | 'CLOSED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'RESCHEDULED'
  | 'PAYMENT_PENDING'
  | 'PAYMENT_FAILED';

export interface ServiceRequest {
  id?: string;
  customerId: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  customerPhoto?: string;
  providerId: string;
  providerName?: string;
  serviceId: string;
  serviceName: string;
  description: string;
  quantity: number;
  address: RequestAddress;
  schedule: RequestSchedule;
  pricing: RequestPricing;
  payment: RequestPayment;
  photos: string[];
  photoVerification?: 'verified' | 'unclear' | 'required_more';
  status: RequestStatus;
  providerNotes?: string;
  customerNotes?: string;
  rejectReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id?: string;
  userId: string;
  title: string;
  message: string;
  type: 'order' | 'booking' | 'system';
  read: boolean;
  createdAt: string;
}

export interface CalendarEvent {
  id?: string;
  title: string;
  providerId: string;
  customerId: string;
  startTimestamp: string;
  endTimestamp: string;
  status: string;
  requestId: string;
}

function removeUndefined<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(removeUndefined) as unknown as T;
  }
  const cleaned: any = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      cleaned[key] = removeUndefined(value);
    }
  }
  return cleaned as T;
}

export const requestService = {
  // Create customer request
  async createRequest(req: Omit<ServiceRequest, "id">): Promise<string> {
    const payload = removeUndefined({
      ...req,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    try {
      const docRef = await addDoc(collection(db, "requests"), payload);
      
      // Auto-trigger requested notification to provider
      await this.createNotification({
        userId: req.providerId,
        title: "New Service Request Received",
        message: `New request from ${req.customerName} for ${req.serviceName} of amount ₹${req.pricing.total}`,
        type: 'order'
      });

      return docRef.id;
    } catch (err) {
      console.warn("Firestore createRequest error, using localStorage fallback:", err);
      // Fallback local simulation
      const mockId = "req_" + Date.now();
      const localRequests = JSON.parse(localStorage.getItem("silverhands_mock_requests") || "[]");
      localRequests.push({ id: mockId, ...payload });
      localStorage.setItem("silverhands_mock_requests", JSON.stringify(localRequests));
      return mockId;
    }
  },

  // Get specific request
  async getRequestById(id: string): Promise<ServiceRequest | null> {
    try {
      const snap = await getDoc(doc(db, "requests", id));
      if (snap.exists()) {
        return { id: snap.id, ...snap.data() } as ServiceRequest;
      }
    } catch (e) {
      console.warn("Firestore getRequestById error:", e);
    }
    const localRequests = JSON.parse(localStorage.getItem("silverhands_mock_requests") || "[]");
    return localRequests.find((r: any) => r.id === id) || null;
  },

  // Update status timeline
  async updateRequestStatus(id: string, status: RequestStatus, additionalData: Partial<ServiceRequest> = {}): Promise<void> {
    const timeNow = new Date().toISOString();
    try {
      const ref = doc(db, "requests", id);
      await updateDoc(ref, { 
        status, 
        updatedAt: timeNow,
        ...additionalData 
      });
    } catch (e) {
      console.warn("Firestore updateRequestStatus error:", e);
    }

    const localRequests = JSON.parse(localStorage.getItem("silverhands_mock_requests") || "[]");
    const idx = localRequests.findIndex((r: any) => r.id === id);
    if (idx !== -1) {
      localRequests[idx] = { ...localRequests[idx], status, updatedAt: timeNow, ...additionalData };
      localStorage.setItem("silverhands_mock_requests", JSON.stringify(localRequests));
    }

    // Auto notifications depending on status
    const req = await this.getRequestById(id);
    if (req) {
      // Notify customer of state change
      let statusTitle = "Request Status Updated";
      let statusMsg = `Your request for ${req.serviceName} is now: ${status}`;

      if (status === 'ACCEPTED') {
        statusTitle = "Request Accepted";
        statusMsg = `${req.providerName || 'Provider'} accepts your request.`;
        // Create Calendar Event automatically
        await this.createCalendarEvent({
          title: `${req.serviceName} - ${req.customerName}`,
          providerId: req.providerId,
          customerId: req.customerId,
          startTimestamp: req.schedule.startTimestamp,
          endTimestamp: req.schedule.endTimestamp,
          status: 'SCHEDULED',
          requestId: id
        });
      } else if (status === 'REJECTED') {
        statusTitle = "Request Rejected / Declined";
        statusMsg = `Sorry, your request is rejected: ${req.rejectReason || 'provider busy'}`;
      } else if (status === 'RESCHEDULED') {
        statusTitle = "Request Timing Rescheduled";
        statusMsg = `The appointment details have updated. Please check the countdown.`;
      } else if (status === 'COMPLETED') {
        statusTitle = "Service Request Completed!";
        statusMsg = `Please complete your outstanding payment verification or cash delivery.`;
      }

      await this.createNotification({
        userId: req.customerId,
        title: statusTitle,
        message: statusMsg,
        type: 'booking'
      });
    }
  },

  // Reschedule request times
  async rescheduleRequest(id: string, newSchedule: RequestSchedule): Promise<void> {
    await this.updateRequestStatus(id, 'RESCHEDULED', { schedule: newSchedule });
    // Update matching calendar events
    try {
      const col = collection(db, "calendarEvents");
      const q = query(col, where("requestId", "==", id));
      const snap = await getDocs(q);
      snap.forEach(async (d) => {
        await updateDoc(doc(db, "calendarEvents", d.id), {
          startTimestamp: newSchedule.startTimestamp,
          endTimestamp: newSchedule.endTimestamp
        });
      });
    } catch(e) {}
  },

  // Upload Payment Receipt
  async uploadPaymentReceipt(id: string, receiptFile: File, transactionReference: string, amount: number): Promise<void> {
    let receiptUrl = "";
    if (receiptFile) {
      receiptUrl = await storageService.uploadImage(receiptFile, 'service-images');
    }
    const paymentData: Partial<RequestPayment> = {
      status: 'RECEIPT_UPLOADED',
      receiptUrl,
      transactionReference,
      amount,
      paidAt: new Date().toISOString()
    };

    await this.updateRequestStatus(id, 'PAYMENT_PENDING', { payment: paymentData as RequestPayment });
    
    // Notify provider of receipt verification pending
    const req = await this.getRequestById(id);
    if (req) {
      await this.createNotification({
        userId: req.providerId,
        title: "Payment Receipt Uploaded",
        message: `Client ${req.customerName} uploaded a receipt for ₹${amount}. Review details to verify.`,
        type: 'booking'
      });
    }
  },

  // Verify Receipt payment
  async verifyPaymentReceipt(id: string, status: 'VERIFIED' | 'FAILED', rejectReason?: string): Promise<void> {
    const req = await this.getRequestById(id);
    if (!req) return;

    const updatedPayment: RequestPayment = {
      ...req.payment,
      status: status === 'VERIFIED' ? 'VERIFIED' : 'FAILED',
      rejectReason
    };

    const nextStatus: RequestStatus = status === 'VERIFIED' ? 'PAYMENT_CONFIRMED' : 'PAYMENT_FAILED';
    await this.updateRequestStatus(id, nextStatus, { payment: updatedPayment });

    // Notify customer
    await this.createNotification({
      userId: req.customerId,
      title: status === 'VERIFIED' ? "Payment Verified Successfully" : "Payment Verification Failed",
      message: status === 'VERIFIED' 
        ? `Payment of ₹${req.pricing.total} was verified and confirmed!` 
        : `Payment receipt was rejected. Reason: ${rejectReason || 'Screenshot unclear'}`,
      type: 'booking'
    });
  },

  // Confirm photo verification
  async verifyPhotos(id: string, verifyStatus: 'verified' | 'unclear' | 'required_more', message?: string): Promise<void> {
    await this.updateRequestStatus(id, 'UNDER_REVIEW', { 
      photoVerification: verifyStatus,
      providerNotes: message 
    });

    const req = await this.getRequestById(id);
    if (req) {
      await this.createNotification({
        userId: req.customerId,
        title: "Photos Verification Update",
        message: `Status: ${verifyStatus === 'verified' ? 'Photos Verified' : 'Unclear / More Info Needed. ' + (message || '')}`,
        type: 'booking'
      });
    }
  },

  // Mark COD paid
  async markCashReceived(id: string, amount: number): Promise<void> {
    const req = await this.getRequestById(id);
    if (!req) return;

    const updatedPayment: RequestPayment = {
      ...req.payment,
      status: 'PAID',
      amount,
      paidAt: new Date().toISOString()
    };

    await this.updateRequestStatus(id, 'CLOSED', { payment: updatedPayment });
  },

  // Listen to provider requests
  listenIncomingRequests(providerId: string, callback: (reqs: ServiceRequest[]) => void) {
    const q = query(
      collection(db, "requests"), 
      where("providerId", "==", providerId),
      orderBy("createdAt", "desc")
    );

    const mergeWithLocal = (firestoreList: ServiceRequest[]) => {
      const localRequests: ServiceRequest[] = JSON.parse(localStorage.getItem("silverhands_mock_requests") || "[]");
      const firestoreIds = new Set(firestoreList.map(r => r.id));
      const combined = [...firestoreList];
      for (const localReq of localRequests) {
        const isMatch = !providerId || localReq.providerId === providerId || localReq.providerId === 'provider_default' || !localReq.providerId;
        if (isMatch && localReq.id && !firestoreIds.has(localReq.id)) {
          combined.push(localReq);
        }
      }
      combined.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return combined;
    };

    try {
      return onSnapshot(q, (snap) => {
        const list: ServiceRequest[] = [];
        snap.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() } as ServiceRequest);
        });
        callback(mergeWithLocal(list));
      }, (err) => {
        console.warn("Realtime listenIncomingRequests listener, fallback to local:", err);
        this.getProviderRequestsDirect(providerId).then(callback);
      });
    } catch (e) {
      console.warn("Firestore onSnapshot subscription failed, polling:", e);
      this.getProviderRequestsDirect(providerId).then(callback);
      return () => {};
    }
  },

  async getProviderRequestsDirect(providerId: string): Promise<ServiceRequest[]> {
    let list: ServiceRequest[] = [];
    try {
      const q = query(collection(db, "requests"), where("providerId", "==", providerId));
      const snap = await getDocs(q);
      snap.forEach((doc) => list.push({ id: doc.id, ...doc.data() } as ServiceRequest));
    } catch (e) {
      console.warn("Direct requests query:", e);
    }
    const localRequests: ServiceRequest[] = JSON.parse(localStorage.getItem("silverhands_mock_requests") || "[]");
    const existingIds = new Set(list.map(r => r.id));
    for (const localReq of localRequests) {
      const isMatch = !providerId || localReq.providerId === providerId || localReq.providerId === 'provider_default' || !localReq.providerId;
      if (isMatch && localReq.id && !existingIds.has(localReq.id)) {
        list.push(localReq);
      }
    }
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return list;
  },

  // Listen to customer requests
  listenCustomerRequests(customerId: string, callback: (reqs: ServiceRequest[]) => void) {
    const q = query(
      collection(db, "requests"), 
      where("customerId", "==", customerId),
      orderBy("createdAt", "desc")
    );

    const mergeWithLocal = (firestoreList: ServiceRequest[]) => {
      const localRequests: ServiceRequest[] = JSON.parse(localStorage.getItem("silverhands_mock_requests") || "[]")
        .filter((r: any) => r.customerId === customerId);
      const firestoreIds = new Set(firestoreList.map(r => r.id));
      const combined = [...firestoreList];
      for (const localReq of localRequests) {
        if (localReq.id && !firestoreIds.has(localReq.id)) {
          combined.push(localReq);
        }
      }
      combined.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return combined;
    };

    try {
      return onSnapshot(q, (snap) => {
        const list: ServiceRequest[] = [];
        snap.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() } as ServiceRequest);
        });
        callback(mergeWithLocal(list));
      }, (err) => {
        this.getCustomerRequestsDirect(customerId).then(callback);
      });
    } catch (e) {
      this.getCustomerRequestsDirect(customerId).then(callback);
      return () => {};
    }
  },

  async getCustomerRequestsDirect(customerId: string): Promise<ServiceRequest[]> {
    let list: ServiceRequest[] = [];
    try {
      const q = query(collection(db, "requests"), where("customerId", "==", customerId));
      const snap = await getDocs(q);
      snap.forEach((doc) => list.push({ id: doc.id, ...doc.data() } as ServiceRequest));
    } catch (e) {
      console.warn("Direct customer requests query error:", e);
    }
    const localRequests: ServiceRequest[] = JSON.parse(localStorage.getItem("silverhands_mock_requests") || "[]")
      .filter((r: any) => r.customerId === customerId);
    const existingIds = new Set(list.map(r => r.id));
    for (const localReq of localRequests) {
      if (localReq.id && !existingIds.has(localReq.id)) {
        list.push(localReq);
      }
    }
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return list;
  },

  // Notification center utils
  async createNotification(notif: Omit<NotificationItem, "read" | "createdAt">): Promise<void> {
    const newNotif = {
      ...notif,
      read: false,
      createdAt: new Date().toISOString()
    };
    try {
      await addDoc(collection(db, "notifications"), newNotif);
    } catch (e) {
      console.warn("Firestore notification create fail:", e);
      const list = JSON.parse(localStorage.getItem("silverhands_mock_notifs") || "[]");
      list.unshift({ id: "notif_" + Date.now(), ...newNotif });
      localStorage.setItem("silverhands_mock_notifs", JSON.stringify(list));
    }
  },

  listenNotifications(userId: string, callback: (notifs: NotificationItem[]) => void) {
    const q = query(
      collection(db, "notifications"), 
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    try {
      return onSnapshot(q, (snap) => {
        const list: NotificationItem[] = [];
        snap.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() } as NotificationItem);
        });
        callback(list);
      }, (err) => {
        console.warn("Firestore listenNotifications error, fallback to local:", err);
        const list = JSON.parse(localStorage.getItem("silverhands_mock_notifs") || "[]");
        callback(list.filter((n: any) => n.userId === userId));
      });
    } catch (e) {
      console.warn("onSnapshot listenNotifications setup failed, fallback:", e);
      const list = JSON.parse(localStorage.getItem("silverhands_mock_notifs") || "[]");
      callback(list.filter((n: any) => n.userId === userId));
      return () => {};
    }
  },

  async markNotificationRead(id: string): Promise<void> {
    try {
      const ref = doc(db, "notifications", id);
      await updateDoc(ref, { read: true });
    } catch (e) {
      console.warn("Firestore markNotificationRead error:", e);
    }
    const list = JSON.parse(localStorage.getItem("silverhands_mock_notifs") || "[]");
    const idx = list.findIndex((n: any) => n.id === id);
    if (idx !== -1) {
      list[idx].read = true;
      localStorage.setItem("silverhands_mock_notifs", JSON.stringify(list));
    }
  },

  // Calendar Event utils
  async createCalendarEvent(evt: Omit<CalendarEvent, "id">): Promise<void> {
    try {
      await addDoc(collection(db, "calendarEvents"), evt);
    } catch (e) {
      console.warn("Firestore calendar create fail:", e);
      const list = JSON.parse(localStorage.getItem("silverhands_mock_cal") || "[]");
      list.push({ id: "cal_" + Date.now(), ...evt });
      localStorage.setItem("silverhands_mock_cal", JSON.stringify(list));
    }
  },

  async getCalendarEvents(providerId: string): Promise<CalendarEvent[]> {
    const eventsMap = new Map<string, CalendarEvent>();

    // 1. Explicit calendarEvents collection
    try {
      const q = query(collection(db, "calendarEvents"), where("providerId", "==", providerId));
      const snap = await getDocs(q);
      snap.forEach(d => {
        const item = { id: d.id, ...d.data() } as CalendarEvent;
        if (item.id) eventsMap.set(item.id, item);
      });
    } catch(e) {}
    
    // Fallback local storage calendar items
    const localCal = JSON.parse(localStorage.getItem("silverhands_mock_cal") || "[]");
    localCal.filter((e: any) => e.providerId === providerId).forEach((e: any) => {
      if (e.id) eventsMap.set(e.id, e);
    });

    // 2. Dynamically convert active service requests into calendar events
    try {
      const reqs = await this.getProviderRequestsDirect(providerId);
      reqs.forEach(req => {
        if (req.status !== 'REJECTED' && req.status !== 'CANCELLED') {
          const reqId = req.id || `req_${Date.now()}`;
          const eventId = `req_cal_${reqId}`;
          if (!eventsMap.has(eventId)) {
            // Build valid ISO timestamps if missing
            const startDate = req.schedule?.date || new Date().toISOString().split('T')[0];
            const startTime = req.schedule?.startTime || '10:00';
            const endTime = req.schedule?.endTime || '12:00';
            
            const startTimestamp = req.schedule?.startTimestamp || `${startDate}T${startTime}:00`;
            const endTimestamp = req.schedule?.endTimestamp || `${startDate}T${endTime}:00`;

            eventsMap.set(eventId, {
              id: eventId,
              title: `${req.serviceName} (${req.customerName})`,
              providerId: req.providerId,
              customerId: req.customerId,
              startTimestamp,
              endTimestamp,
              status: req.status === 'REQUESTED' ? 'SCHEDULED' : (req.status as any),
              requestId: reqId
            });
          }
        }
      });
    } catch (e) {
      console.warn("getCalendarEvents request sync error:", e);
    }

    return Array.from(eventsMap.values());
  }
};
