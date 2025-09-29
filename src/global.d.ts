declare module "*.css";

interface Product {
  id: string;
  name: string;
  brand: string;
  imageUrl: string;
  category: string;
  price: number;
  discountPrice: number;
  discountPercent: number;
  ratingValue: number;
  ratingCount: number;
  isHot?: boolean;
  colors: string[];
}

interface ProductDatas {
  id: string;
  name: string;
  price: number;
  discountPrice: number;
  discountPercent: number;
  ratingValue: number;
  ratingCount: number;
  isHot?: boolean;
  colors: string[];
  category: string;
  brand: string;
  imageUrl: string;
}

interface ProductsHeaderProps {
  totalItems: number;
  sortBy: string;
  onSortChange: (sortBy: string) => void;
  itemsPerPage: number;
  onItemsPerPageChange: (itemsPerPage: number) => void;
  viewMode: string;
  onViewModeChange: (viewMode: string) => void;
}

interface ProductGridProps {
  products: Product[];
  selectedProductId: string | null;
  onProductSelect: (id: string | null) => void;
}