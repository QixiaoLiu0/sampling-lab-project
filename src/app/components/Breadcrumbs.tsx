import { ChevronRight, Home, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export default function Breadcrumbs({ items }: BreadcrumbsProps) {
  const navigate = useNavigate();

  // Determine the back navigation path
  const getBackPath = () => {
    if (items.length === 0) {
      // From COC List (Home), no back button needed, but we'll show it going to home
      return '/home';
    } else if (items.length === 1) {
      // From COC Detail page, go back to Home
      return '/home';
    } else if (items.length === 2) {
      // From Sample Detail page, go back to COC Detail
      return items[0].path || '/home';
    } else if (items.length >= 3) {
      // From Test Result Detail page, go back to Sample Detail
      return items[1].path || '/home';
    }
    return '/home';
  };

  return (
    <nav className="flex items-center gap-2 text-sm mb-3">
      {/* Back Button - Hidden on Home page */}
      {items.length > 0 && (
        <button
          onClick={() => navigate(getBackPath())}
          className="flex items-center justify-center w-8 h-8 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
          title="Go back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      )}

      {/* Home Icon */}
      <button
        onClick={() => navigate('/home')}
        className="flex items-center gap-1 text-gray-600 hover:text-blue-600 transition"
        title="Home"
      >
        <Home className="w-4 h-4" />
        <span>Home</span>
      </button>

      {/* Breadcrumb Items */}
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <ChevronRight className="w-4 h-4 text-gray-400" />
          {item.path ? (
            <button
              onClick={() => navigate(item.path)}
              className="text-gray-600 hover:text-blue-600 transition font-medium"
            >
              {item.label}
            </button>
          ) : (
            <span className="text-gray-900 font-semibold">{item.label}</span>
          )}
        </div>
      ))}
    </nav>
  );
}