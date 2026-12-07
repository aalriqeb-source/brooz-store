import { AdminRoute } from "@/components/ProtectedRoute";
import { ProductForm } from "@/components/ProductForm";

type RouteParams = Promise<{ id: string }>;

export default async function EditProductPage({ params }: { params: RouteParams }) {
  const { id } = await params;
  return (
    <AdminRoute>
      <ProductForm id={id} />
    </AdminRoute>
  );
}
