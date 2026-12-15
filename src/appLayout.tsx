import { Outlet, ScrollRestoration } from "react-router";
import Header from "./components/layouts/Header";
import Footer from "./components/layouts/Footer";
import ConfirmProvider from "./components/custom/confirm/ConfirmProvider";

export default function AppLayout() {

	return (
    // 모든 페이지에서 useConfirm()으로 공용 확인창을 쓸 수 있게 전체를 감쌈
    <ConfirmProvider>
      <div className="site-wrapper">
        <Header />
        <div className="site-content">
          <Outlet />
        </div>
        <Footer />
        <ScrollRestoration />
      </div>
    </ConfirmProvider>
	);
}
