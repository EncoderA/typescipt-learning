"use client";
import React, { createContext, useContext, useState, useCallback, useEffect, useRef, ReactNode } from "react";

interface Filters {
  categories: string[];
  brands: string[];
  priceRange: { min: number; max: number };
}

interface BrandData {
  name: string;
  count: number;
  isHot: boolean;
}

interface CategoryData {
  name: string;
  count: number;
}

interface SidebarContextType {
  isSidebarOpen: boolean;
  filters: Filters;
  products: Product[];
  filteredProducts: Product[];
  sortBy: string;
  currentPage: number;
  itemsPerPage: number;
  viewMode: string;
  selectedProductId: string | null;
  toggleSidebar: () => void;
  closeSidebar: () => void;
  openSidebar: () => void;
  handleCategoryChange: (category: string) => void;
  handleBrandChange: (brand: string) => void;
  clearFilters: () => void;
  loadProducts: (productData: Product[]) => void;
  sortProducts: (sortType: string) => void;
  getPaginatedProducts: () => Product[];
  getTotalPages: () => number;
  getBrandsData: () => BrandData[];
  getCategoriesData: () => CategoryData[];
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  setItemsPerPage: React.Dispatch<React.SetStateAction<number>>;
  setViewMode: React.Dispatch<React.SetStateAction<string>>;
  setSelectedProductId: React.Dispatch<React.SetStateAction<string | null>>;
}

interface SidebarProviderProps {
  children: ReactNode;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export const useSidebar = (): SidebarContextType => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

export const SidebarProvider: React.FC<SidebarProviderProps> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [filters, setFilters] = useState<Filters>({
    categories: [],
    brands: [],
    priceRange: { min: 0, max: 1000 }
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [sortBy, setSortBy] = useState<string>('name');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const [viewMode, setViewMode] = useState<string>('grid');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const isInitialLoad = useRef<boolean>(true);

  const toggleSidebar = (): void => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = (): void => {
    setIsSidebarOpen(false);
  };

  const openSidebar = (): void => {
    setIsSidebarOpen(true);
  };

  const handleCategoryChange = useCallback((category: string): void => {
    setFilters(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }));
  }, []);

  const handleBrandChange = useCallback((brand: string): void => {
    setFilters(prev => ({
      ...prev,
      brands: prev.brands.includes(brand)
        ? prev.brands.filter(b => b !== brand)
        : [...prev.brands, brand]
    }));
  }, []);

  const clearFilters = (): void => {
    setFilters({
      categories: [],
      brands: [],
      priceRange: { min: 0, max: 1000 }
    });
  };

  const loadProducts = (productData: Product[]): void => {
    setProducts(productData);
    setFilteredProducts(productData);
    isInitialLoad.current = false;
  };

  const sortProducts = useCallback((sortType: string): void => {
    setSortBy(sortType);
    setFilteredProducts(prev => {
      const sorted = [...prev].sort((a, b) => {
        switch (sortType) {
          case 'name':
            return a.name.localeCompare(b.name);
          case 'price-low':
            return a.discountPrice - b.discountPrice;
          case 'price-high':
            return b.discountPrice - a.discountPrice;
          case 'rating':
            return b.ratingValue - a.ratingValue;
          case 'newest':
            return new Date(b.id as string).getTime() - new Date(a.id as string).getTime();
          default:
            return 0;
        }
      });
      return sorted;
    });
  }, []);

  const getPaginatedProducts = (): Product[] => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredProducts.slice(startIndex, endIndex);
  };

  const getTotalPages = (): number => {
    return Math.ceil(filteredProducts.length / itemsPerPage);
  };

  const getBrandsData = (): BrandData[] => {
    const brands: Record<string, BrandData> = {};
    products.forEach((product) => {
      if (!brands[product.brand]) {
        brands[product.brand] = { name: product.brand, count: 0, isHot: false };
      }
      brands[product.brand].count++;
      if (product.isHot) {
        brands[product.brand].isHot = true;
      }
    });
    return Object.values(brands);
  };

  const getCategoriesData = (): CategoryData[] => {
    const categoryCounts: Record<string, number> = {};
    products.forEach(product => {
      categoryCounts[product.category] = (categoryCounts[product.category] || 0) + 1;
    });

    return Object.entries(categoryCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  };

  useEffect(() => {
    if (products.length > 0 && !isInitialLoad.current) {
      let filtered = [...products];

      if (filters.categories.length > 0) {
        filtered = filtered.filter(product =>
          filters.categories.includes(product.category)
        );
      }

      if (filters.brands.length > 0) {
        filtered = filtered.filter(product =>
          filters.brands.includes(product.brand)
        );
      }

      setFilteredProducts(filtered);
      setCurrentPage(1); 
    }
  }, [products, filters.categories, filters.brands]);

  return (
    <SidebarContext.Provider
      value={{
        isSidebarOpen,
        filters,
        products,
        filteredProducts,
        sortBy,
        currentPage,
        itemsPerPage,
        viewMode,
        selectedProductId,
        toggleSidebar,
        closeSidebar,
        openSidebar,
        handleCategoryChange,
        handleBrandChange,
        clearFilters,
        loadProducts,
        sortProducts,
        getPaginatedProducts,
        getTotalPages,
        getBrandsData,
        getCategoriesData,
        setCurrentPage,
        setItemsPerPage,
        setViewMode,
        setSelectedProductId
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
};