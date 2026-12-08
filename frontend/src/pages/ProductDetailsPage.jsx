import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchProductById } from '../services/api';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProduct() {
      try {
        setLoading(true);
        const data = await fetchProductById(id);
        setProduct(data.product || data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [id]);

  if (loading) return <div className="text-center py-20">Loading details...</div>;
  if (error || !product)
    return <div className="text-center py-20 text-red-600">{error || 'Not found'}</div>;

  const isSizeOutOfStock = (size) => {
    if (typeof product.stock === 'object' && product.stock !== null) {
      return (product.stock[size] ?? 0) === 0;
    }
    return Number(product.stock) === 0;
  };

  const sizesList = Array.isArray(product.sizes) ? product.sizes : ['S', 'M', 'L', 'XL'];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <Link to="/products" className="text-sm text-gray-600 hover:underline mb-6 inline-block">
        &larr; Back to Products
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white p-6 rounded-2xl border shadow-sm">
        <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden">
          <img
            src={product.imageUrl || 'https://via.placeholder.com/500'}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <span className="text-xs uppercase tracking-wider text-gray-400">
              {product.category}
            </span>
            <h1 className="text-3xl font-bold text-gray-900 mt-1">{product.name}</h1>
            <p className="text-2xl font-bold text-gray-900 mt-4">
              ${Number(product.price).toFixed(2)}
            </p>

            <p className="text-gray-600 mt-4 leading-relaxed">{product.description}</p>

            <div className="mt-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Select Size:</h3>
              <div className="flex flex-wrap gap-3">
                {sizesList.map((size) => {
                  const outOfStock = isSizeOutOfStock(size);
                  const isSelected = selectedSize === size;

                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={outOfStock}
                      onClick={() => !outOfStock && setSelectedSize(size)}
                      className={`px-4 py-2 rounded-lg border text-sm font-medium transition ${
                        outOfStock
                          ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed line-through'
                          : isSelected
                          ? 'bg-black text-white border-black'
                          : 'bg-white text-gray-800 border-gray-300 hover:border-black'
                      }`}
                    >
                      {size} {outOfStock && '(Out of Stock)'}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!selectedSize}
            className="mt-8 w-full py-3 rounded-xl font-semibold text-white bg-black disabled:bg-gray-300 disabled:cursor-not-allowed transition"
          >
            {selectedSize ? `Selected Size: ${selectedSize}` : 'Choose an available size'}
          </button>
        </div>
      </div>
    </div>
  );
}