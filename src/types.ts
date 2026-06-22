export interface MenuItem {
  id: string;
  label: string;
  target: string;
}

export interface NavbarData {
  primaryTitle: string;
  secondaryTitle: string;
  logoText: string;
  logoImage: string;
  menuItems: MenuItem[];
  ctaText: string;
}

export interface HeroData {
  primaryTitle: string;
  secondaryTitle: string;
  bgImage: string;
  slogan: string;
  targetDate: string;
  location: string;
  eventDate: string;
  ctaLeft: { label: string; target: string };
  ctaRight: { label: string; target: string };
}

export interface OverviewCard {
  id: string;
  title: string;
  image: string;
  link: string;
  badge: string;
}

export interface OverviewData {
  primaryTitle: string;
  secondaryTitle: string;
  bgBanner: string;
  description: string;
  cards: OverviewCard[];
  bannerSubTitle?: string;
  bannerTitle?: string;
  bannerDesc?: string;
  bannerCta?: string;
}

export interface MinigameStep {
  step: string;
  label: string;
  desc: string;
}

export interface MinigamePrize {
  category: string;
  name: string;
  quantity: string;
  image: string;
  pdpLink?: string;
}

export interface MinigameMerch {
  name: string;
  quantity: string;
  desc: string;
  image: string;
}

export interface MinigameData {
  primaryTitle: string;
  secondaryTitle: string;
  bgBanner: string;
  steps: MinigameStep[];
  prizes: MinigamePrize[];
  merch: MinigameMerch[];
  terms: string[];
  stepsTitle?: string;
  deadlineText?: string;
  termsTitle?: string;
}

export interface PromoVoucher {
  title: string;
  discount: string;
  image: string;
}

export interface PromoData {
  primaryTitle: string;
  secondaryTitle: string;
  description: string;
  keyVisual: string;
  vouchers: PromoVoucher[];
  timeline: {
    time: string;
    location: string;
    rule: string;
  };
}

export interface WorkshopTab {
  id: string;
  label: string;
  time: string;
  title: string;
  status: string;
  content: string;
}

export interface WorkshopData {
  primaryTitle: string;
  secondaryTitle: string;
  description: string;
  banner: string;
  priorityBadge: string;
  tabs: WorkshopTab[];
  courseOptions?: string[];
}

export interface ShowroomData {
  primaryTitle: string;
  secondaryTitle: string;
  description: string;
  subDesc: string;
  productOptions: string[];
  giftOptions?: Array<{ id: string; name: string; desc: string; image: string }>;
  image: string;
  closingTitle?: string;
  closingDesc?: string;
  closingConnectLabel?: string;
  socialLinks?: Array<{ id: string; name: string; url: string }>;
  closingFooter?: string;
}

export interface ContentData {
  s0_navbar: NavbarData;
  s1_hero: HeroData;
  s2_overview: OverviewData;
  s3_minigame: MinigameData;
  s4_promo: PromoData;
  s5_workshop: WorkshopData;
  s6_showroom: ShowroomData;
}

export interface RegistrationItem {
  id: string;
  type: "Workshop" | "Showroom";
  fullname: string;
  phone: string;
  email: string;
  detail: string;
  socialLink: string;
  createdAt: string;
  synced: boolean;
}
