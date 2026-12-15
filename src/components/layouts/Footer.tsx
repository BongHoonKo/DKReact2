import Logo from "../ui/Logo";
import { Link } from "react-router";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div>
          <Logo />
          <p>Official Salesforce Partner DKBMC</p>
        </div>
        <div className="footer-links">
          <Link to="/jobs">채용 공고</Link>
          <Link to="/inquiry">채용 문의</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>Copyright © DKBMC Co., Ltd. All rights reserved.</span>
        <span>서울특별시 강남구 봉은사로 434</span>
      </div>
    </footer>
  );
}