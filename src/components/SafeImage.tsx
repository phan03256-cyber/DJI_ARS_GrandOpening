import { useState } from "react";
// @ts-ignore
import regeneratedImage from "../assets/images/regenerated_image_1781761585346.png";
// @ts-ignore
import s2CardWorkshopNew from "../s2_card_workshop_03.jpg";
// @ts-ignore
import s4PromoBannerNew from "../../assets/S4 promotion banner.jpg";
// @ts-ignore
import s2CardDkNew from "../../assets/s2 card dk.jpg";
// @ts-ignore
import s2CardWsNew from "../../assets/s2 card ws.jpg";
// @ts-ignore
import s4VoucherNewImg from "../../assets/s4 voucher new.jpg";
// @ts-ignore
import s5WorkshopNewImg from "../../assets/s5 work shop.jpg";
// @ts-ignore
import s4PromoKeyvisual04 from "./s4_promo_keyvisual_04.jpg";
// @ts-ignore
import minigame1 from "../lib/minigame 1.png";
// @ts-ignore
import minigame2 from "../lib/Minigame 2.png";
// @ts-ignore
import minigame3 from "../lib/Minigame 3.png";
// @ts-ignore
import minigame4 from "../lib/Minigame 4.png";
// @ts-ignore
import minigame5 from "../lib/Minigame 5.png";
// @ts-ignore
import s2ReviewWithoutText from "./s2 review without text.jpg";
// @ts-ignore
import s2CardWorkshop08 from "./s2_card_workshop_08.jpg";
// @ts-ignore
import logoWhite from "../data/LOGO GV_TRẮNG.png";
// @ts-ignore
import logoBlack from "../data/LOGO GV_ĐEN.png";

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
}

