import { Link } from "react-router-dom";
import { ONLINE_START } from "../config";

// "File online" link: goes to our GetYourRefund partner link when it's set (src/config.js), otherwise to our own intake.
export default function FileOnlineLink({ className, children, onClick }) {
  return ONLINE_START.external ? (
    <a href={ONLINE_START.href} target="_blank" rel="noreferrer" className={className} onClick={onClick}>
      {children}
    </a>
  ) : (
    <Link to={ONLINE_START.href} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}
