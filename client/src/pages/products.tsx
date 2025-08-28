import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, Plus } from "lucide-react";
import ProductCard from "@/components/product-card";

export default function Products() {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [displayCount, setDisplayCount] = useState(8);

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: async () => {
      const response = await fetch('/api/categories');
      if (!response.ok) {
        throw new Error('Failed to fetch categories');
      }
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    },
  });

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["/api/products", { search, categoryId, ...parsePriceRange(priceRange) }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (categoryId && categoryId !== "all") params.append("categoryId", categoryId);
      
      const { minPrice, maxPrice } = parsePriceRange(priceRange);
      if (minPrice) params.append("minPrice", minPrice.toString());
      if (maxPrice) params.append("maxPrice", maxPrice.toString());
      
      const response = await fetch(`/api/products?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch products');
      }
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    },
  });

  function parsePriceRange(range: string) {
    switch (range) {
      case "10000-25000":
        return { minPrice: 10000, maxPrice: 25000 };
      case "25000-50000":
        return { minPrice: 25000, maxPrice: 50000 };
      case "50000+":
        return { minPrice: 50000, maxPrice: undefined };
      case "all":
      default:
        return { minPrice: undefined, maxPrice: undefined };
    }
  }

  return (
    <div className="py-20 bg-gradient-to-br from-warmWhite via-beige to-amber-50 min-h-screen relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-br from-amber-200 to-orange-200 rounded-full opacity-10 animate-pulse"></div>
      <div className="absolute top-40 right-20 w-24 h-24 bg-gradient-to-br from-orange-200 to-red-200 rounded-full opacity-10 animate-pulse" style={{ animationDelay: '1s' }}></div>
      <div className="absolute bottom-40 left-20 w-28 h-28 bg-gradient-to-br from-yellow-200 to-amber-200 rounded-full opacity-10 animate-pulse" style={{ animationDelay: '2s' }}></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-12 animate-fadeInUp">
          <div className="inline-flex items-center bg-gradient-to-r from-amber-100 to-orange-100 rounded-full px-6 py-2 mb-6 shadow-lg animate-slideInDown">
            <div className="w-3 h-3 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full mr-3 animate-pulse"></div>
            <span className="text-amber-800 font-semibold text-sm">Premium Collection</span>
          </div>
          <h1 className="text-5xl font-display font-bold bg-gradient-to-r from-darkBrown via-primary to-accent bg-clip-text text-transparent mb-6 animate-slideInUp">Our Products</h1>
          <p className="text-xl text-gray-700 max-w-2xl mx-auto leading-relaxed animate-slideInUp" style={{ animationDelay: '0.2s' }}>Explore our complete collection of premium IndoSaga furniture crafted with traditional expertise</p>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-gradient-to-r from-white via-warmWhite to-white rounded-3xl shadow-2xl p-8 mb-16 relative overflow-hidden group hover:shadow-3xl transition-all duration-500 animate-slideInUp border border-amber-100" style={{ animationDelay: '0.4s' }}>
          <div className="absolute inset-0 bg-gradient-to-r from-amber-50/30 to-orange-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-amber-200 to-orange-200 rounded-full opacity-10 group-hover:opacity-20 transition-opacity duration-500"></div>
          <div className="relative z-10">
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="flex-1 relative group/search">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-amber-600 h-5 w-5 group-focus-within/search:text-primary transition-colors duration-300" />
                <Input
                  type="text"
                  placeholder="Search furniture..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-12 py-4 border-2 border-amber-200 focus:border-amber-400 focus:ring-amber-200 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 text-darkBrown placeholder-amber-600 font-medium shadow-sm hover:shadow-md transition-all duration-300"
                  data-testid="input-search-products"
                />
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger className="w-full sm:w-52 py-4 border-2 border-amber-200 focus:ring-amber-200 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 text-darkBrown font-medium shadow-sm hover:shadow-md transition-all duration-300 hover:border-amber-400" data-testid="select-category">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-amber-200 shadow-xl">
                    <SelectItem value="all" className="font-medium">All Categories</SelectItem>
                    {(categories as any[]).map((category: any) => (
                      <SelectItem key={category.id} value={category.id} className="font-medium">
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <Select value={priceRange} onValueChange={setPriceRange}>
                  <SelectTrigger className="w-full sm:w-52 py-4 border-2 border-amber-200 focus:ring-amber-200 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 text-darkBrown font-medium shadow-sm hover:shadow-md transition-all duration-300 hover:border-amber-400" data-testid="select-price-range">
                    <SelectValue placeholder="Price Range" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-amber-200 shadow-xl">
                    <SelectItem value="all" className="font-medium">All Prices</SelectItem>
                    <SelectItem value="10000-25000" className="font-medium">₹10,000 - ₹25,000</SelectItem>
                    <SelectItem value="25000-50000" className="font-medium">₹25,000 - ₹50,000</SelectItem>
                    <SelectItem value="50000+" className="font-medium">₹50,000+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        {/* Products Section */}
        <div className="relative">
          <div className="text-center mb-10 animate-fadeInUp" style={{ animationDelay: '0.6s' }}>
            <div className="inline-flex items-center bg-gradient-to-r from-amber-200 to-orange-200 rounded-full px-6 py-2 mb-4 shadow-lg">
              <span className="text-amber-900 font-bold text-sm">
                {products.length > 0 ? `${products.length} Products Found` : 'Premium Furniture Collection'}
              </span>
            </div>
          </div>

          {/* Products Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="bg-gradient-to-br from-white to-amber-50 rounded-3xl p-8 animate-pulse shadow-lg border border-amber-100" style={{ animationDelay: `${i * 100}ms` }}>
                  <div className="w-full h-52 bg-gradient-to-br from-amber-200 to-orange-200 rounded-2xl mb-6 opacity-30" />
                  <div className="h-6 bg-gradient-to-r from-amber-200 to-orange-200 rounded-lg mb-3 opacity-30" />
                  <div className="h-4 bg-gradient-to-r from-amber-100 to-orange-100 rounded-lg mb-6 opacity-30" />
                  <div className="flex space-x-2">
                    <div className="h-12 bg-gradient-to-r from-amber-200 to-orange-200 rounded-xl flex-1 opacity-30" />
                    <div className="h-12 bg-gradient-to-r from-orange-200 to-red-200 rounded-xl flex-1 opacity-30" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 animate-fadeInUp">
              <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-3xl p-12 max-w-md mx-auto shadow-xl border border-amber-200">
                <div className="w-24 h-24 bg-gradient-to-br from-amber-300 to-orange-300 rounded-full mx-auto mb-6 flex items-center justify-center animate-bounce">
                  <svg className="w-12 h-12 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m0 0V9a2 2 0 012-2h2m0 0V6a2 2 0 012-2h2m0 0v1" />
                  </svg>
                </div>
                <h3 className="text-2xl font-display font-bold text-amber-900 mb-4">No products found</h3>
                <p className="text-amber-700 leading-relaxed">Try adjusting your search or filter criteria to find the perfect furniture piece.</p>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8" data-testid="products-grid">
                {products.slice(0, displayCount).map((product: any, index: number) => (
                  <div 
                    key={product.id} 
                    className="animate-slideInUp" 
                    style={{ 
                      animationDelay: `${0.8 + (index * 0.1)}s`,
                      animationFillMode: 'both'
                    }}
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
              
              {/* Load More Button */}
              {products.length > displayCount && (
                <div className="text-center mt-16 animate-fadeInUp" style={{ animationDelay: '1s' }}>
                  <Button
                    onClick={() => setDisplayCount(prev => prev + 8)}
                    className="bg-gradient-to-r from-amber-100 to-orange-100 text-amber-800 hover:from-amber-200 hover:to-orange-200 hover:text-amber-900 border-2 border-amber-200 hover:border-amber-300 px-8 py-4 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-500 transform hover:scale-105 group"
                    data-testid="button-load-more"
                  >
                    <Plus className="mr-2 h-5 w-5 group-hover:animate-pulse" />
                    Load More Products ({products.length - displayCount} remaining)
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
