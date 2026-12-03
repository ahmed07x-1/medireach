import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Users,
  Search,
  User,
  Building2,
  ShieldCheck,
  Crown,
  MoreVertical,
  ArrowLeft,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import AdminLayout from "../../components/AdminLayout";

import {
  adminApi,
} from "../../api/adminApi";

import type {
  AdminUser,
  AdminUserRole,
  AdminUserStatus,
} from "../../api/adminApi";

const UserManagement: React.FC = () => {

  const navigate = useNavigate();

  const [users, setUsers] =
    useState<AdminUser[]>([]);

  const [activeTab, setActiveTab] =
    useState<"ALL" | AdminUserRole>("ALL");

  const [search, setSearch] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [updatingId, setUpdatingId] =
    useState<number | null>(null);

  // Which user's status popover is open, and where to draw it
  const [menu, setMenu] = useState<{
    id: number;
    top: number;
    right: number;
  } | null>(null);

  const menuUser = users.find((user) => user.id === menu?.id);

  useEffect(() => {
    if (!menu) return;

    const close = () => setMenu(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [menu]);

  const openMenu = (
    id: number,
    button: HTMLButtonElement
  ) => {
    const box = button.getBoundingClientRect();
    const fitsBelow = box.bottom + 110 < window.innerHeight;

    setMenu({
      id,
      top: fitsBelow ? box.bottom + 6 : box.top - 104,
      right: window.innerWidth - box.right,
    });
  };

  // =====================================================
  // LOAD ALL USERS FROM DATABASE
  // =====================================================

  const loadUsers = useCallback(
    async () => {

      try {

        setLoading(true);
        setError("");

        const data =
          await adminApi.getUsers();

        setUsers(data);

      } catch (err) {

        console.error(
          "Failed to load users:",
          err
        );

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load users."
        );

      } finally {

        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {

    loadUsers();

  }, [loadUsers]);

  // =====================================================
  // ROLE COUNTS
  // =====================================================

  const getRoleCount = (
    role: AdminUserRole
  ) =>
    users.filter(
      (user) =>
        user.role === role
    ).length;

  // =====================================================
  // FILTER USERS
  // =====================================================

  const filteredUsers =
    useMemo(() => {

      const searchText =
        search.trim().toLowerCase();

      return users.filter(
        (user) => {

          const matchesRole =
            activeTab === "ALL" ||
            user.role === activeTab;

          const matchesSearch =
            user.name
              .toLowerCase()
              .includes(searchText) ||
            user.email
              .toLowerCase()
              .includes(searchText);

          return (
            matchesRole &&
            matchesSearch
          );
        }
      );

    }, [
      users,
      activeTab,
      search,
    ]);

  // =====================================================
  // UPDATE ACCOUNT STATUS
  // =====================================================

  const changeStatus = async (
    user: AdminUser,
    newStatus: AdminUserStatus
  ) => {

    setMenu(null);

    if (user.status === newStatus) return;

    try {

      setUpdatingId(user.id);
      setError("");

      const updatedUser =
        await adminApi.updateUserStatus(
          user.id,
          newStatus
        );

      setUsers(
        (currentUsers) =>
          currentUsers.map(
            (currentUser) =>
              currentUser.id === user.id
                ? updatedUser
                : currentUser
          )
      );

    } catch (err) {

      console.error(
        "Failed to update user status:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Failed to update user status."
      );

    } finally {

      setUpdatingId(null);
    }
  };

  // =====================================================
  // ACTIVE / DEACTIVATE SWITCH
  // =====================================================

  const renderStatusSwitch = (user: AdminUser) => (
    <>
      <div className="status-switch">
        <button
          type="button"
          className={user.status === "ACTIVE" ? "on-active" : ""}
          aria-pressed={user.status === "ACTIVE"}
          disabled={updatingId === user.id}
          onClick={() => changeStatus(user, "ACTIVE")}
        >
          Active
        </button>

        <button
          type="button"
          className={user.status === "INACTIVE" ? "on-inactive" : ""}
          aria-pressed={user.status === "INACTIVE"}
          disabled={updatingId === user.id || user.role === "ADMIN"}
          onClick={() => changeStatus(user, "INACTIVE")}
        >
          Deactivate
        </button>
      </div>

      {user.role === "ADMIN" && (
        <p className="status-note">
          Admin accounts cannot be deactivated.
        </p>
      )}
    </>
  );

  // =====================================================
  // ROLE LABEL
  // =====================================================

  const getRoleLabel = (
    role: AdminUserRole
  ) => {

    switch (role) {

      case "DONOR":
        return "Donor";

      case "NGO_CLINIC":
        return "NGO / Clinic";

      case "VERIFIER":
        return "Verifier";

      case "ADMIN":
        return "Admin";

      default:
        return role;
    }
  };

  // =====================================================
  // ROLE ICON
  // =====================================================

  const getRoleIcon = (
    role: AdminUserRole
  ) => {

    switch (role) {

      case "DONOR":
        return User;

      case "NGO_CLINIC":
        return Building2;

      case "VERIFIER":
        return ShieldCheck;

      case "ADMIN":
        return Crown;

      default:
        return User;
    }
  };

  // =====================================================
  // STATUS LABEL
  // =====================================================

      const getStatusLabel = (
        status: AdminUserStatus | null | undefined
      ) => {

        if (!status) {
          return "Unknown";
        }

        switch (status) {

          case "ACTIVE":
            return "Active";

          case "INACTIVE":
            return "Inactive";

          case "PENDING":
            return "Pending";

          case "REJECTED":
            return "Rejected";

          default:
            return status;
        }
      };

  // =====================================================
  // DATE FORMAT
  // =====================================================

  const formatJoinedDate = (
    value?: string | null
  ) => {

    if (!value) {
      return "—";
    }

    const date =
      new Date(value);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return "—";
    }

    return date.toLocaleDateString(
      "en-IN",
      {
        month: "short",
        year: "numeric",
      }
    );
  };

  return (
    <AdminLayout>
      <div className="user-management-page">

        {/* Header */}
        <div className="page-header">

          <div>

            <button
              className="back-button"
              onClick={() =>
                navigate("/admin/dashboard")
              }
            >
              <ArrowLeft size={14} />
              Dashboard
            </button>

            <p className="eyebrow">
              ADMIN CONTROL CENTER
            </p>

            <h1>User Management</h1>

            <p className="subtitle">
              Manage accounts across the MediReach
              platform and monitor their status.
            </p>

          </div>

          <div className="total-users">

            <Users size={17} />

            <div>

              <span>
                Total Accounts
              </span>

              <strong>
                {users.length}
              </strong>

            </div>

          </div>

        </div>

        {/* Role Tabs */}
        <div className="tabs">

          <button
            className={
              activeTab === "ALL"
                ? "tab active"
                : "tab"
            }
            onClick={() =>
              setActiveTab("ALL")
            }
          >
            All
            <span>
              {users.length}
            </span>
          </button>

          <button
            className={
              activeTab === "DONOR"
                ? "tab active"
                : "tab"
            }
            onClick={() =>
              setActiveTab("DONOR")
            }
          >
            Donors
            <span>
              {getRoleCount("DONOR")}
            </span>
          </button>

          <button
            className={
              activeTab === "VERIFIER"
                ? "tab active"
                : "tab"
            }
            onClick={() =>
              setActiveTab("VERIFIER")
            }
          >
            Verifiers
            <span>
              {getRoleCount("VERIFIER")}
            </span>
          </button>

          <button
            className={
              activeTab === "NGO_CLINIC"
                ? "tab active"
                : "tab"
            }
            onClick={() =>
              setActiveTab("NGO_CLINIC")
            }
          >
            NGOs / Clinics
            <span>
              {getRoleCount("NGO_CLINIC")}
            </span>
          </button>

          <button
            className={
              activeTab === "ADMIN"
                ? "tab active"
                : "tab"
            }
            onClick={() =>
              setActiveTab("ADMIN")
            }
          >
            Admins
            <span>
              {getRoleCount("ADMIN")}
            </span>
          </button>

        </div>

        {/* Search */}
        <div className="search-box">

          <Search size={16} />

          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

        </div>

        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        {/* Desktop Table */}
        <div className="table-card">

          <div className="table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Manage</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (

                  <tr>

                    <td
                      colSpan={6}
                      style={{
                        textAlign: "center",
                        padding: "35px",
                      }}
                    >
                      Loading users...
                    </td>

                  </tr>

                ) : (

                  filteredUsers.map((user) => {

                    const RoleIcon =
                      getRoleIcon(user.role);

                    return (
                      <tr key={user.id}>

                        <td>

                          <div className="user-cell">

                            <div className="user-avatar">

                              {user.name
                                .split(" ")
                                .map(
                                  (word) =>
                                    word[0]
                                )
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()}

                            </div>

                            <strong>
                              {user.name}
                            </strong>

                          </div>

                        </td>

                        <td className="email">
                          {user.email}
                        </td>

                        <td>

                          <div className="role-cell">

                            <RoleIcon size={13} />

                            {getRoleLabel(
                              user.role
                            )}

                          </div>

                        </td>

                        <td>

                        <span
                          className={`status-badge ${
                            user.status?.toLowerCase() ?? "unknown"
                          }`}
                        >
                          <span className="status-dot" />
                          {getStatusLabel(user.status)}
                        </span>

                        </td>

                        <td className="joined">

                          {formatJoinedDate(
                            user.createdAt
                          )}

                        </td>

                        <td>

                          <div className="manage-cell">

                            <button
                              type="button"
                              className="manage-button"
                              onClick={(event) =>
                                openMenu(user.id, event.currentTarget)
                              }
                              disabled={
                                updatingId === user.id
                              }
                              title="Change account status"
                              aria-label={`Change status of ${user.name}`}
                            >
                              <MoreVertical
                                size={15}
                              />
                            </button>

                          </div>

                        </td>

                      </tr>
                    );
                  })

                )}

              </tbody>

            </table>

            {!loading &&
              filteredUsers.length === 0 && (
                <div className="empty-state">

                  <Users size={28} />

                  <strong>
                    No users found
                  </strong>

                  <span>
                    Try another name, email or role.
                  </span>

                </div>
              )}

          </div>

        </div>

        {/* Mobile Cards */}
        <div className="mobile-list">

          {loading ? (

            <div className="empty-state">
              <span>
                Loading users...
              </span>
            </div>

          ) : (

            filteredUsers.map((user) => {

              const RoleIcon =
                getRoleIcon(user.role);

              return (
                <div
                  className="user-card"
                  key={user.id}
                >

                  <div className="user-card-header">

                    <div className="user-cell">

                      <div className="user-avatar">

                        {user.name
                          .split(" ")
                          .map(
                            (word) =>
                              word[0]
                          )
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}

                      </div>

                      <div>

                        <strong>
                          {user.name}
                        </strong>

                        <span>
                          {user.email}
                        </span>

                      </div>

                    </div>

                      <span
                        className={`status-badge ${
                          user.status?.toLowerCase() ?? "unknown"
                        }`}
                      >
                        <span className="status-dot" />
                        {getStatusLabel(user.status)}
                      </span>

                  </div>

                  <div className="mobile-info">

                    <div>

                      <span>
                        Role
                      </span>

                      <strong className="role-cell">

                        <RoleIcon size={13} />

                        {getRoleLabel(
                          user.role
                        )}

                      </strong>

                    </div>

                    <div>

                      <span>
                        Joined
                      </span>

                      <strong>
                        {formatJoinedDate(
                          user.createdAt
                        )}
                      </strong>

                    </div>

                  </div>

                  <div className="mobile-manage">
                    {renderStatusSwitch(user)}
                  </div>

                </div>
              );
            })

          )}

        </div>

      </div>

      {menu && menuUser && (
        <>
          <div
            className="status-backdrop"
            onClick={() => setMenu(null)}
          />

          <div
            className="status-popover"
            style={{ top: menu.top, right: menu.right }}
            role="dialog"
            aria-label={`Account status of ${menuUser.name}`}
          >
            {renderStatusSwitch(menuUser)}
          </div>
        </>
      )}

      <style>{`

        .user-management-page {
          padding: 30px;
          max-width: 1400px;
          margin: 0 auto;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          margin-bottom: 22px;
        }

        .back-button {
          border: none;
          background: transparent;
          color: #a92d52;
          display: flex;
          align-items: center;
          gap: 5px;
          padding: 0;
          margin-bottom: 12px;
          font-family: inherit;
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
        }

        .eyebrow {
          margin: 0 0 6px;
          color: #a92d52;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.12em;
        }

        .page-header h1 {
          margin: 0;
          color: #3f2931;
          font-size: 25px;
          font-weight: 800;
        }

        .subtitle {
          margin: 6px 0 0;
          color: #8f7b83;
          font-size: 11px;
        }

        .total-users {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 10px 14px;
          background: #fff7f9;
          border: 1px solid #f1dce2;
          border-radius: 9px;
          color: #a92d52;
        }

        .total-users span {
          display: block;
          color: #9b888f;
          font-size: 7px;
        }

        .total-users strong {
          display: block;
          margin-top: 2px;
          color: #3f2931;
          font-size: 14px;
        }

        .tabs {
          display: flex;
          gap: 4px;
          border-bottom: 1px solid #eadfe2;
          margin-bottom: 15px;
          overflow-x: auto;
        }

        .tab {
          flex-shrink: 0;
          border: none;
          background: transparent;
          color: #8f7b83;
          padding: 10px 13px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          font-size: 8px;
          font-weight: 700;
          cursor: pointer;
          border-bottom: 2px solid transparent;
        }

        .tab span {
          min-width: 18px;
          height: 18px;
          border-radius: 10px;
          background: #f2eaec;
          color: #806d75;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 7px;
        }

        .tab.active {
          color: #a92d52;
          border-bottom-color: #a92d52;
        }

        .tab.active span {
          background: #f9e9ee;
          color: #a92d52;
        }

        .search-box {
          height: 38px;
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 9px;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 0 12px;
          margin-bottom: 14px;
        }

        .search-box svg {
          color: #a8959d;
          flex-shrink: 0;
        }

        .search-box input {
          width: 100%;
          border: none;
          outline: none;
          background: transparent;
          color: #3f2931;
          font-family: inherit;
          font-size: 9px;
        }

        .search-box input::placeholder {
          color: #b2a4a9;
        }

        .table-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 11px;
          overflow: hidden;
        }

        .table-wrapper {
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          min-width: 800px;
        }

        th {
          background: #fcf8f9;
          color: #9b888f;
          text-align: left;
          font-size: 7px;
          font-weight: 800;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          padding: 12px 15px;
          border-bottom: 1px solid #eadfe2;
        }

        td {
          padding: 13px 15px;
          border-bottom: 1px solid #f3edef;
          color: #806d75;
          font-size: 8px;
        }

        tr:last-child td {
          border-bottom: none;
        }

        .user-cell {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .user-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #f9e9ee;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-size: 8px;
          font-weight: 800;
        }

        .user-cell strong {
          color: #3f2931;
          font-size: 9px;
        }

        .user-cell span {
          display: block;
          color: #9b888f;
          font-size: 7px;
          margin-top: 2px;
        }

        .email {
          color: #6f5d65;
        }

        .role-cell {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #806d75;
          white-space: nowrap;
        }

        .role-cell svg {
          color: #a92d52;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 8px;
          border-radius: 20px;
          font-size: 7px;
          font-weight: 750;
        }

        .status-badge.active {
          background: #edf8f1;
          color: #39825b;
        }

        .status-badge.inactive {
          background: #f3edef;
          color: #806d75;
        }

        .status-badge.pending {
          background: #fff6df;
          color: #9b7110;
        }

        .status-badge.rejected {
          background: #fdecec;
          color: #b33b3b;
        }

        .status-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: currentColor;
        }

        .joined {
          white-space: nowrap;
          color: #8f7b83;
        }

        .manage-cell {
          display: flex;
          justify-content: flex-start;
        }

        .manage-button {
          width: 28px;
          height: 28px;
          border: 1px solid #eadfe2;
          background: white;
          border-radius: 7px;
          color: #806d75;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .manage-button:hover {
          color: #a92d52;
          background: #fff5f7;
        }

        .status-backdrop {
          position: fixed;
          inset: 0;
          z-index: 1000;
        }

        .status-popover {
          position: fixed;
          z-index: 1001;
          width: 230px;
          box-sizing: border-box;
          padding: 6px;
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 12px;
          box-shadow: 0 12px 32px rgba(80, 40, 55, 0.18);
        }

        .status-switch {
          display: flex;
          padding: 3px;
          background: #f3edef;
          border-radius: 10px;
        }

        .status-switch button {
          flex: 1;
          padding: 8px;
          border: none;
          border-radius: 8px;
          background: transparent;
          color: #806d75;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .status-switch button.on-active {
          background: #29966a;
          color: white;
        }

        .status-switch button.on-inactive {
          background: #b33b3b;
          color: white;
        }

        .status-switch button:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .status-note {
          margin: 6px 4px 2px;
          color: #9b888f;
          font-size: 11px;
          line-height: 1.4;
        }

        .empty-state {
          padding: 50px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
          color: #a8959d;
        }

        .empty-state strong {
          color: #6f5d65;
          font-size: 10px;
        }

        .empty-state span {
          font-size: 8px;
        }

        .mobile-list {
          display: none;
        }

        @media (max-width: 850px) {

          .page-header {
            flex-direction: column;
            align-items: flex-start;
          }

        }

        @media (max-width: 700px) {

          .user-management-page {
            padding: 20px 15px;
          }

          .table-card {
            display: none;
          }

          .mobile-list {
            display: flex;
            flex-direction: column;
            gap: 10px;
          }

          .user-card {
            background: white;
            border: 1px solid #eadfe2;
            border-radius: 11px;
            padding: 15px;
          }

          .user-card-header {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 10px;
          }

          .mobile-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            margin-top: 14px;
            padding-top: 12px;
            border-top: 1px solid #f3edef;
          }

          .mobile-info span {
            display: block;
            color: #aa9aa0;
            font-size: 7px;
            margin-bottom: 4px;
          }

          .mobile-info strong {
            color: #5e4b53;
            font-size: 8px;
          }

          .mobile-manage {
            margin-top: 12px;
          }

        }

      `}</style>
    </AdminLayout>
  );
};

export default UserManagement;