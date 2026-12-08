const CATEGORIES = [
  { id: 'all', label: 'All Products', slug: '' },
  { id: 'mens', label: "Men's", slug: 'mens' },
  { id: 'womens', label: "Women's", slug: 'womens' },
  { id: 'accessories', label: 'Accessories', slug: 'accessories' },
  { id: 'home-goods', label: 'Home Goods', slug: 'home-goods' },
];

export default function CategoryTabs({ selectedCategory, onSelectCategory }) {
  return (
    <div className="flex flex-wrap gap-2 border-b pb-4 mb-6">
      {CATEGORIES.map((cat) => {
        const isActive = selectedCategory === cat.slug;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.slug)}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              isActive
                ? 'bg-black text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {cat.label}
          </button>
        );
      })}
    </div>
  );
}