import { Helmet } from "react-helmet-async";
import CategoryTiles from "./sections/CategoryTiles";
import FabricShowcase from "./sections/FabricShowcase";
import FeaturedCollections from "./sections/FeaturedCollections";
import Hero from "./sections/Hero";
import MadeToMeasureStory from "./sections/MadeToMeasureStory";
import TrustBadges from "./sections/TrustBadges";

/**
 * The home page. "New Arrivals" joins in milestone (d) with the product card; the journal teaser,
 * reviews and newsletter join in (g) with their APIs.
 */
export default function Home() {
	return (
		<>
			<Helmet>
				<title>Advance Suite | Tailoring and made-to-measure</title>
				<meta
					name="description"
					content="Tailored jackets, suits and made-to-measure, cut from cloth chosen for how it wears. Free alterations and easy returns."
				/>
			</Helmet>
			<Hero />
			<CategoryTiles />
			<FeaturedCollections />
			<MadeToMeasureStory />
			<FabricShowcase />
			<TrustBadges />
		</>
	);
}
