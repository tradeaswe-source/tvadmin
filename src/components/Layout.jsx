import { useEffect, useState } from "react";
import { Outlet, useLocation, Link } from "react-router-dom";
import { Menu, Settings2 } from "lucide-react";
import Sidebar, { crumbFor } from "./Sidebar";

/** UTC clock: markets and logs are easiest to compare in one time zone. */
function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, []);
  return (
    <span className="adm-pill hidden md:inline-flex" title="Coordinated Universal Time">
      <i className="adm-live" />{now.toISOString().slice(11, 16)} UTC
    </span>
  );
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const crumb = crumbFor(pathname);
  const toggleSidebar = () => setSidebarOpen((v) => !v);
  useEffect(() => { setSidebarOpen(false); }, [pathname]);

  return (
    <div className="adm-shell">
      {sidebarOpen && <div className="adm-scrim lg:hidden" onClick={toggleSidebar} />}
      <Sidebar sidebarOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <header className="adm-top">
          <button type="button" className="adm-icon-btn lg:hidden" onClick={toggleSidebar} aria-label="Open menu"><Menu size={18} /></button>
          <nav className="adm-crumb" aria-label="Breadcrumb">
            <span>{crumb.section}</span>
            {crumb.page && <><i>/</i><b>{crumb.page}</b></>}
            {crumb.sub && <><i>/</i><em>{crumb.sub}</em></>}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Clock />
            <Link to="/settings/sitesettings" className="adm-pill" title="Site settings"><Settings2 size={13} /><span className="hidden sm:inline">Site settings</span></Link>
          </div>
        </header>

        <main className="flex flex-1 overflow-hidden">
          <div key={pathname} className="w-full h-full overflow-y-auto adm-scroll adm-page">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
