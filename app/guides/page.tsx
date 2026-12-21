import { GuidePage } from "./GuidePage";
import { publicMetadata } from "../lib/public-seo";

export const generateMetadata = () => publicMetadata("/guides");

export default function Guides() {
  return <GuidePage />;
}
