
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  Search,
  Menu,
  UserRound,
  Loader2,
  X,
  Check,
  CheckCheck,
  BellRing,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { getAllPatients } from "../../services/patientService";
import axios from "axios";

const pageTitles = {
  "/": "Dashboard",
  "/patients": "Patients",
  "/patients/deleted": "Deleted Patients",
  "/admissions": "Admissions",
  "/admissions/inpatient": "Admissions",
  "/admissions/discharge": "Admissions",
  "/departments": "Departments",
  "/doctors": "Doctors",
  "/wards": "Wards",
  "/beds": "Beds",
  "/settings": "Settings",
};

const getText = (value) => {
  if (!value) return "";
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  return value.name || value.departmentName || value.wardName || "";
};

const notificationAPI = axios.create({
  baseURL: `${
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
  }/api/notifications`,
});

const formatNotificationDate = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function Navbar({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();

  const currentPage = pageTitles[location.pathname] || "JeevCare";

  const notificationRef = useRef(null);

  const [search, setSearch] = useState("");
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchError, setSearchError] = useState("");

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [markingAll, setMarkingAll] = useState(false);

  // Patient search
  useEffect(() => {
    const query = search.trim();

    if (query.length < 2) {
      setPatients([]);
      setLoading(false);
      setSearchError("");
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setSearchError("");

        const response = await getAllPatients();

        if (!cancelled) {
          setPatients(Array.isArray(response.data) ? response.data : []);
        }
      } catch {
        if (!cancelled) {
          setPatients([]);
          setSearchError("Unable to search patients. Please try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search]);

  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (query.length < 2) return [];

    return patients
      .filter((patient) => {
        const searchableFields = [
          patient.patientCode,
          patient.name,
          getText(patient.department),
          getText(patient.doctor),
          getText(patient.ward),
        ];

        return searchableFields.some((field) =>
          String(field || "").toLowerCase().includes(query)
        );
      })
      .slice(0, 6);
  }, [patients, search]);

  // Load only unread notifications
  const fetchNotifications = async () => {
    try {
      setNotificationLoading(true);
      setNotificationError("");

      const [notificationsResponse, countResponse] = await Promise.all([
        notificationAPI.get(""),
        notificationAPI.get("/unread-count"),
      ]);

      const allNotifications = Array.isArray(notificationsResponse.data)
        ? notificationsResponse.data
        : [];

      setNotifications(
        allNotifications.filter((notification) => !notification.read)
      );

      setUnreadCount(countResponse.data?.unreadCount ?? 0);
    } catch {
      setNotificationError("Unable to load notifications.");
    } finally {
      setNotificationLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000);

    return () => clearInterval(interval);
  }, []);

  // Close notification panel on outside click or Escape
  useEffect(() => {
    if (!notificationOpen) return;

    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setNotificationOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [notificationOpen]);

  const handleSelectPatient = (patient) => {
    setSearch("");
    setSearchOpen(false);

    navigate("/patients", {
      state: {
        search: patient.patientCode || patient.name,
        selectedPatientId: patient.id,
      },
    });
  };

  const handleClearSearch = () => {
    setSearch("");
    setPatients([]);
    setSearchOpen(false);
  };

  // Mark one notification as read and remove it immediately
  const handleMarkAsRead = async (notification) => {
    if (notification.read) return;

    try {
      await notificationAPI.patch(`/${notification.id}/read`);

      setNotifications((previous) =>
        previous.filter((item) => item.id !== notification.id)
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch {
      setNotificationError("Unable to mark notification as read.");
    }
  };

  // Mark all as read and clear the unread list
  const handleMarkAllAsRead = async () => {
    try {
      setMarkingAll(true);
      await notificationAPI.patch("/read-all");

      setNotifications([]);
      setUnreadCount(0);
    } catch {
      setNotificationError("Unable to mark all notifications as read.");
    } finally {
      setMarkingAll(false);
    }
  };

  const handleNotificationClick = async (notification) => {
    await handleMarkAsRead(notification);

    if (notification.relatedEntityType === "PATIENT") {
      navigate("/patients");
    } else if (notification.relatedEntityType === "ADMISSION") {
      navigate("/admissions/inpatient");
    } else if (notification.relatedEntityType === "BED") {
      navigate("/beds");
    }

    setNotificationOpen(false);
  };

  return (
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/90 px-3 backdrop-blur-md sm:px-8">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <p className="hidden text-xs text-slate-400 sm:block">
            Workspace / {currentPage}
          </p>
          <h2 className="truncate text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
            {currentPage}
          </h2>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {/* Global patient search */}
        <div className="relative hidden md:block">
          <div className="flex h-10 w-[260px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 transition focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-600/10 lg:w-[320px]">
            {loading ? (
              <Loader2 size={16} className="shrink-0 animate-spin text-teal-700" />
            ) : (
              <Search size={16} className="shrink-0 text-slate-400" />
            )}

            <input
              type="text"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Escape") handleClearSearch();
                if (event.key === "Enter" && filteredPatients.length > 0) {
                  handleSelectPatient(filteredPatients[0]);
                }
              }}
              placeholder="Search patients..."
              className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />

            {search && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {searchOpen && search.trim().length >= 2 && (
            <div className="absolute right-0 top-12 z-50 w-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl lg:w-[380px]">
              {loading ? (
                <div className="flex items-center justify-center gap-2 px-4 py-7 text-sm text-slate-500">
                  <Loader2 size={16} className="animate-spin text-teal-700" />
                  Searching patients...
                </div>
              ) : searchError ? (
                <p className="px-4 py-5 text-sm text-red-600">{searchError}</p>
              ) : filteredPatients.length > 0 ? (
                <div>
                  <p className="border-b border-slate-100 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Matching patients
                  </p>

                  {filteredPatients.map((patient) => (
                    <button
                      key={patient.id}
                      type="button"
                      onClick={() => handleSelectPatient(patient)}
                      className="flex w-full items-center gap-3 border-b border-slate-50 px-4 py-3 text-left transition last:border-0 hover:bg-teal-50"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                        <UserRound size={18} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {patient.name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {patient.patientCode || "No patient ID"}
                          {getText(patient.department)
                            ? ` · ${getText(patient.department)}`
                            : ""}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="px-4 py-7 text-center">
                  <Search size={20} className="mx-auto text-slate-300" />
                  <p className="mt-2 text-sm font-medium text-slate-700">
                    No patients found
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Try a patient ID, name, department, doctor or ward.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <button
            type="button"
            aria-label={`Notifications, ${unreadCount} unread`}
            aria-expanded={notificationOpen}
            onClick={() => {
              const nextOpen = !notificationOpen;
              setNotificationOpen(nextOpen);
              setSearchOpen(false);
              if (nextOpen) fetchNotifications();
            }}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-teal-50 hover:text-teal-700"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-teal-700 px-1 text-[10px] font-bold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {notificationOpen && (
            <div className="fixed left-3 right-3 top-[84px] z-50 mx-auto flex max-h-[min(70dvh,560px)] w-auto flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:mx-0 sm:w-[380px]">
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-100 px-3 py-3 sm:px-4 sm:py-4">
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900">
                    Notifications
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {unreadCount} unread
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllAsRead}
                      disabled={markingAll}
                      className="flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-teal-700 hover:text-teal-900 disabled:opacity-50"
                    >
                      <CheckCheck size={15} />
                      {markingAll ? "Saving..." : "Mark all read"}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setNotificationOpen(false)}
                    aria-label="Close notifications"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                {notificationLoading ? (
                  <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
                    <Loader2 size={17} className="animate-spin text-teal-700" />
                    Loading notifications...
                  </div>
                ) : notificationError ? (
                  <div className="px-4 py-8 text-center">
                    <p className="text-sm text-red-600">{notificationError}</p>
                    <button
                      type="button"
                      onClick={fetchNotifications}
                      className="mt-3 text-xs font-semibold text-teal-700"
                    >
                      Try again
                    </button>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="px-5 py-10 text-center">
                    <BellRing size={27} className="mx-auto text-slate-300" />
                    <p className="mt-3 text-sm font-semibold text-slate-700">
                      No unread notifications
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Patient and bed activity will appear here.
                    </p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className="flex gap-2 border-b border-slate-100 bg-teal-50/60 px-3 py-3 last:border-0 sm:gap-3 sm:px-4 sm:py-4"
                    >
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
                        <Bell size={16} />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleNotificationClick(notification)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="break-words text-sm font-semibold text-slate-800">
                            {notification.title}
                          </p>
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-teal-600" />
                        </div>

                        <p className="mt-1 break-words text-xs leading-5 text-slate-600">
                          {notification.message}
                        </p>

                        <p className="mt-2 text-[11px] text-slate-400">
                          {formatNotificationDate(notification.createdAt)}
                        </p>
                      </button>

                      <button
                        type="button"
                        title="Mark as read"
                        aria-label="Mark notification as read"
                        onClick={() => handleMarkAsRead(notification)}
                        className="self-center rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-teal-700"
                      >
                        <Check size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="shrink-0 border-t border-slate-100 px-4 py-3">
                <button
                  type="button"
                  onClick={fetchNotifications}
                  className="w-full text-center text-xs font-semibold text-teal-700 hover:text-teal-900"
                >
                  Refresh notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* JeevCare identity */}
        <div
          title="JeevCare Hospital Management"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-100 text-sm font-semibold text-teal-800"
        >
          JC
        </div>
      </div>
    </header>
  );
}

export default Navbar;
