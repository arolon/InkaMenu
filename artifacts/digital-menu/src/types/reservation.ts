export type SeatingPreference = 'inside' | 'patio' | 'no-preference';

export type ReservationStatus = 'confirmed' | 'seated' | 'cancelled' | 'no-show';

export interface ReservationPreferences {
  wheelchair?: boolean;
  hearing?: boolean;
  blind?: boolean;
}

export interface ReservationContact {
  firstName: string;
  lastName: string;
  phone: string;
}

export interface ReservationDetails {
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  numberOfPeople: number;
  seating?: SeatingPreference;
}

export interface ReservationSubmission {
  reservation: ReservationDetails;
  contact: ReservationContact;
  preferences?: ReservationPreferences;
  specialRequests?: string;
}

export interface Reservation {
  id: string;
  reservation_date: string; // YYYY-MM-DD
  reservation_time: string; // HH:MM
  guests: number;
  first_name: string;
  last_name: string;
  phone_number: string;
  seating: SeatingPreference;
  wheelchair: boolean;
  hearing: boolean;
  blind: boolean;
  special_requests: string;
  notes: string;
  status: ReservationStatus;
  created_at: string;
  updated_at: string;
}

export interface DayHours {
  open: string;
  close: string;
  closed: boolean;
}

export interface RestaurantHours {
  sunday: DayHours;
  monday: DayHours;
  tuesday: DayHours;
  wednesday: DayHours;
  thursday: DayHours;
  friday: DayHours;
  saturday: DayHours;
}

export interface ReservationConstraints {
  maxPeople: number;
  minPeople: number;
  minDaysAdvance: number;
  maxDaysAdvance: number;
  timeInterval: number;
}

export interface RestaurantConfig {
  restaurant: {
    name: string;
    hours: RestaurantHours;
    reservation: ReservationConstraints;
  };
  languages: {
    en: TranslationDict;
    es: TranslationDict;
  };
}

export interface TranslationDict {
  title: string;
  subtitle: string;
  sections: {
    dateTime: string;
    contact: string;
    preferences: string;
    specialRequests: string;
  };
  fields: {
    date: string;
    time: string;
    people: string;
    firstName: string;
    lastName: string;
    phone: string;
    phoneHelper?: string;
    phonePlaceholder?: string;
    seatingPreference: string;
    accessibility: string;
    specialRequests: string;
  };
  options: {
    inside: string;
    patio: string;
    noPreference: string;
    wheelchair: string;
    hearing: string;
    blind: string;
  };
  placeholders: {
    selectDateFirst: string;
    selectTime: string;
    restaurantClosed: string;
    specialRequests: string;
  };
  buttons: {
    submit: string;
    submitting: string;
    viewMenu: string;
    bookAnother: string;
    backToMenu: string;
  };
  validation: {
    required: string;
    dateAdvance: string;
    restaurantClosed: string;
    peopleRange: string;
    validPhone: string;
    validName: string;
  };
  success: {
    title: string;
    message: string;
    notice?: string;
    reference?: string;
    summaryTitle: string;
  };
  error: {
    title: string;
    message: string;
  };
  console: {
    welcome: string;
    dataMessage: string;
  };
}
