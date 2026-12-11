import { cn } from "@/utils/helpers";

/**
 * A grey placeholder shaped like the content that is loading. Size it with className (e.g. "h-4 w-32", "aspect-product").
 * Hidden from screen readers: the region that is loading should carry aria-busy instead.
 * @param {{ className?: string }} props
 */
export default function Skeleton({ className }) {
	return <span aria-hidden="true" className={cn("block animate-pulse bg-surface-2", className)} />;
}
