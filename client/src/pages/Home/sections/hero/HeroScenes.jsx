import { useId } from "react";
import { ASSET_CAPTIONS, HERO_ASSET_FORMATS, heroAsset } from "@/content/heroAssets";
import { SCENE_CLOTHS } from "@/content/heroSlides";
import ClothPattern from "@/features/Studio/ClothPattern";
import SuitIllustration from "@/features/Studio/SuitIllustration";
import { shade, weaveFromLabel } from "@/features/Studio/colour";
import { DEFAULT_CONFIG } from "@/utils/studioConfig";
import ArchitectureBackdrop from "./ArchitectureBackdrop";

/** @param {{ depth: number, className?: string, children: import("react").ReactNode }} props */
function Depth({ depth, className = "absolute inset-0", children }) {
	return (
		<div className={`hero-depth ${className}`} style={/** @type {import("react").CSSProperties} */ ({ "--depth": depth })}>
			{children}
		</div>
	);
}

/** @param {{ slot: string, className?: string }} props */
function SlotImage({ slot, className }) {
	const asset = heroAsset(slot);
	if (!asset) return null;
	return (
		<picture>
			{HERO_ASSET_FORMATS.map((format) => (
				<source key={format} type={`image/${format}`} srcSet={asset.srcSet(format)} sizes="100vw" />
			))}
			<img
				src={asset.src}
				alt=""
				width={asset.width}
				height={asset.height}
				loading="lazy"
				decoding="async"
				className={className}
			/>
		</picture>
	);
}

/** @param {{ tone: "night" | "charcoal" | "gallery" | "ivory" }} props */
function Backdrop({ tone }) {
	return heroAsset("architecture") ? (
		<SlotImage slot="architecture" className="absolute inset-0 h-full w-full object-cover" />
	) : (
		<ArchitectureBackdrop tone={tone} className="absolute inset-0 h-full w-full" />
	);
}

/** A soft contact shadow under a standing garment. */
function FloorShadow({ className }) {
	return (
		<div
			aria-hidden="true"
			className={`absolute h-[5%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,0.55),transparent)] ${className}`}
		/>
	);
}

