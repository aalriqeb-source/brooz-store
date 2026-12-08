import { OrderDetail } from "@/components/OrderDetail";

type RouteParams = Promise<{ id: string }>;
type SearchParams = Promise<{ success?: string }>;

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: RouteParams;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const { success } = await searchParams;
  return <OrderDetail id={id} success={success === "1"} />;
}
