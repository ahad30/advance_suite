import CraftStories from "./CraftStories";
import CraftStory from "./CraftStory";
import FabricLibrary from "./FabricLibrary";
import FinalInvitation from "./FinalInvitation";
import FitGuide from "./FitGuide";
import Occasions from "./Occasions";
import PrivateLabelStudio from "./PrivateLabelStudio";
import ShopTheLook from "./ShopTheLook";
import SuitAtelier from "./SuitAtelier";
import WholesaleJourney from "./WholesaleJourney";

/**
 * Everything after the two ways in, as one chunk loaded once the visitor nears it. Each section asks for its own
 * data only when it comes close to the screen.
 * @param {{ cloth?: string, onCloth: (slug: string) => void }} props
 */
export default function BelowTheFold({ cloth, onCloth }) {
	return (
		<>
			<ShopTheLook />
			<SuitAtelier cloth={cloth} onCloth={onCloth} />
			<FabricLibrary />
			<CraftStory />
			<PrivateLabelStudio />
			<Occasions />
			<CraftStories />
			<WholesaleJourney />
			<FitGuide />
			<FinalInvitation />
		</>
	);
}