/** Three rolled bolts of cloth, drawn with the library's weave patterns. */
function FabricBolts({ className }) {
	const uid = useId().replace(/:/g, "");
	const bolts = [
		{ cloth: SCENE_CLOTHS.herringbone, x: 20, y: 96 },
		{ cloth: SCENE_CLOTHS.windowpane, x: 176, y: 96 },
		{ cloth: SCENE_CLOTHS.glen, x: 98, y: 22 },
	];
	return (
		<svg viewBox="0 0 360 180" className={className} aria-hidden="true" focusable="false" data-testid="hero-bolts">
			<defs>
				{bolts.map(({ cloth }, i) => (
					<ClothPattern
						key={cloth.name}
						id={`${uid}-b${i}`}
						weave={weaveFromLabel(cloth.weave)}
						base={cloth.colorHex}
					/>
				))}
				<linearGradient id={`${uid}-roll`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#fff" stopOpacity="0.16" />
					<stop offset="0.35" stopColor="#fff" stopOpacity="0" />
					<stop offset="0.75" stopColor="#000" stopOpacity="0.2" />
					<stop offset="1" stopColor="#000" stopOpacity="0.5" />
				</linearGradient>
			</defs>
			<ellipse cx="180" cy="172" rx="176" ry="7" fill="#000" opacity="0.45" />
			{bolts.map(({ cloth, x, y }, i) => {
				const edge = shade(cloth.colorHex, -0.4);
				return (
					<g key={cloth.name}>
						<rect x={x} y={y} width="150" height="74" rx="6" fill={`url(#${uid}-b${i})`} />
						<rect x={x} y={y} width="150" height="74" rx="6" fill={`url(#${uid}-roll)`} />
						<ellipse cx={x + 150} cy={y + 37} rx="13" ry="37" fill={shade(cloth.colorHex, -0.15)} stroke={edge} />
						{[30, 22, 14, 7].map((ry) => (
							<ellipse
								key={ry}
								cx={x + 150}
								cy={y + 37}
								rx={ry * 0.34}
								ry={ry}
								fill="none"
								stroke={shade(cloth.colorHex, 0.22)}
								strokeWidth="0.8"
								opacity="0.7"
							/>
						))}
						<ellipse cx={x + 150} cy={y + 37} rx="2" ry="5" fill={edge} />
					</g>
				);
			})}
		</svg>
	);
}

const LABEL_CONFIG = { ...DEFAULT_CONFIG, view: "inside", lining: "paisley-navy" };
const LABEL_BRAND = {
	enabled: true,
	brand: "Your brand",
	labelStyle: "woven-ivory",
	placement: "neck",
	packaging: "garment-bag",
};

/**
 * The craftsmanship-detail inset: the supplied close-up, or a drawn woven label inside the jacket.
 * @param {{ className?: string }} props
 */
export function CraftDetail({ className = "" }) {
	const supplied = heroAsset("craftDetail");
	return (
		<figure
			className={`overflow-hidden border border-[#CDB98F]/40 bg-[#0B1020] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)] ${className}`}
			data-testid="hero-craft-detail"
		>
			<div className="relative aspect-[4/5] overflow-hidden">
				{supplied ? (
					<SlotImage slot="craftDetail" className="absolute inset-0 h-full w-full object-cover" />
				) : (
					<div className="absolute left-[-100%] top-[-17%] w-[300%]">
						<SuitIllustration config={LABEL_CONFIG} fabric={SCENE_CLOTHS.charcoal} privateLabel={LABEL_BRAND} />
					</div>
				)}
			</div>
			<figcaption className="border-t border-[#CDB98F]/25 px-3 py-2 text-[10px] uppercase tracking-[0.18em] text-[#F3EEE4]/70">
				{supplied ? `Concept · ${supplied.credit ?? ASSET_CAPTIONS[supplied.kind]}` : "Your label · concept"}
			</figcaption>
		</figure>
	);
}

const SHARKSKIN_SUIT = { ...DEFAULT_CONFIG, fabric: "mid-grey-sharkskin", lapel: "peak" };
const NAVY_SUIT = { ...DEFAULT_CONFIG, fabric: "navy-twill", fit: "slim" };

/** Slide 1: garments, cloth and the private label, in a navy colonnade. */
export function WholesaleScene() {
	return (
		<div className="absolute inset-0" aria-hidden="true">
			<Depth depth={6}>
				<Backdrop tone="night" />
			</Depth>
			<Depth depth={14}>
				<div className="absolute bottom-[7%] left-[4%] h-[72%] opacity-60 sm:left-[16%] lg:left-auto lg:right-[34%] lg:h-[70%]">
					<SuitIllustration config={NAVY_SUIT} fabric={SCENE_CLOTHS.navy} className="h-full w-auto" />
				</div>
			</Depth>
			<Depth depth={22}>
				<FloorShadow className="bottom-[3%] right-[6%] w-[52%] sm:right-[18%] sm:w-[30%] lg:right-[16%] lg:w-[24%]" />
				<div className="absolute bottom-[4%] right-[3%] h-[86%] sm:right-[16%] lg:right-[17%] lg:h-[84%]">
					<SuitIllustration config={SHARKSKIN_SUIT} fabric={SCENE_CLOTHS.sharkskin} className="h-full w-auto" />
				</div>
			</Depth>
			<Depth depth={34}>
				<FabricBolts className="absolute bottom-[2%] left-[3%] w-[44%] sm:left-[8%] sm:w-[30%] lg:left-auto lg:right-[33%] lg:w-[17%]" />
				<CraftDetail className="absolute right-[5%] top-[7%] hidden w-[17%] sm:block lg:right-[4%] lg:top-[13%] lg:w-[10%]" />
			</Depth>
		</div>
	);
}

const EDITORIAL_SUIT = {
	...DEFAULT_CONFIG,
	fabric: "slate-windowpane",
	lapel: "peak",
	breasted: "double",
	buttons: 6,
	fit: "slim",
};

/** Slide 2: a single editorial figure under directional light. */
export function RetailScene() {
	return (
		<div className="absolute inset-0" aria-hidden="true">
			<Depth depth={6}>
				<Backdrop tone="charcoal" />
				<div className="absolute bottom-0 right-[2%] h-[46%] w-[60%] bg-[radial-gradient(closest-side,rgba(247,238,219,0.13),transparent)] lg:right-[6%] lg:w-[36%]" />
			</Depth>
			<Depth depth={20}>
				<FloorShadow className="bottom-[3%] right-[22%] w-[52%] lg:right-[15%] lg:w-[24%]" />
				<div className="absolute bottom-[4%] right-[14%] h-[88%] lg:right-[14%] lg:h-[86%]">
					<SuitIllustration config={EDITORIAL_SUIT} fabric={SCENE_CLOTHS.windowpane} className="h-full w-auto" />
				</div>
			</Depth>
			<Depth depth={40}>
				<div className="absolute inset-y-0 right-[-3%] w-[9%] bg-gradient-to-r from-[#0B0C0E] via-[#1C1E23] to-[#0B0C0E] opacity-90 lg:right-[1%] lg:w-[5%]" />
			</Depth>
		</div>
	);
}

/**
 * Slide 3's stage: the suit in the chosen cloth on a plinth, in a dimly lit gallery. On phones the cloth picker sits
 * in the stage, under the suit, so a swatch and the change it makes are on screen together.
 * @param {{ fabric: { slug?: string, name: string, colorHex: string, weave: string } | undefined, children?: import("react").ReactNode }} props
 */
export function ShowroomStage({ fabric, children }) {
	const cloth = fabric ?? SCENE_CLOTHS.navy;
	const slug = fabric?.slug ?? "navy-twill";
	return (
		<div className="absolute inset-0" data-testid="hero-stage" data-fabric={slug}>
			<Depth depth={6}>
				<Backdrop tone="gallery" />
			</Depth>
			<Depth depth={18}>
				<div
					aria-hidden="true"
					className="absolute bottom-[37%] left-1/2 h-[4%] w-[50%] -translate-x-1/2 rounded-[50%] bg-[#5C5446] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.7)] sm:w-[34%] lg:bottom-[3%] lg:left-auto lg:right-[7%] lg:h-[7%] lg:w-[30%] lg:translate-x-0"
				/>
				<div className="absolute bottom-[38.5%] left-1/2 h-[56%] -translate-x-1/2 lg:bottom-[7%] lg:left-auto lg:right-[12%] lg:h-[84%] lg:translate-x-0">
					<div key={slug} className="h-full motion-safe:animate-[hero-cloth-in_600ms_ease-out]">
						<SuitIllustration config={{ ...DEFAULT_CONFIG, fabric: slug }} fabric={cloth} className="h-full w-auto" />
					</div>
				</div>
			</Depth>
			{children && (
				<div className="absolute inset-x-0 bottom-0 border-t border-[#CDB98F]/20 bg-[#121214]/90 px-4 pb-9 pt-4 sm:px-6 lg:hidden">
					{children}
				</div>
			)}
		</div>
	);
}
