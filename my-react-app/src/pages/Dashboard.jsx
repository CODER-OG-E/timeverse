
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "./Dashboard.css";
import OrganisationWorkspace from "./OrganisationWorkspace";
import PageNavigation from "../components/PageNavigation";

export default function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [organisations, setOrganisations] = useState([]);
  const [organisationsLoading, setOrganisationsLoading] = useState(false);
  const [activeSection, setActiveSection] = useState("Overview");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  const [organisationName, setOrganisationName] = useState("");
  const [organisationSlug, setOrganisationSlug] = useState("");
  const [organisationDescription, setOrganisationDescription] = useState("");
  const [selectedOrganisation, setSelectedOrganisation] = useState(null);

  function makeSlug(value) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  async function loadOrganisations(userId) {
    setOrganisationsLoading(true);

    const { data: memberships, error: membershipError } =
      await supabase
        .from("organisation_members")
        .select("organisation_id, role")
        .eq("user_id", userId);

    if (membershipError) {
      console.error("Could not load memberships:", membershipError);
      setOrganisationsLoading(false);
      return;
    }

    const organisationIds = [
      ...new Set((memberships || []).map((item) => item.organisation_id)),
    ];

    if (organisationIds.length === 0) {
      setOrganisations([]);
      setOrganisationsLoading(false);
      return;
    }

    const { data: organisationData, error: organisationError } =
      await supabase
        .from("organisations")
        .select("id, name, slug, description, created_at")
        .in("id", organisationIds)
        .order("created_at", { ascending: false });

    if (organisationError) {
      console.error("Could not load organisations:", organisationError);
      setOrganisationsLoading(false);
      return;
    }

    const roleByOrganisation = new Map(
      (memberships || []).map((item) => [
        item.organisation_id,
        item.role,
      ])
    );

    setOrganisations(
      (organisationData || []).map((organisation) => ({
        ...organisation,
        role: roleByOrganisation.get(organisation.id) || "member",
      }))
    );

    setOrganisationsLoading(false);
  }

  useEffect(() => {
    let mounted = true;

    async function checkUser() {
      const {
        data: { user: currentUser },
        error,
      } = await supabase.auth.getUser();

      if (!mounted) return;

      if (error || !currentUser) {
        navigate("/login");
        return;
      }

      setUser(currentUser);
      await loadOrganisations(currentUser.id);

      if (mounted) {
        setLoading(false);
      }
    }

    checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      if (!session?.user) {
        setUser(null);
        navigate("/login");
      } else {
        setUser(session.user);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [navigate]);

  async function handleCreateOrganisation(event) {
    event.preventDefault();

    setFormError("");
    setFormSuccess("");

    const name = organisationName.trim();
    const slug = makeSlug(organisationSlug || organisationName);

    if (!name) {
      setFormError("Please enter an organisation name.");
      return;
    }

    if (!slug) {
      setFormError("Please enter a valid organisation URL name.");
      return;
    }

    if (!user) {
      setFormError("Your session has expired. Please sign in again.");
      return;
    }

    setCreating(true);

    const { data, error } = await supabase
      .from("organisations")
      .insert({
        name,
        slug,
        description: organisationDescription.trim() || null,
        created_by: user.id,
      })
      .select("id, name, slug, description, created_at")
      .single();

    if (error) {
      console.error("Organisation creation failed:", error);

      if (error.code === "23505") {
        setFormError(
          "This organisation URL is already in use. Please change the URL name."
        );
      } else {
        setFormError(error.message);
      }

      setCreating(false);
      return;
    }

    setFormSuccess("Organisation created successfully!");

    setOrganisationName("");
    setOrganisationSlug("");
    setOrganisationDescription("");
    setShowCreateForm(false);
    setActiveSection("Organisations");

    await loadOrganisations(user.id);

    setCreating(false);
  }

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    navigate("/login");
  }

  if (loading || !user) {
    return (
      <div className="dashboard-loading">
        Loading TIMEVERSE...
      </div>
    );
  }

  if (selectedOrganisation) {
    return (
      <OrganisationWorkspace
        organisation={selectedOrganisation}
        onBack={() => setSelectedOrganisation(null)}
      />
    );
  }

  const displayName =
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "User";

  const sections = [
    { name: "Overview", icon: "⌂" },
    { name: "Organisations", icon: "▦" },
    { name: "People & Teams", icon: "♧" },
    { name: "Events", icon: "▣" },
    { name: "Settings", icon: "⚙" },
  ];

  function openCreateForm() {
    setFormError("");
    setFormSuccess("");
    setShowCreateForm(true);
  }

  return (
    <>
      <div className="dashboard-global-nav">
        <PageNavigation activePage="organise" />
      </div>

      <div className="dashboard-layout">
        <aside className="dashboard-sidebar">
          <div className="dashboard-brand">
            TIME<span>VERSE</span>
            <small>ORGANISE</small>
          </div>

          <div className="dashboard-menu-label">
            WORKSPACE
          </div>

          <nav className="dashboard-navigation">
            {sections.map((section) => (
              <button
                key={section.name}
                className={
                  activeSection === section.name
                    ? "dashboard-nav-item active"
                    : "dashboard-nav-item"
                }
                onClick={() => setActiveSection(section.name)}
              >
                <span>{section.icon}</span>
                {section.name}
              </button>
            ))}
          </nav>

          <div className="dashboard-sidebar-bottom">
            <button onClick={() => navigate("/")}>
              ← Back to TIMEVERSE
            </button>

            <button onClick={handleSignOut}>
              Sign Out
            </button>
          </div>
        </aside>

        <main className="dashboard-main">
          <header className="dashboard-topbar">
            <div>
              <span>TIMEVERSE / ORGANISE</span>
              <h2>{activeSection}</h2>
            </div>

            <div className="dashboard-user">
              <div className="dashboard-user-avatar">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div>
                <strong>{displayName}</strong>
                <small>{user.email}</small>
              </div>
            </div>
          </header>

          <section className="dashboard-content">
            {formSuccess && (
              <div className="dashboard-success-message">
                {formSuccess}
              </div>
            )}

            {activeSection === "Overview" && (
              <>
                <div className="dashboard-welcome">
                  <div>
                    <p className="dashboard-eyebrow">
                      YOUR WORKSPACE
                    </p>
                    <h1>Welcome back, {displayName}.</h1>
                    <p>
                      Everything you manage, organised in one place.
                    </p>
                  </div>
                </div>

                <div className="dashboard-stats">
                  <div className="dashboard-card">
                    <span>ORGANISATIONS</span>
                    <strong>{organisations.length}</strong>
                    <p>Organisations you're part of</p>
                  </div>

                  <div className="dashboard-card">
                    <span>TEAM MEMBERS</span>
                    <strong>—</strong>
                    <p>Across your organisations</p>
                  </div>

                  <div className="dashboard-card">
                    <span>UPCOMING EVENTS</span>
                    <strong>—</strong>
                    <p>Across your organisations</p>
                  </div>
                </div>

                <div className="dashboard-section-heading">
                  <div>
                    <h2>Your organisations</h2>
                    <p>
                      Create and manage your organisations.
                    </p>
                  </div>

                  <button
                    className="dashboard-primary-button"
                    onClick={openCreateForm}
                  >
                    + Create Organisation
                  </button>
                </div>

                {organisationsLoading ? (
                  <div className="dashboard-empty-state">
                    Loading your organisations...
                  </div>
                ) : organisations.length === 0 ? (
                  <div className="dashboard-empty-state">
                    <div className="dashboard-empty-icon">▦</div>
                    <h3>No organisations yet</h3>
                    <p>
                      Create your first organisation to start
                      managing people, teams and events.
                    </p>
                    <button
                      className="dashboard-primary-button"
                      onClick={openCreateForm}
                    >
                      Get Started →
                    </button>
                  </div>
                ) : (
                  <div className="dashboard-organisation-grid">
                    {organisations.slice(0, 3).map((organisation) => (
                      <button
                        type="button"
                        className="dashboard-organisation-card"
                        key={organisation.id}
                        onClick={() => setSelectedOrganisation(organisation)}
                      >
                        <h3>{organisation.name}</h3>
                        <p>
                          {organisation.description || "No description added."}
                        </p>
                        <span>
                          Your role: {organisation.role}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {activeSection === "Organisations" && (
              <>
                <div className="dashboard-section-heading">
                  <div>
                    <h2>Your organisations</h2>
                    <p>
                      Manage the organisations you belong to.
                    </p>
                  </div>

                  <button
                    className="dashboard-primary-button"
                    onClick={openCreateForm}
                  >
                    + Create Organisation
                  </button>
                </div>

                {organisationsLoading ? (
                  <div className="dashboard-empty-state">
                    Loading your organisations...
                  </div>
                ) : organisations.length === 0 ? (
                  <div className="dashboard-empty-state">
                    <div className="dashboard-empty-icon">▦</div>
                    <h3>No organisations yet</h3>
                    <p>
                      Create your first organisation to get started.
                    </p>
                    <button
                      className="dashboard-primary-button"
                      onClick={openCreateForm}
                    >
                      Create Organisation
                    </button>
                  </div>
                ) : (
                  <div className="dashboard-organisation-grid">
                    {organisations.map((organisation) => (
                      <div
                        className="dashboard-organisation-card"
                        key={organisation.id}
                      >
                        <h3>{organisation.name}</h3>
                        <p>
                          {organisation.description || "No description added."}
                        </p>
                        <span>
                          Your role: {organisation.role}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {activeSection === "People & Teams" && (
              <div className="dashboard-placeholder">
                <h1>People & Teams</h1>
                <p>
                  Manage members, teams, invitations and responsibilities.
                </p>
              </div>
            )}

            {activeSection === "Events" && (
              <div className="dashboard-placeholder">
                <h1>Events</h1>
                <p>
                  View and manage events across your organisations.
                </p>
              </div>
            )}

            {activeSection === "Settings" && (
              <div className="dashboard-placeholder">
                <h1>Settings</h1>
                <p>
                  Manage your workspace and account preferences.
                </p>
              </div>
            )}
          </section>
        </main>

        {showCreateForm && (
          <div className="dashboard-modal-backdrop">
            <div className="dashboard-modal">
              <div className="dashboard-modal-header">
                <div>
                  <p className="dashboard-eyebrow">
                    TIMEVERSE ORGANISE
                  </p>
                  <h2>Create Organisation</h2>
                  <p>
                    Set up a new organisation in your workspace.
                  </p>
                </div>

                <button
                  className="dashboard-modal-close"
                  onClick={() => setShowCreateForm(false)}
                  aria-label="Close form"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleCreateOrganisation}>
                <label htmlFor="organisation-name">
                  Organisation name *
                </label>
                <input
                  id="organisation-name"
                  value={organisationName}
                  onChange={(event) => {
                    setOrganisationName(event.target.value);
                    setOrganisationSlug(makeSlug(event.target.value));
                  }}
                  placeholder="e.g. Saraswati Puja Committee 2027"
                  required
                />

                <label htmlFor="organisation-slug">
                  Organisation URL name *
                </label>
                <input
                  id="organisation-slug"
                  value={organisationSlug}
                  onChange={(event) =>
                    setOrganisationSlug(makeSlug(event.target.value))
                  }
                  placeholder="saraswati-puja-2027"
                  required
                />
                <small className="dashboard-field-hint">
                  Your organisation's unique URL identifier.
                </small>

                <label htmlFor="organisation-description">
                  Description
                </label>
                <textarea
                  id="organisation-description"
                  value={organisationDescription}
                  onChange={(event) =>
                    setOrganisationDescription(event.target.value)
                  }
                  placeholder="What is this organisation about?"
                  rows={4}
                />

                {formError && (
                  <div className="dashboard-error-message">
                    {formError}
                  </div>
                )}

                <div className="dashboard-modal-actions">
                  <button
                    type="button"
                    className="dashboard-secondary-button"
                    onClick={() => setShowCreateForm(false)}
                    disabled={creating}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="dashboard-primary-button"
                    disabled={creating}
                  >
                    {creating ? "Creating..." : "Create Organisation"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
