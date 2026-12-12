import { useCallback, useEffect, useState } from 'react';
import { ChristmasLights } from './components/ChristmasLights';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SearchModal } from './components/SearchModal';
import { ToastContainer } from './components/ToastContainer';
import { HomePage } from './pages/HomePage';
import { CreateYourOwnPage } from './pages/CreateYourOwnPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ConfirmationPage } from './pages/ConfirmationPage';
import { AccountPage } from './pages/AccountPage';
import {
  ContactPage,
  PrivacyPolicyPage,
  ShippingReturnsPage,
} from './pages/InfoPages';
import { authService, cartStorage } from './services/storage';
import { EXTRA_CHARM_SCOOP_PRICE_CAD } from './data/slimeChoices';
import {
  CartItem,
  CustomSlimeConfig,
  Order,
  PageRoute,
  SlimeChoice,
  ToastMessage,
  UserAccount,
} from './types';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'create',
  'cart',
  'checkout',
  'confirmation',
  'account',
  'shipping',
  'privacy',
  'contact',
];

function getInitialRoute(): PageRoute {
  const hash = window.location.hash.replace('#', '') as PageRoute;
  return VALID_ROUTES.includes(hash) ? hash : 'home';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(getInitialRoute);
  const [cart, setCart] = useState<CartItem[]>(() => cartStorage.load());
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() =>
    authService.getCurrentUser()
  );
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist cart to localStorage on every change
  useEffect(() => {
    cartStorage.save(cart);
  }, [cart]);

  // Sync browser back/forward navigation with hash
  useEffect(() => {
    const onHashChange = () => {
      const next = getInitialRoute();
      setRoute(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextRoute: PageRoute) => {
    setRoute(nextRoute);
    window.location.hash = nextRoute === 'home' ? '' : nextRoute;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const showToast = useCallback((message: string, tone: 'calm' | 'error' = 'calm') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleAddCustomSlimes = useCallback(
    (builtItems: { config: CustomSlimeConfig; unitPriceCad: number }[]) => {
      setCart((prev) => {
        const next = [...prev];
        builtItems.forEach(({ config, unitPriceCad }) => {
          const charmKey = config.charms
            .map((c) => `${c.charmId}:${c.scoops}`)
            .sort()
            .join(',');
          const configKey = `${config.colorId}|${charmKey}`;

          const existingIdx = next.findIndex((i) => {
            if (i.type !== 'custom' || !i.customConfig) return false;
            const existingCharms = (i.customConfig.charms ?? [])
              .map((c) => `${c.charmId}:${c.scoops}`)
              .sort()
              .join(',');
            return `${i.customConfig.colorId}|${existingCharms}` === configKey;
          });

          if (existingIdx !== -1) {
            next[existingIdx] = {
              ...next[existingIdx],
              quantity: next[existingIdx].quantity + 1,
            };
          } else {
            next.push({
              id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
              type: 'custom',
              name: `${config.colorName} Fluffy Slime`,
              unitPriceCad,
              quantity: 1,
              customConfig: config,
            });
          }
        });
        return next;
      });

      showToast(
        builtItems.length === 1
          ? `Added ${builtItems[0].config.colorName} Fluffy Slime to cart`
          : `Added ${builtItems.length} custom slimes to cart`
      );
      setCartDrawerOpen(true);
    },
    [showToast]
  );

  const handleAddSlimeChoice = useCallback(
    (choice: SlimeChoice, extraScoops: number, quantity: number) => {
      const unitPriceCad = Number(
        (choice.basePriceCad + extraScoops * EXTRA_CHARM_SCOOP_PRICE_CAD).toFixed(2)
      );
      const totalScoops = 1 + extraScoops;
      const itemKey = `choice_${choice.id}_extra_${extraScoops}`;
      const detailsText = `Fluffy · 125 ml / 4 oz · ${totalScoops} ${
        totalScoops === 1 ? 'scoop' : 'scoops'
      } of ${choice.charmName} (1 included${
        extraScoops > 0 ? ` + ${extraScoops} extra` : ''
      })`;

      setCart((prev) => {
        const existingIdx = prev.findIndex((i) => i.id === itemKey);
        if (existingIdx !== -1) {
          const next = [...prev];
          next[existingIdx] = {
            ...next[existingIdx],
            quantity: next[existingIdx].quantity + quantity,
          };
          return next;
        }
        return [
          ...prev,
          {
            id: itemKey,
            type: 'product',
            productId: choice.id,
            name: choice.name,
            unitPriceCad,
            quantity,
            imageUrl: choice.imageUrl || undefined,
            swatchHex: choice.accentHex,
            detailsText,
          },
        ];
      });

      showToast(`Added ${choice.name} to cart`);
    },
    [showToast]
  );

  const handleUpdateQuantity = useCallback((id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleUpdateSlimeChoiceQuantity = useCallback(
    (choiceId: string, extraScoops: number, delta: number) => {
      const key = `choice_${choiceId}_extra_${extraScoops}`;
      handleUpdateQuantity(key, delta);
    },
    [handleUpdateQuantity]
  );

  const handleRemoveItem = useCallback(
    (id: string) => {
      setCart((prev) => prev.filter((item) => item.id !== id));
      showToast('Removed item from cart');
    },
    [showToast]
  );

  const handleOrderComplete = useCallback(
    (order: Order) => {
      if (currentUser) {
        const updatedUser = authService.saveCheckoutSnapshot(
          currentUser.id,
          order.shippingAddress,
          {
            brand: order.paymentSummary.brand,
            last4: order.paymentSummary.last4,
            processorToken: order.paymentSummary.processorToken,
          }
        );
        if (updatedUser) {
          setCurrentUser(updatedUser);
        }
      }
      setLastOrder(order);
      setCart([]);
      cartStorage.clear();
      showToast(`Order ${order.orderNumber} placed`);
      navigate('confirmation');
    },
    [currentUser, navigate, showToast]
  );

  const handleBuyAgain = useCallback(
    (items: CartItem[]) => {
      setCart((prev) => {
        const cloned = items.map((item) => ({
          ...item,
          id: `${item.type}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        }));
        return [...prev, ...cloned];
      });
      showToast('Added past items to cart');
      setCartDrawerOpen(true);
    },
    [showToast]
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F1E6] text-[#4A3F33] pt-6">
      {/* Decorative Christmas lights fixed above header (never blocks clicks) */}
      <ChristmasLights />

      <Header
        currentRoute={route}
        onNavigate={navigate}
        cartCount={cartCount}
        onOpenCart={() => setCartDrawerOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        currentUser={currentUser}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            cart={cart}
            onNavigate={navigate}
            onAddChoice={handleAddSlimeChoice}
            onUpdateChoiceQuantity={handleUpdateSlimeChoiceQuantity}
            onOpenCart={() => setCartDrawerOpen(true)}
          />
        )}
        {route === 'create' && (
          <CreateYourOwnPage onAddCustomSlimes={handleAddCustomSlimes} />
        )}
        {route === 'cart' && (
          <CartPage
            items={cart}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onNavigate={navigate}
          />
        )}
        {route === 'checkout' && (
          <CheckoutPage
            items={cart}
            currentUser={currentUser}
            onNavigate={navigate}
            onOrderComplete={handleOrderComplete}
          />
        )}
        {route === 'confirmation' && (
          <ConfirmationPage order={lastOrder} onNavigate={navigate} />
        )}
        {route === 'account' && (
          <AccountPage
            currentUser={currentUser}
            onAuthChange={setCurrentUser}
            onBuyAgain={handleBuyAgain}
            onShowToast={showToast}
            onNavigate={navigate}
          />
        )}
        {route === 'shipping' && <ShippingReturnsPage />}
        {route === 'privacy' && <PrivacyPolicyPage />}
        {route === 'contact' && <ContactPage />}
      </main>

      <Footer onNavigate={navigate} />

      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onNavigate={navigate}
      />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
