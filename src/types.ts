export interface Chale {
  id: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  pricePerNight: number;
  priceDisplay?: string;
  maxGuests: number;
  mainImage: string;
  galleryImages: string[];
  sizeSqm: number;
  outdoorSizeSqm: number;
  highlights: string[];
  features: {
    iconName: string;
    label: string;
  }[];
}

export interface BookingAddon {
  id: string;
  name: string;
  description: string;
  price: number;
  type: "per_night" | "flat";
}

export interface BookingState {
  chaleId: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  kids: number;
  selectedAddons: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface ExperienceItem {
  id: string;
  title: string;
  description: string;
  image: string;
  category: "gastronomy" | "romance" | "nature" | "wellness" | "leisure" | "pets";
}

export interface BookingSettings {
  propertyName: string;
  whatsappNumber: string;
  defaultPrice: number;
}

export interface DayData {
  status: 'available' | 'blocked';
  price?: number;
  note?: string;
}

