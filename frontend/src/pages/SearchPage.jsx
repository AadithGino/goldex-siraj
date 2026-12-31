import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { SlidersHorizontal } from "lucide-react";
import { ProductGrid } from "@/components/product/ProductGrid";
import { InfiniteScrollSentinel } from "@/components/product/InfiniteScrollSentinel";
import { QuickViewDialog } from "@/components/product/QuickViewDialog";
import {
  DesktopFilterAside,
  FilterBar,
} from "@/components/product/FilterBar";
import { SortSelect } from "@/components/product/SortSelect";
import { useCategories } from "@/hooks/useCategories";
import { useBrands } from "@/hooks/useBrands";
import { useInfiniteProducts } from "@/hooks/useProducts";
import { normalizePurityParam } from "@/lib/purityFilter";
import { toServerProductQuery } from "@/lib/serverProductFilters";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

function buildFiltersFromParams(searchParams) {
  const occasion = searchParams.get("occasion");
  const purity = normalizePurityParam(searchParams.get("purity"));
  return {
    genders: [],
    purities: purity ? [purity] : [],
    occasions: occasion ? [occasion] : [],
    categoryId: null,
    brandId: null,
    sizes: [],
    stoneTypes: [],
    minPrice: null,
    maxPrice: null,
    minWeight: null,
    maxWeight: null,
  };
}

export function SearchPage() {
  const { t } = useTranslation(["product", "common"]);
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const occasionParam = searchParams.get("occasion") || "";
  const purityParam = searchParams.get("purity") || "";
  const { data: categories } = useCategories();
  const { data: brands } = useBrands();
  const [filters, setFilters] = useState(() =>
    buildFiltersFromParams(searchParams),
  );
  const [sort, setSort] = useState("featured");
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setFilters((prev) => {
      const next = buildFiltersFromParams(searchParams);
      return {
        ...prev,
        purities: next.purities,
        occasions: next.occasions,
      };
    });
  }, [searchParams, occasionParam, purityParam]);

  const serverQuery = useMemo(
    () =>
      toServerProductQuery({
        filters,
        sort,
        extras: { search: query || undefined },
      }),
    [filters, sort, query],
  );

  const {
    products,
    total,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error,
  } = useInfiniteProducts(serverQuery);

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <div className="mx-auto max-w-[1680px] px-4 py-8 sm:px-6">
      <div className="mb-6">
        <p className="text-xs font-black uppercase tracking-[.12em] text-gold">
          {t("product:searchEyebrow")}
        </p>
        <h1 className="font-display text-[clamp(24px,2.8vw,40px)] text-navy">
          {query
            ? t("product:searchResultsFor", { query })
            : t("product:allJewellery")}
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr] lg:items-start">
        <DesktopFilterAside>
          <FilterBar
            variant="sticky"
            filters={filters}
            onFiltersChange={setFilters}
            categories={categories?.filter((c) => !c.parent_id) || []}
            brands={brands || []}
            products={products || []}
            resultCount={products.length}
            showCategoryFilter
          />
        </DesktopFilterAside>
        <div>
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-line pb-3">
            <p className="text-sm text-muted">
              {isLoading
                ? t("common:loading")
                : t("common:itemCount", { count: products.length })}
              {!isLoading && total > products.length ? (
                <span className="text-muted/80"> · {total} total</span>
              ) : null}
            </p>
            <div className="flex items-center gap-2">
              <Sheet
                open={mobileFiltersOpen}
                onOpenChange={setMobileFiltersOpen}
              >
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="lg:hidden">
                    <SlidersHorizontal className="mr-2 h-4 w-4" />
                    {t("product:filters")}
                  </Button>
                </SheetTrigger>
                <SheetContent side="bottom" className="max-h-[85vh] p-0">
                  <SheetHeader className="border-b border-line px-4 pb-3 pt-5 text-left">
                    <SheetTitle>{t("product:filters")}</SheetTitle>
                    <SheetDescription>
                      {t("product:filtersDescSearch")}
                    </SheetDescription>
                  </SheetHeader>
                  <div className="max-h-[calc(85vh-84px)] overflow-y-auto px-4 pb-6">
                    <FilterBar
                      filters={filters}
                      onFiltersChange={setFilters}
                      categories={categories?.filter((c) => !c.parent_id) || []}
                      brands={brands || []}
                      products={products || []}
                      resultCount={products.length}
                      showCategoryFilter
                    />
                  </div>
                </SheetContent>
              </Sheet>
              <SortSelect value={sort} onChange={setSort} />
            </div>
          </div>
          <ProductGrid
            products={products}
            isLoading={isLoading && !products.length}
            error={error}
            onQuickView={setQuickViewProduct}
            emptyMessage={
              query
                ? t("product:noResultsFor", { query })
                : t("product:noProductsFound")
            }
          />
          <InfiniteScrollSentinel
            hasMore={Boolean(hasNextPage)}
            isLoading={isFetchingNextPage}
            onLoadMore={loadMore}
          />
        </div>
      </div>

      <QuickViewDialog
        product={quickViewProduct}
        open={!!quickViewProduct}
        onOpenChange={(open) => !open && setQuickViewProduct(null)}
      />
    </div>
  );
}
