import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

const Landing      = lazy(() => import('./pages/Landing'));
const Signup       = lazy(() => import('./pages/Signup'));
const Demo         = lazy(() => import('./pages/Demo'));
const Store        = lazy(() => import('./pages/Store'));
const Cart         = lazy(() => import('./pages/Cart'));
const Checkout     = lazy(() => import('./pages/Checkout'));
const Confirmation = lazy(() => import('./pages/Confirmation'));
const Admin        = lazy(() => import('./pages/Admin'));

function PageLoader() {
  return (
    <div style={{ minHeight: '100dvh', background: '#0B1020', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ fontSize: 48, animation: 'splash-pulse 1s ease-in-out infinite' }}>⚡</span>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/"             element={<Landing />} />
          <Route path="/signup"       element={<Signup />} />
          <Route path="/demo"         element={<Demo />} />
          <Route path="/store"        element={<Store />} />
          <Route path="/cart"         element={<Cart />} />
          <Route path="/checkout"     element={<Checkout />} />
          <Route path="/confirmation" element={<Confirmation />} />
          <Route path="/admin"        element={<Admin />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
