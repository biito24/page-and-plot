import { Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home";
import Product from './pages/product/Product'
import ProductDetail from "./pages/product/ProductDetail";
import Cart from "./pages/cart/Cart";
import Shop from "./pages/shop/Shop";
import Signup from "./pages/signup/Signup";
import Login from "./pages/login/Login";
import MyOrders from "./pages/order/MyOrder";
import Checkout from "./pages/cart/Checkout";
import MyFavorite from "./pages/favorite/MyFavorite";

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/product" element={<Product/>} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />}/>
        <Route path="/checkout" element={<Checkout />}/>
        <Route path="/shop" element={<Shop />}/>
        <Route path="/signup" element={<Signup />}/>
        <Route path="/login" element={<Login />}/>
        <Route path="/order" element={<MyOrders />}/>
        <Route path="/favorite" element={<MyFavorite/>}/>
      </Route>
    </Routes>
  );
}

export default App;

