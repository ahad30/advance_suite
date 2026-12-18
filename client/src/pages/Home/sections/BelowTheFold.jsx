import ClothReveal from "./ClothReveal";
import CraftStory from "./CraftStory";
import FactoryCampus from "./FactoryCampus";
import FabricLibrary from "./FabricLibrary";
import FinalInvitation from "./FinalInvitation";
import FitGuide from "./FitGuide";
import BrandWall from "./BrandWall";
import HomeJournal from "./HomeJournal";
import HomeNewsletter from "./HomeNewsletter";
import Lookbook from "./Lookbook";
import MarqueeBand from "./MarqueeBand";
import NewThisSeason from "./NewThisSeason";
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
			<MarqueeBand />
			<ShopTheLook />
			<NewThisSeason />
			<Lookbook />
			<SuitAtelier cloth={cloth} onCloth={onCloth} />
			<FabricLibrary />
			<ClothReveal />
			<CraftStory />
			<FactoryCampus />
			<BrandWall />
			<PrivateLabelStudio />
			<Occasions />
			<HomeJournal />
			<WholesaleJourney />
			<FitGuide />
			<HomeNewsletter />
			<FinalInvitation />
		</>
	);
}
