
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import "./OrganisationWorkspace.css";
import PageNavigation from "../components/PageNavigation";

export default function OrganisationWorkspace({
  organisation,
  onBack,
}) {
  const [activeSection, setActiveSection] = useState("Overview");

  const [members, setMembers] = useState([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [membersError, setMembersError] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);
  const [memberActionLoading, setMemberActionLoading] = useState("");
  const [memberActionError, setMemberActionError] = useState("");
  const [memberActionMessage, setMemberActionMessage] = useState("");

  const [profileName, setProfileName] = useState("");
  const [profileAvatarPath, setProfileAvatarPath] = useState("");
  const [profileAvatarUrl, setProfileAvatarUrl] = useState("");
  const [showAvatarPreview, setShowAvatarPreview] = useState(false);

  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [avatarMessage, setAvatarMessage] = useState("");

  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  // LOAD ORGANISATION MEMBERS
  useEffect(() => {
    if (activeSection !== "People & Teams") return;

    async function loadMembers() {
      setMembersLoading(true);
      setMembersError("");

      const { data: membershipData, error: membershipError } =
        await supabase
          .from("organisation_members")
          .select("user_id, role, joined_at")
          .eq("organisation_id", organisation.id)
          .order("joined_at", { ascending: true });

      if (membershipError) {
        setMembersError(membershipError.message);
        setMembersLoading(false);
        return;
      }

      const userIds = membershipData.map(
        (member) => member.user_id
      );

      if (userIds.length === 0) {
        setMembers([]);
        setMembersLoading(false);
        return;
      }

      const { data: profilesData, error: profilesError } =
        await supabase
          .from("profiles")
          .select("id, full_name, avatar_url")
          .in("id", userIds);

      if (profilesError) {
        setMembersError(profilesError.message);
        setMembersLoading(false);
        return;
      }

      const avatarPaths = [
        ...new Set(
          profilesData
            .map((profile) => profile.avatar_url)
            .filter(Boolean)
        ),
      ];

      const signedAvatarMap = {};

      if (avatarPaths.length > 0) {
        const { data: signedUrls } = await supabase.storage
          .from("avatars")
          .createSignedUrls(avatarPaths, 3600);

        (signedUrls || []).forEach((item) => {
          if (item.path && item.signedUrl) {
            signedAvatarMap[item.path] = item.signedUrl;
          }
        });
      }

      const combinedMembers = membershipData.map((member) => {
        const profile = profilesData.find(
          (item) => item.id === member.user_id
        );

        return {
          ...member,
          full_name: profile?.full_name || "Unnamed member",
          avatar_url: profile?.avatar_url
            ? signedAvatarMap[profile.avatar_url] || null
            : null,
        };
      });

      setMembers(combinedMembers);
      setMembersLoading(false);
    }

    loadMembers();
  }, [activeSection, organisation.id]);

  // UPDATE ORGANISATION MEMBER ROLE
  async function handleUpdateMemberRole(member, newRole) {
    if (!newRole || newRole === member.role) return;

    setMemberActionLoading(member.user_id);
    setMemberActionError("");
    setMemberActionMessage("");

    const { data, error } = await supabase
      .from("organisation_members")
      .update({ role: newRole })
      .eq("organisation_id", organisation.id)
      .eq("user_id", member.user_id)
      .select("user_id, role")
      .single();

    if (error) {
      setMemberActionError(error.message);
    } else {
      setMembers((currentMembers) =>
        currentMembers.map((item) =>
          item.user_id === member.user_id
            ? { ...item, role: data.role }
            : item
        )
      );

      setSelectedMember((current) =>
        current?.user_id === member.user_id
          ? { ...current, role: data.role }
          : current
      );

      setMemberActionMessage(
        `${member.full_name}'s role has been updated successfully.`
      );
    }

    setMemberActionLoading("");
  }

  // REMOVE ORGANISATION MEMBER
  async function handleRemoveMember(member) {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${member.full_name} from this organisation?`
    );

    if (!confirmed) return;

    setMemberActionLoading(member.user_id);
    setMemberActionError("");
    setMemberActionMessage("");

    const { error } = await supabase
      .from("organisation_members")
      .delete()
      .eq("organisation_id", organisation.id)
      .eq("user_id", member.user_id);

    if (error) {
      setMemberActionError(error.message);
    } else {
      setMembers((currentMembers) =>
        currentMembers.filter(
          (item) => item.user_id !== member.user_id
        )
      );

      if (selectedMember?.user_id === member.user_id) {
        setSelectedMember(null);
      }

      setMemberActionMessage(
        `${member.full_name} has been removed from the organisation.`
      );
    }

    setMemberActionLoading("");
  }

  // LOAD MY PROFILE
  useEffect(() => {
    if (activeSection !== "My Profile") return;

    async function loadMyProfile() {
      setProfileLoading(true);
      setProfileError("");
      setProfileMessage("");

      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        setProfileError("Could not identify your account.");
        setProfileLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, avatar_url")
        .eq("id", authData.user.id)
        .single();

      if (error) {
        setProfileError(error.message);
      } else {
        setProfileName(data.full_name || "");
        setProfileAvatarPath(data.avatar_url || "");

        if (data.avatar_url) {
          const { data: signedData, error: signedError } =
            await supabase.storage
              .from("avatars")
              .createSignedUrl(data.avatar_url, 3600);

          if (!signedError) {
            setProfileAvatarUrl(signedData.signedUrl);
          } else {
            setProfileAvatarUrl("");
          }
        } else {
          setProfileAvatarUrl("");
        }
      }

      setProfileLoading(false);
    }

    loadMyProfile();
  }, [activeSection]);

  // SAVE PROFILE
  async function handleSaveProfile() {
    const name = profileName.trim();

    if (!name) {
      setProfileError("Please enter your display name.");
      return;
    }

    setProfileSaving(true);
    setProfileError("");
    setProfileMessage("");

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      setProfileError("Could not identify your account.");
      setProfileSaving(false);
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: name,
        updated_at: new Date().toISOString(),
      })
      .eq("id", authData.user.id);

    if (error) {
      setProfileError(error.message);
    } else {
      setProfileMessage("Your profile has been updated.");
    }

    setProfileSaving(false);
  }

  // UPLOAD AVATAR
  async function handleAvatarUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setAvatarError("Please choose a JPEG, PNG or WebP image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setAvatarError("Your image must be 2 MB or smaller.");
      return;
    }

    setAvatarUploading(true);
    setAvatarError("");
    setAvatarMessage("");

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      setAvatarError("Could not identify your account.");
      setAvatarUploading(false);
      return;
    }

    const extensionByType = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };

    const userId = authData.user.id;
    const newPath =
      `${userId}/${Date.now()}.${extensionByType[file.type]}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(newPath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      setAvatarError(uploadError.message);
      setAvatarUploading(false);
      return;
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        avatar_url: newPath,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (updateError) {
      await supabase.storage.from("avatars").remove([newPath]);
      setAvatarError(updateError.message);
      setAvatarUploading(false);
      return;
    }

    const { data: signedData, error: signedError } =
      await supabase.storage
        .from("avatars")
        .createSignedUrl(newPath, 3600);

    if (signedError) {
      setProfileAvatarPath(newPath);
      setProfileAvatarUrl("");
      setAvatarError(
        "Picture uploaded, but its preview could not be loaded. Please refresh."
      );
    } else {
      setProfileAvatarPath(newPath);
      setProfileAvatarUrl(signedData.signedUrl);
      setAvatarMessage("Profile picture updated successfully.");
    }

    if (profileAvatarPath) {
      const { error: removeError } = await supabase.storage
        .from("avatars")
        .remove([profileAvatarPath]);

      if (removeError) {
        setAvatarMessage(
          "Picture updated. The previous image could not be removed."
        );
      }
    }

    setAvatarUploading(false);
  }

  // REMOVE AVATAR
  async function handleRemoveAvatar() {
    if (!profileAvatarPath) return;

    setAvatarUploading(true);
    setAvatarError("");
    setAvatarMessage("");

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      setAvatarError("Could not identify your account.");
      setAvatarUploading(false);
      return;
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        avatar_url: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", authData.user.id);

    if (updateError) {
      setAvatarError(updateError.message);
      setAvatarUploading(false);
      return;
    }

    const { error: removeError } = await supabase.storage
      .from("avatars")
      .remove([profileAvatarPath]);

    setProfileAvatarPath("");
    setProfileAvatarUrl("");

    if (removeError) {
      setAvatarMessage(
        "Picture removed from your profile, but the stored file could not be deleted."
      );
    } else {
      setAvatarMessage("Profile picture removed.");
    }

    setAvatarUploading(false);
  }

  // WORKSPACE NAVIGATION
  const sections = [
    { name: "Overview", icon: "⌂" },
    { name: "People & Teams", icon: "♧" },
    { name: "Events", icon: "▣" },
    { name: "Timelines", icon: "◷" },
    { name: "Tasks", icon: "✓" },
    { name: "Announcements", icon: "▤" },
    { name: "Settings", icon: "⚙" },
    { name: "My Profile", icon: "♙" },
  ];

  return (
    <>
      {/* GLOBAL NAVIGATION */}
      <div className="org-global-nav">
        <PageNavigation activePage="organise" />
      </div>

      <div className="org-workspace">
        {/* SIDEBAR */}
        <aside className="org-workspace-sidebar">
          <div className="org-workspace-brand">
            TIME<span>VERSE</span>
            <small>ORGANISE</small>
          </div>

          <button
            className="org-back-button"
            onClick={onBack}
          >
            ← All organisations
          </button>

          <div className="org-sidebar-label">
            ORGANISATION
          </div>

          <div className="org-sidebar-name">
            {organisation.name}
          </div>

          <div className="org-sidebar-label">
            WORKSPACE
          </div>

          <nav className="org-workspace-navigation">
            {sections.map((section) => (
              <button
                key={section.name}
                className={
                  activeSection === section.name
                    ? "org-workspace-nav-item active"
                    : "org-workspace-nav-item"
                }
                onClick={() => {
                  setSelectedMember(null);
                  setActiveSection(section.name);
                }}
              >
                <span>{section.icon}</span>
                {section.name}
              </button>
            ))}
          </nav>
        </aside>

        {/* MAIN CONTENT */}
        <main className="org-workspace-main">
          <header className="org-workspace-topbar">
            <div>
              <span>
                TIMEVERSE / ORGANISE / {organisation.name}
              </span>

              <h2>
                {selectedMember
                  ? selectedMember.full_name
                  : activeSection}
              </h2>
            </div>

            <div className="org-workspace-role">
              Your role: {organisation.role}
            </div>
          </header>

          <section className="org-workspace-content">

            {/* OVERVIEW */}
            {activeSection === "Overview" && (
              <>
                <div className="org-workspace-welcome">
                  <p>ORGANISATION WORKSPACE</p>
                  <h1>{organisation.name}</h1>
                  <span>
                    {organisation.description ||
                      "Welcome to your organisation workspace."}
                  </span>
                </div>

                <div className="org-workspace-stats">
                  <div className="org-workspace-card">
                    <span>TEAM MEMBERS</span>
                    <strong>—</strong>
                    <p>People in this organisation</p>
                  </div>

                  <div className="org-workspace-card">
                    <span>EVENTS</span>
                    <strong>—</strong>
                    <p>Events managed here</p>
                  </div>

                  <div className="org-workspace-card">
                    <span>OPEN TASKS</span>
                    <strong>—</strong>
                    <p>Tasks and responsibilities</p>
                  </div>
                </div>

                <div className="org-workspace-panel">
                  <h2>Get started</h2>
                  <p>
                    Your organisation workspace is ready.
                    Start by setting up your people, events and timelines.
                  </p>

                  <div className="org-quick-actions">
                    <button
                      className="org-quick-action"
                      onClick={() => setActiveSection("People & Teams")}
                    >
                      Manage People
                    </button>

                    <button
                      className="org-quick-action"
                      onClick={() => setActiveSection("Events")}
                    >
                      Manage Events
                    </button>

                    <button
                      className="org-quick-action"
                      onClick={() => setActiveSection("Timelines")}
                    >
                      View Timelines
                    </button>

                    <button
                      className="org-quick-action"
                      onClick={() => setActiveSection("Tasks")}
                    >
                      Manage Tasks
                    </button>

                    <button
                      className="org-quick-action"
                      onClick={() => setActiveSection("Announcements")}
                    >
                      Announcements
                    </button>

                    <button
                      className="org-quick-action"
                      onClick={() => setActiveSection("Settings")}
                    >
                      Settings
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* PEOPLE & TEAMS */}
            {activeSection === "People & Teams" && (
              <div className="org-workspace-panel">
                {selectedMember ? (
                  <div className="org-member-profile">
                    <button
                      className="org-back-button"
                      onClick={() => setSelectedMember(null)}
                    >
                      ← Back to members
                    </button>

                    <div className="org-profile-header">
                      <div className="org-member-avatar org-profile-avatar">
                        {selectedMember.avatar_url ? (
                          <img
                            src={selectedMember.avatar_url}
                            alt={selectedMember.full_name}
                          />
                        ) : (
                          selectedMember.full_name.charAt(0).toUpperCase()
                        )}
                      </div>

                      <div>
                        <h1>{selectedMember.full_name}</h1>
                      </div>
                    </div>

                    <div className="org-settings-detail">
                      <span>Role</span>
                      <strong>
                        {selectedMember.role.replace("_", " ")}
                      </strong>
                    </div>

                    <div className="org-settings-detail">
                      <span>Member since</span>
                      <strong>
                        {new Date(
                          selectedMember.joined_at
                        ).toLocaleDateString()}
                      </strong>
                    </div>

                    <div className="org-settings-detail">
                      <span>Organisation</span>
                      <strong>{organisation.name}</strong>
                    </div>

                    <div className="org-settings-detail">
                      <span>Contact information</span>
                      <strong>Privacy settings coming next</strong>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="org-members-header">
                      <div>
                        <h1>People & Teams</h1>
                        <p>
                          Manage organisation members, invitations and roles.
                        </p>
                      </div>

                      <span className="org-member-count">
                        {members.length} Members
                      </span>
                    </div>

                    {memberActionError && (
                      <div className="org-members-error">
                        {memberActionError}
                      </div>
                    )}

                    {memberActionMessage && (
                      <div className="org-profile-success">
                        {memberActionMessage}
                      </div>
                    )}

                    {membersLoading ? (
                      <div className="org-members-message">
                        Loading organisation members...
                      </div>
                    ) : membersError ? (
                      <div className="org-members-error">
                        {membersError}
                      </div>
                    ) : members.length === 0 ? (
                      <div className="org-members-message">
                        No members found.
                      </div>
                    ) : (
                      <div className="org-members-list">
                        {members.map((member) => (
                          <div
                            className="org-member-row"
                            key={member.user_id}
                            role="button"
                            tabIndex={0}
                            onClick={() => setSelectedMember(member)}
                            onKeyDown={(event) => {
                              if (
                                event.key === "Enter" ||
                                event.key === " "
                              ) {
                                event.preventDefault();
                                setSelectedMember(member);
                              }
                            }}
                          >
                            <div className="org-member-avatar">
                              {member.avatar_url ? (
                                <img
                                  src={member.avatar_url}
                                  alt={member.full_name}
                                />
                              ) : (
                                member.full_name.charAt(0).toUpperCase()
                              )}
                            </div>

                            <div className="org-member-info">
                              <strong>{member.full_name}</strong>
                              <span>
                                Joined{" "}
                                {new Date(
                                  member.joined_at
                                ).toLocaleDateString()}
                              </span>
                            </div>

                            {/* MEMBER ROLE AND ACTIONS */}
                            <div className="org-member-actions">

                              {/* OWNER CAN EDIT ALL NON-OWNER MEMBERS */}
                              {organisation.role === "owner" &&
                                member.role !== "owner" && (
                                  <select
                                    className="org-member-role-select"
                                    value={member.role}
                                    disabled={
                                      memberActionLoading === member.user_id
                                    }
                                    onClick={(event) =>
                                      event.stopPropagation()
                                    }
                                    onKeyDown={(event) =>
                                      event.stopPropagation()
                                    }
                                    onChange={(event) =>
                                      handleUpdateMemberRole(
                                        member,
                                        event.target.value
                                      )
                                    }
                                  >
                                    <option value="administrator">
                                      Administrator
                                    </option>
                                    <option value="event_manager">
                                      Event Manager
                                    </option>
                                    <option value="volunteer">
                                      Volunteer
                                    </option>
                                    <option value="member">Member</option>
                                    <option value="viewer">Viewer</option>
                                  </select>
                                )}

                              {/* ADMINISTRATOR CAN EDIT REGULAR MEMBERS */}
                              {organisation.role === "administrator" &&
                                [
                                  "event_manager",
                                  "volunteer",
                                  "member",
                                  "viewer",
                                ].includes(member.role) && (
                                  <select
                                    className="org-member-role-select"
                                    value={member.role}
                                    disabled={
                                      memberActionLoading === member.user_id
                                    }
                                    onClick={(event) =>
                                      event.stopPropagation()
                                    }
                                    onKeyDown={(event) =>
                                      event.stopPropagation()
                                    }
                                    onChange={(event) =>
                                      handleUpdateMemberRole(
                                        member,
                                        event.target.value
                                      )
                                    }
                                  >
                                    <option value="event_manager">
                                      Event Manager
                                    </option>
                                    <option value="volunteer">
                                      Volunteer
                                    </option>
                                    <option value="member">Member</option>
                                    <option value="viewer">Viewer</option>
                                  </select>
                                )}

                              {/* DISPLAY A BADGE WHEN ROLE CANNOT BE EDITED */}
                              {(member.role === "owner" ||
                                (organisation.role !== "owner" &&
                                  organisation.role !== "administrator") ||
                                (organisation.role === "administrator" &&
                                  member.role === "administrator")) && (
                                <span
                                  className={`org-member-role ${member.role}`}
                                >
                                  {member.role.replace("_", " ")}
                                </span>
                              )}

                              {/* OWNER CAN REMOVE ANY NON-OWNER MEMBER */}
                              {organisation.role === "owner" &&
                                member.role !== "owner" && (
                                  <button
                                    type="button"
                                    className="org-member-remove"
                                    disabled={
                                      memberActionLoading === member.user_id
                                    }
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      handleRemoveMember(member);
                                    }}
                                  >
                                    {memberActionLoading === member.user_id
                                      ? "Removing..."
                                      : "Remove"}
                                  </button>
                                )}

                              {/* ADMINISTRATOR CAN REMOVE REGULAR MEMBERS */}
                              {organisation.role === "administrator" &&
                                [
                                  "event_manager",
                                  "volunteer",
                                  "member",
                                  "viewer",
                                ].includes(member.role) && (
                                  <button
                                    type="button"
                                    className="org-member-remove"
                                    disabled={
                                      memberActionLoading === member.user_id
                                    }
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      handleRemoveMember(member);
                                    }}
                                  >
                                    {memberActionLoading === member.user_id
                                      ? "Removing..."
                                      : "Remove"}
                                  </button>
                                )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* MY PROFILE */}
            {activeSection === "My Profile" && (
              <div className="org-workspace-panel">
                <h1>My Profile</h1>
                <p>
                  Manage your TIMEVERSE identity and personal information.
                </p>

                {profileLoading ? (
                  <div className="org-members-message">
                    Loading your profile...
                  </div>
                ) : (
                  <div className="org-profile-form">
                    <label htmlFor="profileName">
                      Display name
                    </label>

                    <div className="org-avatar-editor">
                      {profileAvatarUrl && (
                        <button
                          type="button"
                          className="org-avatar-preview-button"
                          onClick={() => setShowAvatarPreview(true)}
                          aria-label="View profile picture"
                        >
                          <img
                            src={profileAvatarUrl}
                            alt="Profile"
                          />
                        </button>
                      )}

                      <div className="org-avatar-controls">
                        <strong>Profile picture</strong>
                        <p>JPEG, PNG or WebP. Maximum 2 MB.</p>

                        <label className="org-avatar-upload-button">
                          {avatarUploading
                            ? "Please wait..."
                            : "Upload picture"}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleAvatarUpload}
                            disabled={avatarUploading}
                            hidden
                          />
                        </label>

                        {profileAvatarPath && (
                          <button
                            type="button"
                            className="org-avatar-remove-button"
                            onClick={handleRemoveAvatar}
                            disabled={avatarUploading}
                          >
                            Remove picture
                          </button>
                        )}
                      </div>
                    </div>

                    {showAvatarPreview && profileAvatarUrl && (
                      <div
                        className="org-avatar-modal"
                        onClick={() => setShowAvatarPreview(false)}
                      >
                        <button
                          type="button"
                          className="org-avatar-modal-close"
                          onClick={() => setShowAvatarPreview(false)}
                          aria-label="Close image preview"
                        >
                          ×
                        </button>

                        <img
                          src={profileAvatarUrl}
                          alt="Enlarged profile picture"
                          onClick={(event) => event.stopPropagation()}
                        />
                      </div>
                    )}

                    {avatarError && (
                      <div className="org-members-error">
                        {avatarError}
                      </div>
                    )}

                    {avatarMessage && (
                      <div className="org-profile-success">
                        {avatarMessage}
                      </div>
                    )}

                    <input
                      id="profileName"
                      type="text"
                      value={profileName}
                      onChange={(event) => {
                        setProfileName(event.target.value);
                        setProfileMessage("");
                        setProfileError("");
                      }}
                      placeholder="Enter your display name"
                      maxLength={80}
                    />

                    <p className="org-profile-hint">
                      This name will appear on your organisation member profile.
                    </p>

                    {profileError && (
                      <div className="org-members-error">
                        {profileError}
                      </div>
                    )}

                    {profileMessage && (
                      <div className="org-profile-success">
                        {profileMessage}
                      </div>
                    )}

                    <button
                      type="button"
                      className="org-profile-save"
                      onClick={handleSaveProfile}
                      disabled={profileSaving}
                    >
                      {profileSaving ? "Saving..." : "Save changes"}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* EVENTS */}
            {activeSection === "Events" && (
              <div className="org-workspace-panel">
                <h1>Events</h1>
                <p>
                  Create and manage events belonging to this organisation.
                </p>
                <div className="org-coming-soon">
                  Organisation event management is coming next.
                </div>
              </div>
            )}

            {/* TIMELINES */}
            {activeSection === "Timelines" && (
              <div className="org-workspace-panel">
                <h1>Timelines</h1>
                <p>
                  Plan important dates, milestones and schedules
                  for your organisation.
                </p>
                <div className="org-coming-soon">
                  Timeline planning is coming next.
                </div>
              </div>
            )}

            {/* TASKS */}
            {activeSection === "Tasks" && (
              <div className="org-workspace-panel">
                <h1>Tasks & Responsibilities</h1>
                <p>
                  Assign work, track progress and manage deadlines.
                </p>
                <div className="org-coming-soon">
                  Task management is coming next.
                </div>
              </div>
            )}

            {/* ANNOUNCEMENTS */}
            {activeSection === "Announcements" && (
              <div className="org-workspace-panel">
                <h1>Announcements</h1>
                <p>
                  Share important updates with organisation members.
                </p>
                <div className="org-coming-soon">
                  Announcements are coming next.
                </div>
              </div>
            )}

            {/* SETTINGS */}
            {activeSection === "Settings" && (
              <div className="org-workspace-panel">
                <h1>Organisation Settings</h1>
                <p>
                  Manage organisation details and access settings.
                </p>

                <div className="org-settings-detail">
                  <span>Organisation name</span>
                  <strong>{organisation.name}</strong>
                </div>

                <div className="org-settings-detail">
                  <span>URL name</span>
                  <strong>{organisation.slug}</strong>
                </div>

                <div className="org-settings-detail">
                  <span>Your role</span>
                  <strong>{organisation.role}</strong>
                </div>
              </div>
            )}

          </section>
        </main>
      </div>
    </>
  );
}
