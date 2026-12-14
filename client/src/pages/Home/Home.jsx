import { Helmet } from "react-helmet-async";
import QuoteCta from "@/Shared/QuoteCta/QuoteCta";
import CategoryTiles from "./sections/CategoryTiles";
import FabricShowcase from "./sections/FabricShowcase";
import FeaturedCollections from "./sections/FeaturedCollections";
import Hero from "./sections/Hero";
import MadeToMeasureStory from "./sections/MadeToMeasureStory";
import Pathways from "./sections/Pathways";
import WholesaleProcess from "./sections/WholesaleProcess";

/** The home page: wholesale first, then the ready-to-wear line, cloth and made to measure. */
export default function Home() {
	return (
		<>
			<Helmet>
				<title>Advance Suite | Wholesale and ready-to-wear tailoring</title>
				<meta
					name="description"
					content="Wholesale, private-label and ready-to-wear tailoring. An independent SaihanLabs demonstration prototype."
				/>
			</Helmet>
			<Hero />
			<Pathways />
			<WholesaleProcess />
			<FabricShowcase />
			<CategoryTiles />
			<FeaturedCollections />
			<MadeToMeasureStory />
			<QuoteCta />
		</>
	);
}
