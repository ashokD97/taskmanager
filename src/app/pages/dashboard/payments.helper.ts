interface Payment {
  order_date: string; // ISO UTC string
  payment_amount: number;
  discount_amount?: string | number;
}

export class PaymentsAnalytics {
  paymentsData: Payment[] = [];

  todayPaymentCount = 0;
  todayDiscountAmount = 0;
  thisMonthPaymentCount = 0;
  thisMonthDiscountAmount = 0;
  lastMonthPaymentCount = 0;
  lastMonthDiscountAmount = 0;

  constructor(payments: Payment[]) {
    this.paymentsData = payments;
    this.calculateAll();
  }

  /* ------------------ PUBLIC API ------------------ */

  calculateAll() {
    this.getTodayPaymentCount();
    this.getThisMonthPaymentCount();
    this.getLastMonthPaymentCount();
  }

  /* ------------------ CORE LOGIC ------------------ */

  private getTodayPaymentCount() {
    const payments = this.paymentsData.filter((p) =>
      this.isToday(p.order_date)
    );

    this.todayPaymentCount = this.sumPayments(payments);
    this.todayDiscountAmount = payments.reduce(
      (sum, p) => sum + Number(p.discount_amount || 0),
      0
    );
  }

  private getThisMonthPaymentCount() {
    const payments = this.paymentsData.filter((p) =>
      this.isThisMonth(p.order_date)
    );

    this.thisMonthPaymentCount = this.sumPayments(payments);
    this.thisMonthDiscountAmount = payments.reduce(
      (sum, p) => sum + Number(p.discount_amount || 0),
      0
    );
  }

  private getLastMonthPaymentCount() {
    const payments = this.paymentsData.filter((p) =>
      this.isLastMonth(p.order_date)
    );

    this.lastMonthPaymentCount = this.sumPayments(payments);

    this.lastMonthDiscountAmount = payments.reduce(
      (sum, p) => sum + Number(p.discount_amount || 0),
      0
    );
  }

  /* ------------------ HELPERS ------------------ */

  private sumPayments(payments: Payment[]): number {
    return payments.reduce(
      (sum, p) =>
        sum + Number(p.payment_amount || 0) + Number(p.discount_amount || 0),
      0
    );
  }

  /* ------------------ DATE HELPERS ------------------ */

  // Convert UTC → IST safely
  private convertUTCToIST(dateStr: string): Date {
    const utcDate = new Date(dateStr);

    // IST offset = +5:30
    const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

    return new Date(utcDate.getTime() + IST_OFFSET_MS);
  }

  private isToday(orderDate: string): boolean {
    const date = this.convertUTCToIST(orderDate);
    const today = new Date();

    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  }

  private isThisMonth(orderDate: string): boolean {
    const date = this.convertUTCToIST(orderDate);
    const today = new Date();

    return (
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  }

  private isLastMonth(orderDate: string): boolean {
    const date = this.convertUTCToIST(orderDate);
    const today = new Date();

    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);

    return (
      date.getMonth() === lastMonth.getMonth() &&
      date.getFullYear() === lastMonth.getFullYear()
    );
  }
}
