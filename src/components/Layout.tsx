import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import type { ReactNode } from 'react';
import { useState } from 'react';

function Icon({ path, size = 20 }: { path: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={path} />
    </svg>
  );
}

const ICONS = {
  home: "M3 11l9-8 9 8v9a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-4H10v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9z",
  students: "M20 21v-2a4 4 0 0 0-3-3.87M4 21v-2a4 4 0 0 1 3-3.87m9-6.13a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM16 7a4 4 0 1 1 8 0",
  bell: "M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0",
  image: "M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14m18 0a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2m18 0-6-6-4 4-2-2-4 4",
  building: "M3 22h18M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18M8 6h8M8 10h8M8 14h8M8 18h8"
} as const;

function NavLink({ to, label, icon }: { to: string; label: string; icon?: ReactNode }) {
  const location = useLocation();
  const active = location.pathname === to;
  return (
    <Link to={to} aria-current={active ? 'page' : undefined} style={{ color: active ? 'var(--accent2)' : 'var(--text)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {icon}
        <span>{label}</span>
      </div>
    </Link>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth();
  const isAdmin = profile?.role === 'admin';
  const canStudents = profile?.role === 'institute' || profile?.role === 'teacher' || profile?.role === 'parent';
  const canNotices = profile?.role === 'institute' || profile?.role === 'teacher' || profile?.role === 'parent';
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div>
      {/* Hide header/nav when unauthenticated or while loading (login page) */}
      {user && !loading && (
        <>
          <header className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button
                className="btn ghost desktop-hide"
                aria-label="Open menu"
                onClick={() => setSidebarOpen(true)}
                style={{ width: 40, height: 40, display: 'inline-grid', placeItems: 'center' }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M3 6h18M3 12h18M3 18h18" />
                </svg>
              </button>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: 'linear-gradient(135deg, var(--accent), var(--accent2))' }} />
              <div>
                <div style={{ fontWeight: 700 }}>EduBloom</div>
                <div className="subtitle" style={{ fontSize: 12 }}>ERP · {profile?.role ?? 'guest'}</div>
              </div>
            </div>
          </header>

          <div className="container app-shell">
            <aside className="sidebar mobile-hide">
              <nav style={{ display: 'grid', gap: 10 }} aria-label="Primary">
                <NavLink to="/" label="Dashboard" icon={<Icon path={ICONS.home} />} />
                {canStudents && <NavLink to="/students" label="Students" icon={<Icon path={ICONS.students} />} />}
                {canNotices && <NavLink to="/notices" label="Notices" icon={<Icon path={ICONS.bell} />} />}
                <NavLink to="/gallery" label="Gallery" icon={<Icon path={ICONS.image} />} />
                {isAdmin && <NavLink to="/admin/institutions" label="Institutions" icon={<Icon path={ICONS.building} />} />}
              </nav>
            </aside>
            <main className="content" style={{ paddingTop: 8 }}>{children}</main>
          </div>

          {/* Mobile drawer */}
          {sidebarOpen && (
            <div className="drawer-backdrop" role="dialog" aria-modal="true" onClick={() => setSidebarOpen(false)}>
              <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <strong>Menu</strong>
                  <button className="btn ghost" aria-label="Close menu" onClick={() => setSidebarOpen(false)}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <nav style={{ display: 'grid', gap: 12 }}>
                  <NavLink to="/" label="Dashboard" icon={<Icon path={ICONS.home} />} />
                  {canStudents && <NavLink to="/students" label="Students" icon={<Icon path={ICONS.students} />} />}
                  {canNotices && <NavLink to="/notices" label="Notices" icon={<Icon path={ICONS.bell} />} />}
                  <NavLink to="/gallery" label="Gallery" icon={<Icon path={ICONS.image} />} />
                  {isAdmin && <NavLink to="/admin/institutions" label="Institutions" icon={<Icon path={ICONS.building} />} />}
                </nav>
              </div>
            </div>
          )}

          <nav className="mobile-nav" aria-label="Bottom navigation">
            <Link to="/"><div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}><Icon path={ICONS.home} /><span style={{ fontSize: 12 }}>Home</span></div></Link>
            {canStudents && <Link to="/students"><div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}><Icon path={ICONS.students} /><span style={{ fontSize: 12 }}>Students</span></div></Link>}
            {canNotices && <Link to="/notices"><div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}><Icon path={ICONS.bell} /><span style={{ fontSize: 12 }}>Notices</span></div></Link>}
            <Link to="/gallery"><div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}><Icon path={ICONS.image} /><span style={{ fontSize: 12 }}>Gallery</span></div></Link>
            {isAdmin && <Link to="/admin/institutions"><div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}><Icon path={ICONS.building} /><span style={{ fontSize: 12 }}>Orgs</span></div></Link>}
          </nav>
        </>
      )}

      {/* When not authenticated, render only the page content (login) */}
      {(!user || loading) && (
        <main className="container" style={{ paddingTop: 8 }}>{children}</main>
      )}
    </div>
  );
}
