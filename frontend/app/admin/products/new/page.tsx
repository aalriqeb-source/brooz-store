import { AdminRoute } from "@/components/ProtectedRoute";
import { ProductForm } from "@/components/ProductForm";

export default function NewProductPage() {
  return (
    <AdminRoute>
      <ProductForm />
    </AdminRoute>
  );
}
