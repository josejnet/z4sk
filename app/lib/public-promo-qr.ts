import QRCode from "qrcode";
import { site } from "./site";

export async function makePublicPromoQr(id: string) {
  const url = new URL(`/promo/${encodeURIComponent(id)}`, site.url).href;
  const png = await QRCode.toDataURL(url, { width: 1200, margin: 2, color: { dark: "#111111", light: "#ffffff" } });
  return { url, png };
}
