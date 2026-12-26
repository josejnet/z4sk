import { GuidePage } from "../GuidePage";
import { publicMetadata } from "../../lib/public-seo";

export const generateMetadata = () => publicMetadata("/guides/questions-for-whatsapp");

export default function QuestionsForWhatsapp() {
  return <GuidePage path="/guides/questions-for-whatsapp" />;
}
