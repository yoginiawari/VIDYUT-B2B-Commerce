/**
 * ProductsPage — Public product catalog with category filtering, search, and card layout.
 * Clean, professional B2B catalog experience.
 */
import { useState, useMemo } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { useCart } from '@/context/CartContext';
import { Link } from 'react-router-dom';
import { Search, ShoppingCart, Zap, ChevronDown, Plus, Minus, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const ProductsPage = () => {
  const { products, categories } = useAdmin();
  const { items, addToCart, updateQuantity, getItemCount } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      if (selectedCategory && p.category !== selectedCategory) return false;
      if (selectedSubcategory && p.subcategory !== selectedSubcategory) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return p.name.toLowerCase().includes(q) || p.brand?.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      }
      return true;
    });
  }, [products, selectedCategory, selectedSubcategory, searchQuery]);

  const itemCount = getItemCount();
  const activeCat = categories.find(c => c.id === selectedCategory);

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link to="/admin" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Zap className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-heading text-sm font-bold text-foreground hidden sm:inline">VIDYUT</span>
          </Link>

          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search products, brands, SKU..."
              className="pl-9 h-9 text-sm bg-secondary border-0" />
          </div>

          <Link to="/admin" className="p-2 rounded-lg hover:bg-secondary text-muted-foreground">
            <ArrowLeft className="h-4 w-4" />
          </Link>

          {itemCount > 0 && (
            <div className="relative">
              <ShoppingCart className="h-5 w-5 text-foreground" />
              <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">
                {itemCount}
              </span>
            </div>
          )}
        </div>

        {/* Category pills */}
        <div className="max-w-7xl mx-auto px-4 py-2 flex gap-2 overflow-x-auto">
          <button onClick={() => { setSelectedCategory(null); setSelectedSubcategory(null); }}
            className={`shrink-0 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              !selectedCategory ? 'bg-primary text-primary-foreground' : 'bg-secondary text-foreground hover:bg-muted'
            }`}>All</button>
          {categories.map(cat => (
            <button key={cat.id} onClick={() => { setSelectedCategory(cat.id); setSelectedSubcategory(null); }}
              className={`shrink-0 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                selectedCategory === cat.id ? 'bg-primary text-primary-foreground' : 'bg-secondary text-foreground hover:bg-muted'
              }`}>{cat.name}</button>
          ))}
        </div>

        {/* Subcategory pills */}
        {activeCat && (
          <div className="max-w-7xl mx-auto px-4 pb-2 flex gap-1.5 overflow-x-auto">
            <button onClick={() => setSelectedSubcategory(null)}
              className={`shrink-0 px-2.5 py-1 rounded text-[11px] font-medium ${
                !selectedSubcategory ? 'bg-foreground/10 text-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}>All {activeCat.name}</button>
            {activeCat.subcategories.map(sub => (
              <button key={sub.id} onClick={() => setSelectedSubcategory(sub.id)}
                className={`shrink-0 px-2.5 py-1 rounded text-[11px] font-medium ${
                  selectedSubcategory === sub.id ? 'bg-foreground/10 text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}>{sub.name}</button>
            ))}
          </div>
        )}
      </header>

      {/* Product grid */}
      <main className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium text-foreground">
            {selectedSubcategory
              ? activeCat?.subcategories.find(s => s.id === selectedSubcategory)?.name
              : selectedCategory ? activeCat?.name : 'All Products'}
          </h2>
          <span className="text-xs text-muted-foreground">{filteredProducts.length} items</span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <Search className="h-10 w-10 mx-auto mb-3 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filteredProducts.map(product => {
              const cartItem = items.find(i => i.product.id === product.id && !i.selectedSize);
              const isImageUrl = product.image.startsWith('http') || product.image.startsWith('data:') || product.image.startsWith('/');

              return (
                <div key={product.id} className="bg-card rounded-lg border border-border overflow-hidden hover:shadow-md transition-shadow">
                  {/* Image */}
                  <div className="relative bg-secondary aspect-[4/3] overflow-hidden">
                    {isImageUrl ? (
                      <img src={product.image} alt={product.name} loading="lazy"
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/placeholder.svg';
                          (e.target as HTMLImageElement).className = 'h-full w-full object-contain p-6 opacity-30';
                        }} />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center">
                        <Package className="h-8 w-8 text-muted-foreground/30" />
                      </div>
                    )}
                    {product.stock < 10 && product.stock > 0 && (
                      <span className="absolute top-1.5 right-1.5 bg-warning text-foreground text-[10px] font-medium px-1.5 py-0.5 rounded text-[hsl(38,92%,50%)]">
                        Low Stock
                      </span>
                    )}
                    {product.stock === 0 && (
                      <span className="absolute top-1.5 right-1.5 bg-destructive text-destructive-foreground text-[10px] font-medium px-1.5 py-0.5 rounded">
                        Out of Stock
                      </span>
                    )}
                  </div>

                  <div className="p-2.5">
                    {product.brand && (
                      <p className="text-[10px] text-muted-foreground font-medium mb-0.5 uppercase tracking-wider">{product.brand}</p>
                    )}
                    <h3 className="font-medium text-xs text-foreground leading-tight mb-0.5 line-clamp-2 min-h-[2rem]">
                      {product.name}
                    </h3>
                    <p className="text-[10px] text-muted-foreground mb-2">{product.unit}</p>

                    <div className="flex items-end justify-between">
                      <span className="text-sm font-bold text-foreground">
                        {'\u20B9'}{product.price.toLocaleString('en-IN')}
                      </span>

                      {product.stock === 0 ? (
                        <span className="text-[10px] text-destructive font-medium">Unavailable</span>
                      ) : cartItem ? (
                        <div className="flex items-center gap-0.5 bg-primary rounded-md overflow-hidden">
                          <button onClick={() => updateQuantity(product.id, cartItem.quantity - 1)}
                            className="p-1 text-primary-foreground hover:bg-primary/80">
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs font-bold text-primary-foreground min-w-[1.25rem] text-center">
                            {cartItem.quantity}
                          </span>
                          <button onClick={() => updateQuantity(product.id, cartItem.quantity + 1)}
                            className="p-1 text-primary-foreground hover:bg-primary/80">
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <Button size="sm" variant="outline"
                          onClick={() => addToCart(product)}
                          className="h-7 px-2.5 text-[10px] font-bold border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                          ADD
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

/* Fallback icon for missing images */
const Package = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m7.5 4.27 9 5.15" /><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
    <path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" />
  </svg>
);

export default ProductsPage;
