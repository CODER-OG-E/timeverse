
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import "./AccountMenu.css";

export default function AccountMenu() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("TIMEVERSE User");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!mounted) return;

      setUser(user);

      if (!user) {
        setRole("TIMEVERSE User");
        return;
      }

      const { data: owner } = await supabase
        .from("platform_owners")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (mounted) {
        setRole(owner ? "Platform Owner" : "TIMEVERSE User");
      }
    }

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadUser();
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    window.location.href = "/";
  }

  if (!user) return null;

  const displayName =
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "TIMEVERSE User";

  const initials = displayName
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <div className="account-menu">
      <button
        className="account-avatar"
        type="button"
        aria-label="Open account menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {initials || "TV"}
      </button>

      {open && (
        <>
          <div
            className="account-menu-backdrop"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />

          <div className="account-dropdown">
            <div className="account-user-info">
              <div className="account-avatar account-avatar-large">
                {initials || "TV"}
              </div>

              <div>
                <strong>{displayName}</strong>
                <span>{user.email}</span>
                <small>{role}</small>
              </div>
            </div>

            <div className="account-divider" />

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                window.location.href = "/organise";
              }}
            >
              My Dashboard
            </button>

            <div className="account-divider" />

            <button
              type="button"
              className="account-signout"
              onClick={handleSignOut}
            >
              Sign Out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
