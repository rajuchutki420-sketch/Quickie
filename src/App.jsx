import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing      from './pages/Landing';
import Signup       from './pages/Signup';
import Demo         from './pages/Demo';
import Store        from './pages/Store';
import Cart         from './pages/Cart';
import Checkout     from './pages/Checkout';
import Confirmation from './pages/Confirmation';
import Admin        from './pages/Admin';

export default function App() {
  return (
    <BrowserRouter>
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
    </BrowserRouter>
  );
}
