import { SCENE_CLOTHS } from "@/content/heroSlides";
import SuitIllustration from "@/features/Studio/SuitIllustration";
import { DEFAULT_CONFIG } from "@/utils/studioConfig";

/**
 * A decorative suit drawn in one of the scene cloths, for sections whose photograph has not been supplied yet.
 * @param {{ cloth: keyof typeof SCENE_CLOTHS, style?: Partial<import("@/utils/studioConfig").StudioConfig>, className?: string }} props
 */
export default function DrawnSuit({ cloth, style, className }) {
	return (
		<div aria-hidden="true" className={className}>
			<SuitIllustration
				config={{ ...DEFAULT_CONFIG, fabric: cloth, ...style }}
				fabric={SCENE_CLOTHS[cloth]}
				className="size-full"
			/>
		</div>
	);
}
