import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { AboutLocationSection } from './components/AboutLocationSection';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLogin } from './components/AdminLogin';
import { AssistanceSection } from './components/AssistanceSection';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductDetailPage } from './components/ProductDetailPage';
import { DEFAULT_STORE_SETTINGS, INITIAL_SEED_PRODUCTS } from './data/seedCatalog';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './lib/firebase';
import type {
  AdminUser,
  CartItem,
  OwnershipState,
  Product,
  StoreSettings,
} from './types/store';

const CART_STORAGE_KEY = 'smart_porto_cart_v1';

function checkIsAdminUrl(): boolean {
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const path = window.location.pathname.toLowerCase();
  return (
    hash === '#gestao-loja' ||
    hash.startsWith('#gestao-loja/') ||
    params.get('acesso') === 'gestao-loja' ||
    path === '/gestao-loja'
  );
}

function getProductIdFromHash(): string | null {
  const hash = window.location.hash;
  if (hash.startsWith('#produto=')) {
    return decodeURIComponent(hash.slice('#produto='.length)) || null;
  }
  return null;
}

function StorefrontApp() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => checkIsAdminUrl());
  const [selectedProductId, setSelectedProductId] = useState<string | null>(() =>
    getProductIdFromHash(),
  );

  // Catalog & Settings State
  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState<boolean>(true);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);

  // Cart State (persisted in localStorage)
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Auth & Admin Authorization State
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [checkingAccess, setCheckingAccess] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [ownershipState, setOwnershipState] = useState<OwnershipState | null>(null);

  // Startup connection check
  useEffect(() => {
    testConnection();
  }, []);

  // Sync URL hash / popstate routing
  useEffect(() => {
    const syncRoute = () => {
      setIsAdminRoute(checkIsAdminUrl());
      setSelectedProductId(getProductIdFromHash());
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  // Persist Cart to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  // Real-time public catalog subscription (strictly scoped with where('visible', '==', true))
  useEffect(() => {
    const q = query(
      collection(db, 'products'),
      where('visible', '==', true),
      limit(100),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: Product[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<Product, 'id'>),
          id: d.id,
        }));
        setFirestoreProducts(list);
        setProductsLoading(false);
      },
      (error) => {
        setProductsLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'products');
      },
    );
    return unsub;
  }, []);

  // Real-time store settings subscription
  useEffect(() => {
    const ref = doc(db, 'settings', 'store');
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          setStoreSettings(snap.data() as StoreSettings);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'settings/store');
      },
    );
    return unsub;
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Verify admin authorization only when in hidden admin route and authenticated
  useEffect(() => {
    if (!isAdminRoute || !authReady) return;
    if (!currentUser) {
      setIsAuthorized(false);
      setIsOwner(false);
      setCheckingAccess(false);
      return;
    }

    let cancelled = false;
    setCheckingAccess(true);

    async function verifyAccess() {
      if (!currentUser) return;
      try {
        const [adminSnap, ownershipSnap] = await Promise.all([
          getDoc(doc(db, 'admins', currentUser.uid)),
          getDoc(doc(db, 'system', 'ownership')),
        ]);

        if (cancelled) return;

        const ownershipData = ownershipSnap.exists()
          ? (ownershipSnap.data() as OwnershipState)
          : null;
        setOwnershipState(ownershipData);

        if (adminSnap.exists() && currentUser.emailVerified) {
          const adminData = adminSnap.data() as AdminUser;
          setIsAuthorized(true);
          setIsOwner(adminData.role === 'owner');
        } else if (
          !ownershipData?.transferred &&
          currentUser.email === BOOTSTRAP_ADMIN_EMAIL &&
          currentUser.emailVerified
        ) {
          setIsAuthorized(true);
          setIsOwner(true);
        } else {
          setIsAuthorized(false);
          setIsOwner(false);
        }
      } catch (error) {
        if (!cancelled) {
          setIsAuthorized(false);
          setIsOwner(false);
          handleFirestoreError(error, OperationType.GET, `admins/${currentUser.uid}`);
        }
      } finally {
        if (!cancelled) {
          setCheckingAccess(false);
        }
      }
    }

    verifyAccess();
    return () => {
      cancelled = true;
    };
  }, [isAdminRoute, authReady, currentUser]);

  const activeProducts =
    firestoreProducts.length > 0 ? firestoreProducts : INITIAL_SEED_PRODUCTS;

  const selectedProduct =
    selectedProductId !== null
      ? activeProducts.find((p) => p.id === selectedProductId) || null
      : null;

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, product, quantity: Math.min(20, item.quantity + quantity) }
            : item,
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(20, quantity) }
          : item,
      ),
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    window.history.pushState(null, '', `#produto=${encodeURIComponent(product.id)}`);
  };

  const handleBackToCatalog = () => {
    setSelectedProductId(null);
    window.history.pushState(null, '', '#catalogo');
    window.setTimeout(() => {
      document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleNavigateSection = (sectionId: string) => {
    if (selectedProductId) {
      setSelectedProductId(null);
      window.history.pushState(null, '', `#${sectionId}`);
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleExitAdmin = () => {
    setIsAdminRoute(false);
    setSelectedProductId(null);
    window.history.replaceState(null, '', '/');
  };

  // Hidden Private Admin Route
  if (isAdminRoute) {
    if (!authReady || checkingAccess || !currentUser || !isAuthorized) {
      return (
        <AdminLogin
          currentUser={currentUser}
          checkingAccess={!authReady || checkingAccess}
          isAuthorized={isAuthorized}
          onExitAdmin={handleExitAdmin}
        />
      );
    }

    return (
      <AdminDashboard
        currentUser={currentUser}
        isOwner={isOwner}
        ownershipState={ownershipState}
        storeSettings={storeSettings}
        onExitAdmin={handleExitAdmin}
      />
    );
  }

  // Public Storefront
  return (
    <div className="min-h-screen bg-[#090A0C] text-[#F4F5F7]">
      <Header
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onNavigateSection={handleNavigateSection}
      />

      {selectedProduct ? (
        <ProductDetailPage
          product={selectedProduct}
          allProducts={activeProducts}
          settings={storeSettings}
          onBackToCatalog={handleBackToCatalog}
          onSelectProduct={handleSelectProduct}
          onAddToCart={handleAddToCart}
        />
      ) : (
        <main>
          <HeroSection
            settings={storeSettings}
            onGoToCatalog={() => handleNavigateSection('catalogo')}
            onGoToAssistance={() => handleNavigateSection('assistencia')}
          />

          <CatalogSection
            products={activeProducts}
            settings={storeSettings}
            loading={productsLoading}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
          />

          <AssistanceSection settings={storeSettings} />

          <AboutLocationSection settings={storeSettings} />
        </main>
      )}

      <Footer settings={storeSettings} onNavigateSection={handleNavigateSection} />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        settings={storeSettings}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}
