const SIZES = ['S', 'M', 'L', 'XL'];

export default function FilterBar({
  search,
  onSearchChange,
  selectedSize,
  onSizeChange,
  maxPrice,
  onMaxPriceChange,
  onReset,
}) {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border mb-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
      {/* البحث بالاسم */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Search by Name
        </label>
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search products..."
          className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black"
        />
      </div>

      {/* فلتر المقاس */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Size
        </label>
        <select
          value={selectedSize}
          onChange={(e) => onSizeChange(e.target.value)}
          className="w-full border rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-black"
        >
          <option value="">All Sizes</option>
          {SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </div>

      {/* فلتر السعر الأقصى */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Max Price ($)
        </label>
        <input
          type="number"
          min="0"
          value={maxPrice}
          onChange={(e) => onMaxPriceChange(e.target.value)}
          placeholder="e.g. 100"
          className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black"
        />
      </div>

      {/* زر إعادة الضبط */}
      <div>
        <button
          type="button"
          onClick={onReset}
          className="w-full py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition"
        >
          Reset Filters
        </button>
      </div>
    </div>
  );
}