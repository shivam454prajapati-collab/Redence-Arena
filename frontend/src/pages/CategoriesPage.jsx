import { useQuery } from '@tanstack/react-query';
import { getCategories } from '../api/categoriesApi.js';
import CategoryCard from '../components/game/CategoryCard.jsx';
import Spinner from '../components/ui/Spinner.jsx';

export default function CategoriesPage() {
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategories().then((r) => r.data.data.categories),
  });

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Spinner size="xl" /></div>;

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white font-orbitron mb-2">
          Browse <span className="text-gradient">Categories</span>
        </h1>
        <p className="text-gray-500 font-inter">{categories.length} categories available</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories.map((cat, i) => (
          <CategoryCard key={cat._id} category={cat} index={i} />
        ))}
      </div>
    </div>
  );
}
