import { Link } from 'react-router-dom';

export default function ProductCard({ product }) {
  return (
    <Link
      to={`/products/${product.id}`}
      className="group bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
    >
      <div className="aspect-square bg-gray-100 overflow-hidden">
        <img
          src={product.imageUrl || 'https://via.placeholder.com/400'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-xs uppercase tracking-wider text-gray-400">
            {product.category}
          </span>
          <h3 className="font-semibold text-gray-900 mt-1 group-hover:underline">
            {product.name}
          </h3>
        </div>

        <p className="text-lg font-bold text-gray-900 mt-3">
          ${Number(product.price).toFixed(2)}
        </p>
      </div>
    </Link>
  );
}