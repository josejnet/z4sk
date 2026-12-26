import { GuidePage } from "../GuidePage";
import { publicMetadata } from "../../lib/public-seo";

export const generateMetadata = () => publicMetadata("/guides/private-whatsapp-questionnaire");

export default function PrivateWhatsappQuestionnaire() {
  return <GuidePage path="/guides/private-whatsapp-questionnaire" />;
}
