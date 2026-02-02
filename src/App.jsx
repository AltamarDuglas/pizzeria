import Hero from './components/features/store/Hero';
import PizzaMenu from './components/features/store/PizzaMenu';
import SurvivalHUD from './components/features/survival/SurvivalHUD';
import Footer from './components/layout/Footer';
import DynamicLandscape from './components/layout/DynamicLandscape';
import AuthModal from './components/features/auth/AuthModal';
import AdminDashboard from './components/features/admin/AdminDashboard';
import KitchenDashboard from './components/features/kitchen/KitchenDashboard';
import { SurvivalProvider, useSurvival } from './context/SurvivalContext';

const AppContent = () => {
  const { isAuthModalOpen, setAuthModalOpen } = useSurvival();

  // Enrutamiento básico manual
  const path = window.location.pathname;

  if (path === '/admin') {
    return (
      <main className="app-main">
        <SurvivalHUD />
        <AdminDashboard />
      </main>
    );
  }

  if (path === '/kitchen') {
    return (
      <main className="app-main">
        <KitchenDashboard />
      </main>
    );
  }

  return (
    <>
      <SurvivalHUD />
      <main className="app-main">
        <Hero />
        <PizzaMenu />
        <Footer />
      </main>
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setAuthModalOpen(false)} />
    </>
  );
};

function App() {
  return (
    <SurvivalProvider>
      <DynamicLandscape />
      <AppContent />
    </SurvivalProvider>
  )
}

export default App;
