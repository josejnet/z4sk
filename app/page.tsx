import { HomeContent } from "./components/HomeContent";
import { currentPublicLocale, publicCopy, publicMetadata } from "./lib/public-seo";

export const generateMetadata = () => publicMetadata("/");

export default async function Home() {
  const locale = await currentPublicLocale();
  const [subtitle] = publicCopy("/", locale === "machine" ? "en" : locale);
  return <HomeContent subtitle={subtitle} />;
}
