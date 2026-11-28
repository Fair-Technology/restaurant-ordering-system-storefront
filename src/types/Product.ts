import type { FulfilmentMode } from '../store/slices/shopSlice';
import type {
  CatalogAdditiveDto as CatalogAdditive,
  CatalogLabelDto as CatalogLabel,
} from '../api/endpoints';
export type { CatalogAdditive, CatalogLabel };

export interface Product {
  id: string;
  label: string;
  imageURL: string;
  description: string;
  isAvailable: boolean;
  /** True while the dish is inside its sold-out window (server-computed). */
  soldOut: boolean;
  /** True for dishes (e.g. alcohol) the diner must confirm they are old enough to order. */
  ageRestricted: boolean;
  /** Unit price the server charges right now: the offer price while an offer is on, else the normal price. */
  price: number;
  /** Normal price, set only while an offer is on (shown struck through next to `price`). */
  regularPrice?: number;
  /** Owner's name for the offer (e.g. "Lunch special"), if any. */
  offerLabel?: string;
  categories: Category[];
  variantTypes: VariantType[];
  addons: AddonGroup[];
  allergens: CatalogLabel[];
  additives: CatalogAdditive[];
  dietaryTags: CatalogLabel[];
  spice: CatalogLabel | null;
  /** Menu language this product's text is localized to (e.g. 'de', 'en') */
  language: string;
  /** Set when the dish is not on offer right now: when it is, in words (e.g. "Available Mon–Fri 11:30–14:30"). */
  availableLater?: string;
  /** Set on the menu when the dish cannot be delivered but delivery is on offer (not on a table). */
  notForDelivery?: boolean;
  /** Ways of ordering the server says this dish is not offered for. */
  unavailableModes?: FulfilmentMode[];
  /** Set only for a combo: its choices, each with the dishes the diner may pick. */
  combo?: ComboChoiceGroup[];
}

/** One choice in a combo; the diner picks exactly one of `options`. */
export interface ComboChoiceGroup {
  id: string;
  label: string;
  options: Product[];
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
}

export interface VariantType {
  id: string;
  label: string;
  variants: Variant[];
}

export interface Variant {
  id: string;
  label: string;
  imageURL: string;
  priceDelta: number;
  isAvailable: boolean;
  allergens: CatalogLabel[];
  additives: CatalogAdditive[];
}

export interface AddonGroup {
  id: string;
  label: string;
  minSelectable: number;
  maxSelectable: number;
  options: AddonOption[];
}

export interface AddonOption {
  id: string;
  label: string;
  imageURL: string;
  /** Heading the extra is grouped under in the customise popup; absent = its add-on group's name. */
  category?: string;
  priceDelta: number;
  isAvailable: boolean;
  allergens: CatalogLabel[];
  additives: CatalogAdditive[];
}
