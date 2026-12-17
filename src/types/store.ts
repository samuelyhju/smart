export type ProductCategory =
  | 'Celulares'
  | 'Notebooks'
  | 'PCs'
  | 'Tablets'
  | 'Acessórios';

export type ProductCondition = 'Novo' | 'Seminovo';

export interface ProductSpecs {
  storage: string;
  ram: string;
  processor: string;
  screen: string;
  camera: string;
  battery: string;
  color: string;
  warranty: string;
  includedItems: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  condition: ProductCondition;
  price: number;
  inStock: boolean;
  featured: boolean;
  visible: boolean;
  imageUrl: string;
  description: string;
  specs: ProductSpecs;
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface StoreSettings {
  companyName: string;
  whatsapp: string;
  phone: string;
  instagram: string;
  address: string;
  addressComplement: string;
  hoursWeekdays: string;
  hoursSaturday: string;
  hoursNote: string;
  mapsQuery: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  role: 'owner' | 'admin';
  addedBy: string;
  createdAt?: unknown;
}

export interface OwnershipState {
  transferred: boolean;
  ownerUid: string;
  transferredBy: string;
  transferredAt?: unknown;
}
