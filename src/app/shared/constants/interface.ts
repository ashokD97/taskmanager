export interface IColumn {
  field: string;
  header: string;
}

export interface ISubscription {
  customer_id: number;
  customer_name: string;
  library_name: string;
  library_seat: number | string;
  order_start_date: string;
  order_end_date: string;
  library_start_time: string;
  library_end_time: string;
  customer_email: string;
  customer_phone: string;
  is_active: boolean;
  status: number;
  id: number;
}

export interface ISubscriptionExpiring {
  id?: number;
  customer_name?: string;
  customer_phone?: string | number;
  library_seat?: number | string;
  // library_status?: string;
  // expiring_today?: boolean;
  // expiring_within_3_days?: boolean;
  // expiring_within_7_days?: boolean;
  order_end_date?: string;
}

export interface IPaymentHistroy {
  customer_name: string;
  customer_phone: string;
  library_seat: string;
  created_at: string;
  order_id: string;
  payment_amount: number;
  payment_today: boolean;
  payment_within_7_days: boolean;
  payment_within_last_month: boolean;
  payment_older: boolean;
  coupon_used: string;
  settled_at: string;
  discount_amount: string;
  order_date: string;
  order_start_date: string;
}

export interface ILibraryDetails {
  address: string;
  city: string;
  state: string;
  pincode: string;
  contactName: string;
  contactNumber: string;
  contact_number_alt?: string;
  contactEmail?: string;
  seats?: string;
  description?: string;
  timings: ITimings[];
  faqs?: IFaqs[];
  price_hour?: number;
  price_day?: number;
  price_week?: number;
  price_month?: number;
  price_quarter?: number;
  price_half_year?: number;
  price_yearly?: number;
  slots: ISlot[];
  amenities: IAmenities[];
}

export interface ITimings {
  id: number;
  day: string;
  blocks: any[];
  medias: any[];
  browsers: any[];
  close_time: string;
  open_time: string;
  is_repeater: boolean;
  repeater_target_id: number | null;
}

export interface IFaqs {
  id: number;
  Question: string;
  Answer: string;
  blocks: any[];
  browsers: any[];
  is_repeater: boolean;
  medias: any[];
  repeater_target_id: number | null;
}

export interface IAmenities {
  slug: string;
  name: string;
}

export interface IFieldsDisabled {
  [key: string]: any;
  global: boolean;
  description: boolean;
  address: boolean;
  city: boolean;
  state: boolean;
  pincode: boolean;
  timings: boolean;
  amenities: boolean;
  faqs: boolean;
  slots: { [id: number | string]: boolean };
}

export interface IPriceItem {
  key: string;
  value: number | string;
}

export interface ISlot {
  slot_id: number;
  slot_start: string;
  slot_end: string;
  prices: {
    price_hour: number;
    price_day: number;
    price_week: number;
    price_month: number;
    price_half_year: number;
    price_year: number;
  };
}
