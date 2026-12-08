import { useEffect, useState } from 'react';
import { fetchProducts } from '../services/api';
import CategoryTabs from '../components/CategoryTabs';
import FilterBar from '../components/FilterBar';
import ProductCard from '../components/ProductCard';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [size, setSize] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError('');

    const timer = setTimeout(async () => {
      try {
        const data = await fetchProducts({ category, search, size, maxPrice });
        if (isMounted) {
          setProducts(Array.isArray(data) ? data : data.products || []);
        }
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    }, 300);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [category, search, size, maxPrice]);

  const handleReset = () => {
    setCategory('');
    setSearch('');
    setSize('');
    setMaxPrice('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Explore Store</h1>

      <CategoryTabs selectedCategory={category} onSelectCategory={setCategory} />

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        selectedSize={size}
        onSizeChange={setSize}
        maxPrice={maxPrice}
        onMaxPriceChange={setMaxPrice}
        onReset={handleReset}
      />

      {loading ? (
        <div className="text-center py-16 text-gray-500">Loading products...</div>
      ) : error ? (
        <div className="text-center py-16 text-red-600">{error}</div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-xl border">
          <p className="text-xl font-semibold text-gray-700">No products found</p>
          <p className="text-sm text-gray-500 mt-1">
            Try adjusting your search or filter criteria.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}