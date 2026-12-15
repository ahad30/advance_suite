import { useMemo } from "react";
import { pickShowroomFabrics } from "@/content/heroSlides";
import { useGetFabricsQuery } from "@/features/Catalog/catalogApi";
import { suitabilityOf } from "@/utils/fabricFacets";

//? the same arguments as the Suit Studio, so the cached library is reused when the visitor goes on to it
const LIBRARY_PARAMS = { limit: 48 };

/**
 * The six showroom cloths. Nothing is requested until `wanted`, so the first slide costs no fabric request.
 * @param {boolean} wanted
 */
export default function useShowroomFabrics(wanted) {
	const { data, isLoading, isFetching, isError, refetch, isUninitialized } = useGetFabricsQuery(LIBRARY_PARAMS, {
		skip: !wanted,
	});
	const fabrics = useMemo(() => pickShowroomFabrics((data?.rows ?? []).filter((f) => suitabilityOf(f).studio)), [data]);
	return {
		fabrics,
		loading: isUninitialized || isLoading || (isError && isFetching),
		error: isError && !isFetching,
		retry: refetch,
	};
}
