import { HomeContent } from "./components/HomeContent";
import { publicMetadata } from "./lib/public-seo";

export const generateMetadata = () => publicMetadata("/");

export default function Home() { return <HomeContent />; }
