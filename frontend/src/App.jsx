import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AdminPage from "./pages/AdminPage";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminCategories from "./pages/AdminCategories";
import AdminProducts from "./pages/AdminProducts";
import ShopPage from "./pages/ShopPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckOut";
import OrdersPage from "./pages/OrderPage";
import OrderDetailsPage from "./pages/OrderDetails";
import AdminOrders from "./pages/AdminOrders";
import WishlistPage from "./pages/WishlistPage";
import ProductPage from "./pages/ProductPage";
import NavBar from "./components/NavBar";
import NotFoundPage from "./pages/NotFoundPage";


function App() {
  return (
    <div>
      
      <NavBar />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/products/:id" element={<ProductPage />} />
        <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
        <Route path="/admin/orders" element={<ProtectedRoute adminOnly><AdminOrders /></ProtectedRoute>} />
        <Route path="/checkout"element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>}/>
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminPage /></ProtectedRoute> }/>
        <Route path="/admin/categories" element={  <ProtectedRoute adminOnly><AdminCategories/></ProtectedRoute> }/>
        <Route path="/admin/products" element={<ProtectedRoute adminOnly><AdminProducts /></ProtectedRoute>}/>
        <Route path="/orders"element={<ProtectedRoute><OrdersPage /></ProtectedRoute> }/>
        <Route path="/orders/:id"element={<ProtectedRoute><OrderDetailsPage /></ProtectedRoute>}/>
        <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailsPage /></ProtectedRoute>} />
        <Route path="*" element={<NotFoundPage />} />
     
        </Routes>
        
    </div>
  );
}

export default App;