// Map real asset names from data to matching high-aesthetic premium imagery
const FALLBACK_MAP: Record<string, string> = {
  "s0_logo_brand_01.svg": "https://img.icons8.com/color/96/dji.png", // fallback actual icon
  "s0_logo_brand_01.svg.png": "https://img.icons8.com/color/96/dji.png",
  "demo_safezone.jpg": "/assets/demo_safezone.jpg",
  "s1_hero_bg_02.jpg": "/assets/s1_hero_bg_02.jpg.jpg",
  "s1_hero_bg_02.jpg.jpg": "/assets/s1_hero_bg_02.jpg.jpg",
  "s1_hero_bg_01.jpg": "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1600&q=80",
  "s1_hero_bg_01.jpg.jpg": "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1600&q=80",
  "s2_program_overview_01.jpg": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
  "s2_program_overview_01.jpg.jpg": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
  "s2_card_minigame_02.png": "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=400&q=80",
  "s2_card_minigame_02.png.jpg": "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=400&q=80",
  "s4_promo_keyvisual_02.jpg.jpg": "/assets/s4_promo_keyvisual_02.jpg.jpg",
  "s2_card_workshop_03.jpg": s2CardWorkshopNew,
  "s2_card_workshop_03.png": s2CardWorkshopNew,
  "s2_card_workshop_03.png.jpg": s2CardWorkshopNew,
  "s2_card_register_04.png": "https://images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&w=400&q=80",
  "s2_card_register_04.png.jpg": "https://images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&w=400&q=80",
  "s2_card_promo_05.png": "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=400&q=80",
  "s2_card_promo_05.png.jpg": "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=400&q=80",
  "s3_hoarding_mockup_01.jpg": "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80",
  "regenerated_image_1780141488157.png": "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80",
  "regenerated_image_1780141488157.png.jpg": "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80",
  "regenerated_image_1781761585346.png": regeneratedImage,
  "Artboard 1.png": minigame1,
  "Artboard 2.png": minigame2,
  "Artboard 3.png": minigame3,
  "Artboard 4.png": minigame4,
  "Artboard 5.png": minigame5,
  "minigame 1.png": minigame1,
  "Minigame 2.png": minigame2,
  "Minigame 3.png": minigame3,
  "Minigame 4.png": minigame4,
  "Minigame 5.png": minigame5,
  "s3_prize_om8p_02.png": "https://images.unsplash.com/photo-1584438784894-089d6a128f3e?auto=format&fit=crop&w=400&q=80",
  "s3_prize_mini4pro_03.png": "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=400&q=80",
  "s3_prize_action6_04.png": "https://images.unsplash.com/photo-1502920514313-52581002a659?auto=format&fit=crop&w=400&q=80",
  "s3_prize_pocket4_05.png": "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=400&q=80",
  "s3_prize_micmini2_06.png": "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=400&q=80",
  "s3_merch_cablebag_07.png": "https://images.unsplash.com/photo-1622547748225-3fc4abd2cca0?auto=format&fit=crop&w=400&q=80",
  "s3_merch_totebag_08.png": "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=400&q=80",
  "s4_promo_keyvisual_01.jpg": "/assets/s4_promo_keyvisual_01.jpg.jpg",
  "s4_promo_keyvisual_01.jpg.jpg": "/assets/s4_promo_keyvisual_01.jpg.jpg",
  "s4_voucher_romo_02.png": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=500&q=80",
  "s4_voucher_romo_02.png.jpg": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=500&q=80",
  "s4_voucher_flycam_03.png": "https://images.unsplash.com/photo-1620121692029-d088224ddc74?auto=format&fit=crop&w=500&q=80",
  "s4_voucher_flycam_03.png.jpg": "https://images.unsplash.com/photo-1620121692029-d088224ddc74?auto=format&fit=crop&w=500&q=80",
  "s4_voucher_pocket_04.png": "https://images.unsplash.com/photo-1618005198143-e52834643521?auto=format&fit=crop&w=500&q=80",
  "s4_voucher_pocket_04.png.jpg": "https://images.unsplash.com/photo-1618005198143-e52834643521?auto=format&fit=crop&w=500&q=80",
  "s4_voucher_action_05.png": "https://images.unsplash.com/photo-1618005161304-48cb15858d4e?auto=format&fit=crop&w=500&q=80",
  "s4_voucher_action_05.png.jpg": "https://images.unsplash.com/photo-1618005161304-48cb15858d4e?auto=format&fit=crop&w=500&q=80",
  "s4_voucher_mobile_06.png": "https://images.unsplash.com/photo-1618005175253-ab0e9a7e6ec1?auto=format&fit=crop&w=500&q=80",
  "s4_voucher_mobile_06.png.jpg": "https://images.unsplash.com/photo-1618005175253-ab0e9a7e6ec1?auto=format&fit=crop&w=500&q=80",
  "s2 card dk.jpg": s2CardDkNew,
  "s2 card ws.jpg": s2CardWsNew,
  "s2_card_workshop_08.jpg": s2CardWorkshop08,
  "s2_card_workshop_08.jpg.jpg": s2CardWorkshop08,
  "s2 review without text.jpg": s2ReviewWithoutText,
  "s2 review without text.jpg.jpg": s2ReviewWithoutText,
  "LOGO GV_TRẮNG.png": logoWhite,
  "LOGO GV_ĐEN.png": logoBlack,
  "s4 voucher new.jpg": s4VoucherNewImg,
  "s5 work shop.jpg": s5WorkshopNewImg,
  "S4 promotion banner.jpg": s4PromoBannerNew,
  "S4 promotion banner new.jpg": s4PromoBannerNew,
  "s4_promo_keyvisual_04.jpg": s4PromoKeyvisual04,
  "s4_promo_keyvisual_04.jpg.jpg": s4PromoKeyvisual04,
  "s5_workshop_banner_01.jpg": s5WorkshopNewImg,
  "s5_workshop_banner_01.jpg.jpg": s5WorkshopNewImg,
  "s5_workshop_banner_01,jpg-1.jpg": s5WorkshopNewImg,
  "s5_priority_pass_badge_02.png": "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=400&q=80",
  "s5_priority_pass_badge_02.png.png": "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=400&q=80",
  "s6_showroom_gift_01.jpg": "https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=800&q=80",
  "s6_showroom_gift_01.jpg.jpg": "https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=800&q=80"
};

export default function SafeImage({ src, alt, className = "" }: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  // Extract the filename from the path, e.g. "s1_hero_bg_01.jpg"
  const decodedFilename = decodeURIComponent(src.split("/").pop() || "");
  const fallbackUrl = FALLBACK_MAP[decodedFilename] || "https://picsum.photos/seed/dji/800/600";

  const handleImgError = () => {
    if (!hasError) {
      setHasError(true);
    }
  };

  return (
    <img
      src={hasError ? fallbackUrl : src}
      alt={alt}
      className={className}
      onError={handleImgError}
      referrerPolicy="no-referrer"
    />
  );
}
