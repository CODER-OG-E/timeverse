
import { useNavigate } from "react-router-dom";

function PageNavigation({ activePage }) {
  const navigate = useNavigate();

  const links = [
    { label: "Home", path: "/", id: "home" },
    { label: "TIMEVERSE AI", path: "/ai", id: "ai" },
    { label: "Calendar Explorer", path: "/calendar", id: "calendar" },
    { label: "Festivals", path: "/festivals", id: "festivals" },
    { label: "Organise", path: "/organise", id: "organise" },
  ];

  return (
    <div className="page-nav-links">
      {links.map((link) => (
        <button
          key={link.id}
          className={activePage === link.id ? "active-page" : ""}
          onClick={() => navigate(link.path)}
        >
          {link.label}
        </button>
      ))}
    </div>
  );
}

export default PageNavigation;
