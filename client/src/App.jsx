import { Routes, Route, useLocation } from "react-router-dom";
import BottomNav from "./components/BottomNav.jsx";
import Home from "./pages/Home.jsx";
import ShopPage from "./pages/ShopPage.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import InputForm from "./pages/InputForm.jsx";
import Payment from "./pages/Payment.jsx";
import PaymentSuccess from "./pages/PaymentSuccess.jsx";
import PaymentFail from "./pages/PaymentFail.jsx";
import Loading from "./pages/Loading.jsx";
import Report from "./pages/Report.jsx";
import MyPage from "./pages/MyPage.jsx";
import FreeGwansang from "./pages/FreeGwansang.jsx";
import FreeGwansangUpload from "./pages/FreeGwansangUpload.jsx";
import FreeGwansangResult from "./pages/FreeGwansangResult.jsx";
import Signup from "./pages/Signup.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";
import BusinessFooter from "./components/BusinessFooter.jsx";

export default function App() {
  const location = useLocation();
  return (
    <div className="min-h-screen pb-20 max-w-md mx-auto relative flex flex-col">
      <div className="flex-1">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/products/:id/form" element={<InputForm />} />
        <Route path="/payment/:orderId" element={<Payment />} />
        <Route path="/payment/success" element={<PaymentSuccess />} />
        <Route path="/payment/fail" element={<PaymentFail />} />
        <Route path="/loading" element={<Loading />} />
        <Route path="/report/:reportId" element={<Report />} />
        <Route path="/mypage" element={<MyPage />} />
        <Route path="/free-gwansang" element={<FreeGwansang />} />
        <Route path="/free-gwansang/upload" element={<FreeGwansangUpload />} />
        <Route path="/free-gwansang/result" element={<FreeGwansangResult />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
      </Routes>
      </div>
      {location.pathname !== "/mypage" && <BusinessFooter />}
      <BottomNav />
    </div>
  );
}
