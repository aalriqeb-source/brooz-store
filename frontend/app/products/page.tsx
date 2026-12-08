import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { ProductsClient } from "@/components/ProductsClient";
import { defaultFilters, type ProductFilters } from "@/components/FilterBar";

type MaybeArray = string | string[] | undefined;
type SearchParams = Promise<Record<string, MaybeArray>>;

function first(value: MaybeArray): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

const sorts = ["newest", "price_asc", "price_desc", "rating"] as const;

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const sort = first(params.sort);
  const page = Math.max(1, Number(first(params.page)) || 1);

  const initial: ProductFilters & { page: number } = {
    ...defaultFilters,
    search: first(params.search),
    category: first(params.category),
    size: first(params.size),
    minPrice: first(params.minPrice),
    maxPrice: first(params.maxPrice),
    sort: sorts.includes(sort as (typeof sorts)[number]) ? (sort as ProductFilters["sort"]) : "newest",
    page,
  };

  return (
    <Suspense fallback={<Loading label="جارٍ تجهيز المتجر..." />}>
      <ProductsClient initial={initial} />
    </Suspense>
  );
}
