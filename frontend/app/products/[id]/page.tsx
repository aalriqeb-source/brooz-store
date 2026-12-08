import { ProductDetail } from "@/components/ProductDetail";

type RouteParams = Promise<{ id: string }>;

export default async function ProductPage({ params }: { params: RouteParams }) {
  const { id } = await params;
  return <ProductDetail id={id} />;
}
