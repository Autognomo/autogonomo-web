export type UserRole = 'admin' | 'operator' | 'logistics' | 'client' | 'delivery' | 'buyer' | 'handyman';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  specialty?: string; // For handymen (e.g., 'electrician', 'plumber')
  address?: string;
  phone?: string;
  loyaltyPoints: number; // Number of completed services
  referralCode?: string;
  referredBy?: string;
  isAvailable?: boolean;
  preferences?: {
    favoriteProducts?: string[];
    defaultAddress?: string;
    defaultPhone?: string;
    notificationSettings?: boolean;
  };
}

export interface Supermarket {
  id: string;
  name: string;
  color: string; // Hex or Tailwind color class
  isActive: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  provider: string; // This will now be the Supermarket ID
  tags: string[];
  image: string;
  gallery?: string[];
  isActive: boolean;
  observations?: string;
}

export interface PopupConfig {
  id: string;
  title: string;
  description: string;
  image: string;
  price?: number;
  link: string;
  isActive: boolean;
  targetPage: 'home' | 'market' | 'all';
  displayTime: number; // Time in seconds before showing
  createdAt: any;
}

export interface CartItem extends Product {
  quantity: number;
}

export type OrderStatus = 'pending' | 'preparing' | 'assigned' | 'delivering' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  userId: string;
  userName: string;
  products: CartItem[];
  subtotal: number;
  deliveryFee: number;
  taxAmount: number;
  total: number;
  status: OrderStatus;
  deliveryDate: string;
  address: string;
  notes?: string;
  assignedTo?: string; // Delivery person UID
  buyerId?: string; // Buyer UID
  createdAt: any;
}

export type RequestType = 'recado' | 'encomienda' | 'recogida' | 'gestion' | 'lavanderia' | 'aseo' | 'manitas';
export type RequestStatus = 'pending' | 'accepted' | 'rejected' | 'assigned' | 'completed';
export type Priority = 'low' | 'medium' | 'high';

export interface CustomSection {
  id: string;
  title: string;
  content: string;
  image?: string;
  isActive: boolean;
}

export interface HomeSettings {
  showHero: boolean;
  showCarousel: boolean;
  showOfferOfWeek: boolean;
  showHowItWorks: boolean;
  showServices: boolean;
  showWeeklyRoutes: boolean;
  offerProductId?: string;
  sectionOrder?: string[];
  customSections?: CustomSection[];
  featuredLabels?: string[];
  // New fields
  deliveryBaseFee: number;
  deliveryKmFee: number;
  showTax: boolean;
  taxPercentage: number;
  confirmationMessage: string;
  confirmationImage?: string;
}

export interface WeeklyRoute {
  id: string;
  day: 'Lunes' | 'Martes' | 'Miércoles' | 'Jueves' | 'Viernes' | 'Sábado' | 'Domingo';
  route: string;
  destinations: string[];
  isActive: boolean;
  estimatedTime?: string;
}

export interface Referral {
  id: string;
  referrerId: string;
  referredEmail: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: any;
}

export interface Label {
  id: string;
  name: string;
  color: string;
  isActive: boolean;
}

export interface ServiceRequest {
  id: string;
  userId: string;
  userName: string;
  type: RequestType;
  description: string;
  origin?: string;
  destination?: string;
  date: string;
  priority: Priority;
  status: RequestStatus;
  createdAt: any;
}
