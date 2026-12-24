import React, { lazy, Suspense, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Categories from "./components/Categories";
import CtaBanners from "./components/CtaBanners";
import CourseCard from "./components/CourseCard";
import HomeWelcomeCard from "./components/HomeWelcomeCard";
import CoursesTvTicker from "./components/CoursesTvTicker";
import InviteVideoSection from "./components/InviteVideoSection";
import NotificationCenter, { MAPPED_ACTIONS } from "./components/NotificationCenter";
import ToastContainer from "./components/ToastContainer";
import ShareModal from "./components/ShareModal";
import AuthWallModal from "./components/AuthWallModal";
import LiveChatWidget from "./components/LiveChatWidget";
import { getFullShareUrl } from "./utils/shareUtils";
import { updateSEOTags, resetDefaultSEO } from "./utils/seo";
import {
  seedDatabaseIfEmpty,
  dbGetCategories,
  dbGetCourses,
  dbGetVideos,
  dbGetQuizzes,
  dbGetBanners,
  dbGetUsers,
  dbSaveUser,
  dbSaveCourse,
  dbDeleteCourse,
  dbSaveCategory,
  dbDeleteCategory,
  dbSaveVideo,
  dbDeleteVideo,
  dbSaveQuiz,
  dbDeleteQuiz,
  dbSaveBanner,
  dbDeleteBanner,
  dbDeleteUser,
  dbGetNotifications,
  dbSaveNotification,
  dbMarkAllNotificationsRead,
  dbClearNotifications,
  dbGetSingleUserProfile,
  supabase,
  dbGetCourseEnrollmentCount,
  dbGetMaterials,
  dbGetAllMaterials,
  dbSaveMaterial,
  dbDeleteMaterial,
  dbSaveExamAttempt,
  dbGetPaymentMethods,
  dbGetPaymentTickets,
  dbUpdateTicketStatus,
  dbSavePaymentMethod,
  dbCheckAndExpirePremium,
  seedCatalogIfMissing,
  authGetCurrentUserProfile,
  dbSavePushToken
} from "./supabase";
import { initialCourses, initialCategories, initialVideos, initialQuizzes, initialMaterials, initialBanners, initialUsers } from "./data";
import { Course, Category, CourseVideo, Quiz, PromoBanner, UserProfile, UserProgress, PlatformNotification, DidacticMaterial, PaymentMethod, PaymentTicket, PREMIUM_SUBSCRIPTION_ID, PREMIUM_SUBSCRIPTION_PRICE, PREMIUM_SUBSCRIPTION_DAYS } from "./types";
import { ArrowUpRight, GraduationCap, Sparkles, Megaphone, User, Lock, Award, ShieldAlert, CheckCircle2, X } from "lucide-react";
import {
  getRouteForView,
  getViewForPath,
  shouldRedirectToView,
} from "./utils/routeUtils";
import LegalFooter from "./components/LegalFooter";
import InstallAppPrompt from "./components/InstallAppPrompt";

const AdminPanel = lazy(() => import("./pages/admin/AdminPanel"));
const AuthScreen = lazy(() => import("./pages/AuthScreen"));
const CommunityView = lazy(() => import("./pages/CommunityView"));
const AboutView = lazy(() => import("./pages/AboutView"));
const CoursesCatalogView = lazy(() => import("./pages/CoursesCatalogView"));
const ProfileView = lazy(() => import("./pages/ProfileView"));
const HistoryView = lazy(() => import("./pages/HistoryView"));
const CertificatesView = lazy(() => import("./pages/CertificatesView"));
const CourseDetailView = lazy(() => import("./pages/CourseDetailView"));
const HomeDashboardView = lazy(() => import("./pages/HomeDashboardView"));
const UserPaymentsView = lazy(() => import("./pages/UserPaymentsView"));
const TermsOfUseView = lazy(() => import("./pages/TermsOfUseView"));
const PrivacyPolicyView = lazy(() => import("./pages/PrivacyPolicyView"));
const CourseModal = lazy(() => import("./components/CourseModal"));
const CertificateModal = lazy(() => import("./components/CertificateModal"));
const PurchaseModal = lazy(() => import("./components/PurchaseModal"));

function PageLoader() {
  return (
    <div className="min-h-[45vh] flex items-center justify-center" role="status" aria-label="A carregar">
      <div className="w-10 h-10 border-4 border-teal-100 border-t-teal-600 rounded-full animate-spin" />
    </div>
  );
}

function readCachedArray<T>(key: string): T[] {
  try {
    const value = localStorage.getItem(key);
    if (!value) return [];
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function cacheArray(key: string, value: unknown[]) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quotas should not block the application.
  }
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  // Core data banks
  const [courses, setCourses] = useState<Course[]>(() =>
    readCachedArray<Course>("cursaqi_courses_v2")
  );
  const [categories, setCategories] = useState<Category[]>(() =>
    readCachedArray<Category>("cursaqi_categories_v2")
  );
  const [videos, setVideos] = useState<CourseVideo[]>(() =>
    readCachedArray<CourseVideo>("cursaqi_videos_v2")
  );
  const [quizzes, setQuizzes] = useState<Quiz[]>(() =>
    readCachedArray<Quiz>("cursaqi_quizzes_v2")
  );
  const [allMaterials, setAllMaterials] = useState<DidacticMaterial[]>(() =>
    readCachedArray<DidacticMaterial>("cursaqi_materials_v2")
  );
  const [banners, setBanners] = useState<PromoBanner[]>(() => {
    try {
      const local = localStorage.getItem("cursaqi_banners_v2");
      return local ? JSON.parse(local) : [];
    } catch {
      return [];
    }
  });
  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [isAppLoading, setIsAppLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [pushStatus, setPushStatus] = useState<
    "idle" | "enabled" | "denied" | "error"
  >("idle");

  // Payment states
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [paymentTickets, setPaymentTickets] = useState<PaymentTicket[]>([]);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [purchaseCourse, setPurchaseCourse] = useState<Course | null>(null);

  // User session state
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  // Active view constraints
  // "home" | "admin" | "auth" | "courses" | "about" | "history" | "certificates" | "profile"
  const [currentView, setCurrentView] = useState<string>("home");
  const [authScreenMode, setAuthScreenMode] = useState<"login" | "register">("login");
  const [isStudying, setIsStudying] = useState<boolean>(false);
  const [initialVideoId, setInitialVideoId] = useState<string | null>(null);
  const [courseMaterials, setCourseMaterials] = useState<DidacticMaterial[]>([]);

  // Selection filtering criteria
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // Active Certificate state to display certificate overlays
  const [activeCertificate, setActiveCertificate] = useState<{
    course: Course;
    examScore: number;
    examDate: string;
    certificateId: string;
  } | null>(null);

  // Cookie preference consent state
  const [cookiePreference, setCookiePreference] = useState<string | null>(null);

  // Social Share states
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareModalData, setShareModalData] = useState<{
    title: string;
    description?: string;
    url: string;
    imageUrl?: string;
  }>({
    title: "CUrsaQi",
    url: typeof window !== "undefined" ? window.location.origin : "https://www.cursaqi.org"
  });

  // Auth Wall state (mandatory account creation to view contents)
  const [isAuthWallOpen, setIsAuthWallOpen] = useState(false);
  const [pendingCourseForAuth, setPendingCourseForAuth] = useState<Course | null>(null);



  // Platform notifications state
  const [notifications, setNotifications] = useState<PlatformNotification[]>([]);
  const [isNotificationOpen, setIsNotificationOpen] = useState<boolean>(false);
  const [activeToasts, setActiveToasts] = useState<PlatformNotification[]>([]);

  // Show animated toast alert WITHOUT counting as an unread notification
  const showToast = (type: string, title?: string, message?: string) => {
    const actionMatch = MAPPED_ACTIONS.find(a => a.id === type);
    const toastItem: PlatformNotification = {
      id: "toast-" + Date.now() + "-" + Math.random().toString(36).substring(2, 7),
      type: type,
      title: title || actionMatch?.defaultTitle || "Aviso",
      message: message || actionMatch?.defaultMessage || "",
      imageUrl: actionMatch?.imageUrl || "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/com_energia.png",
      timestamp: new Date().toLocaleTimeString("pt-PT").slice(0, 5) + " • " + new Date().toLocaleDateString("pt-PT"),
      read: true // Marked as read so it NEVER counts in unread notification badge!
    };
    setActiveToasts(prev => [...prev, toastItem]);
  };

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let mounted = true;

    void import("./services/pushNotifications")
      .then(({ listenForForegroundPush }) =>
        listenForForegroundPush((payload) => {
          showToast(
            "com_energia",
            payload.title || "Nova notificação",
            payload.body || "Tem uma nova atualização na CUrsaQi."
          );
        })
      )
      .then((listener) => {
        if (mounted) unsubscribe = listener;
        else listener();
      });

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, []);

  const handleEnablePush = async () => {
    try {
      const { requestPushToken } = await import("./services/pushNotifications");
      const token = await requestPushToken();
      if (!token) {
        setPushStatus("denied");
        return;
      }

      localStorage.setItem("cursaqi_push_token", token);
      if (currentUser) {
        await dbSavePushToken(currentUser.id, token);
      }
      setPushStatus("enabled");
    } catch (error) {
      console.error("Não foi possível ativar notificações push:", error);
      setPushStatus("error");
    }
  };

  // Helper trigger for action events.
  // Action events ONLY display a visual toast and are NOT saved as unread notifications
  const triggerPlatformNotification = (type: string, title?: string, message?: string, saveToInbox: boolean = false) => {
    // 1. Always display the animated toast alert for visual feedback
    showToast(type, title, message);

    // 2. Only add to persistent notification center if explicitly requested
    if (saveToInbox) {
      const actionMatch = MAPPED_ACTIONS.find(a => a.id === type);
      const newN: PlatformNotification = {
        id: "notification-" + Date.now() + "-" + Math.random().toString(36).substring(2, 7),
        type: type,
        title: title || actionMatch?.defaultTitle || "Notificação",
        message: message || actionMatch?.defaultMessage || "",
        imageUrl: actionMatch?.imageUrl || "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/com_energia.png",
        timestamp: new Date().toLocaleTimeString("pt-PT").slice(0, 5) + " • " + new Date().toLocaleDateString("pt-PT"),
        read: false
      };

      setNotifications(prev => {
        const updated = [newN, ...prev];
        localStorage.setItem("cursaqi_notifications", JSON.stringify(updated));
        return updated;
      });

      if (currentUser) {
        dbSaveNotification(newN, currentUser.email).catch(err => {
          console.error("Error saving notification to DB:", err);
        });
      }
    }
  };

  const handleDismissToast = (id: string) => {
    setActiveToasts(prev => prev.filter(t => t.id !== id));
  };

  useEffect(() => {
    const routeView = getViewForPath(location.pathname);
    if (routeView) {
      setCurrentView(routeView);
      if (routeView === "terms") {
        updateSEOTags({
          title: "Termos de Uso",
          description: "Termos de Uso da plataforma CUrsaQi.",
          url: "https://www.cursaqi.org/termos-de-uso",
        });
      } else if (routeView === "privacy") {
        updateSEOTags({
          title: "Política de Privacidade",
          description: "Como a CUrsaQi recolhe, usa, protege e partilha dados pessoais.",
          url: "https://www.cursaqi.org/politica-de-privacidade",
        });
      }
    }
  }, [location.pathname]);

  useEffect(() => {
    if (!shouldRedirectToView(location.pathname, location.search)) return;
    const targetRoute = getRouteForView(currentView);
    if (location.pathname !== targetRoute) {
      navigate(targetRoute, { replace: true });
    }
  }, [currentView, location.pathname, location.search, navigate]);

  const handleClearNotifications = () => {
    setNotifications([]);
    localStorage.removeItem("cursaqi_notifications");
    if (currentUser) {
      dbClearNotifications(currentUser.email).catch(err => {
        console.error("Error clearing notifications from DB:", err);
      });
    }
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read: true }));
      localStorage.setItem("cursaqi_notifications", JSON.stringify(updated));
      return updated;
    });
    if (currentUser) {
      dbMarkAllNotificationsRead(currentUser.email).catch(err => {
        console.error("Error marking all read in DB:", err);
      });
    }
  };

  // --- AUTO SCROLL UP ON ROUTING/VIEW SHIFTS ---
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentView, selectedCourse?.id, activeCertificate?.certificateId, isStudying]);

  // Fetch didactic materials dynamically when course is selected or allMaterials state changes
  useEffect(() => {
    async function fetchMaterials() {
      if (selectedCourse) {
        const mats = await dbGetMaterials(selectedCourse.id);
        if (mats && mats.length > 0) {
          setCourseMaterials(mats);
        } else {
          // Fallback to in-memory allMaterials list
          setCourseMaterials(allMaterials.filter(m => m.courseId === selectedCourse.id));
        }
      } else {
        setCourseMaterials([]);
      }
    }
    fetchMaterials();
  }, [selectedCourse?.id, allMaterials]);

  // Load all states on mounting from Supabase
  useEffect(() => {
    async function loadData() {
      setLoadError("");
      try {
        // Seeding is administrative maintenance and must not delay page opening.
        void seedDatabaseIfEmpty();
        void seedCatalogIfMissing();

        // Fetch all values from Supabase DB (except users)
        const [dbCats, dbCourses, dbVids, dbQuizzes, dbBans, dbMethods, dbMats] = await Promise.all([
          dbGetCategories(),
          dbGetCourses(),
          dbGetVideos(),
          dbGetQuizzes(),
          dbGetBanners(),
          dbGetPaymentMethods().catch(() => []),
          dbGetAllMaterials().catch(() => [])
        ]);

        const coursesWithRealCounts = dbCourses || [];

        if (dbCats && dbCats.length > 0) {
          // Map categories and compute the course counts dynamically
          const countMap: Record<string, number> = {};
          coursesWithRealCounts.forEach((c) => {
            countMap[c.category] = (countMap[c.category] || 0) + 1;
          });
          const updatedCats = dbCats.map((cat) => ({
            ...cat,
            count: countMap[cat.id] || 0
          }));
          setCategories(updatedCats);
        } else {
          setCategories([]);
        }

        if (coursesWithRealCounts.length > 0) {
          setCourses(coursesWithRealCounts);
          cacheArray("cursaqi_courses_v2", coursesWithRealCounts);
        }
        if (dbVids && dbVids.length > 0) setVideos(dbVids);
        if (dbQuizzes) setQuizzes(dbQuizzes);

        if (dbMats && dbMats.length > 0) {
          setAllMaterials(dbMats);
        } else {
          setAllMaterials(initialMaterials);
        }

        if (Array.isArray(dbBans)) {
          setBanners(dbBans);
          localStorage.setItem("cursaqi_banners_v2", JSON.stringify(dbBans));
        }
        if (dbMethods) setPaymentMethods(dbMethods);

        cacheArray("cursaqi_categories_v2", dbCats);
        cacheArray("cursaqi_videos_v2", dbVids);
        cacheArray("cursaqi_quizzes_v2", dbQuizzes);
        cacheArray("cursaqi_materials_v2", dbMats);

        // Enrollment counts are secondary and update without blocking the page.
        void Promise.all(
          dbCourses.map(async (course) => ({
            ...course,
            enrolledStudentsCount: await dbGetCourseEnrollmentCount(course.id),
          }))
        ).then((coursesWithCounts) => {
          setCourses(coursesWithCounts);
          cacheArray("cursaqi_courses_v2", coursesWithCounts);
        });

        setIsAppLoading(false);

        // Current active session synced with Supabase Auth and DB profile
        const authProfile = await authGetCurrentUserProfile();
        const storedSession = localStorage.getItem("cursaqi_session_v2");
        if (authProfile || storedSession) {
          try {
            const parsed = storedSession ? JSON.parse(storedSession) : null;
            const freshUser =
              authProfile ||
              (parsed ? await dbGetSingleUserProfile(parsed.id) : null);
            if (freshUser) {
              const checkedUser = await dbCheckAndExpirePremium(freshUser);
              setCurrentUser(checkedUser);
              localStorage.setItem("cursaqi_session_v2", JSON.stringify(checkedUser));

              if (
                authProfile &&
                window.location.pathname === "/auth/callback"
              ) {
                setCurrentView("dashboard");
                navigate("/dashboard", { replace: true });
              }
              
              // Load user tickets
              const userTkts = await dbGetPaymentTickets(checkedUser.id).catch(() => []);
              setPaymentTickets(userTkts);

              // Lazy-load other users if admin
              if (freshUser.role === "admin") {
                const [dbUsers, allTickets] = await Promise.all([
                  dbGetUsers(),
                  dbGetPaymentTickets().catch(() => [])
                ]);
                setAdminUsers(dbUsers);
                setPaymentTickets(allTickets);
              }
            } else if (parsed) {
              setCurrentUser(parsed);
            }
          } catch (e) {
            console.error("Não foi possível restaurar a sessão:", e);
            setCurrentUser(null);
          }
        }

        // Check deep-linking query parameters (?course=... or ?view=...)
        if (typeof window !== "undefined") {
          const urlParams = new URLSearchParams(window.location.search);
          const courseParam = urlParams.get("course");
          const viewParam = urlParams.get("view");

          if (courseParam) {
            const matchedCourse = coursesWithRealCounts.find(c => c.id === courseParam);
            if (matchedCourse) {
              if (authProfile || storedSession) {
                setSelectedCourse(matchedCourse);
                updateSEOTags({
                  title: matchedCourse.title,
                  description: matchedCourse.description,
                  imageUrl: matchedCourse.image,
                  url: getFullShareUrl(matchedCourse.id)
                });
              } else {
                // Unauthenticated visitor arrived via shared course link: trigger auth-wall!
                setPendingCourseForAuth(matchedCourse);
                try {
                  sessionStorage.setItem("cursaqi_pending_course_id", matchedCourse.id);
                } catch (e) {}
                setIsAuthWallOpen(true);
              }
            }
          } else if (viewParam && ["courses", "about"].includes(viewParam)) {
            setCurrentView(viewParam);
          }
        }
      } catch (err) {
        console.error("Error loading data from Supabase, falling back to local defaults:", err);
        setLoadError(
          "Não foi possível carregar a plataforma. Verifique a ligação à internet."
        );
      } finally {
        setIsAppLoading(false);
      }
    }

    loadData();

    // Cookie Preference Lookups
    const storedCookiePref = localStorage.getItem("cursaqi_cookie_consent");
    if (storedCookiePref) {
      setCookiePreference(storedCookiePref);
    }

    // Load notifications from local storage or populate with initial com_energia
    const storedNotifications = localStorage.getItem("cursaqi_notifications");
    if (storedNotifications) {
      try {
        setNotifications(JSON.parse(storedNotifications));
      } catch (e) {
        setNotifications([]);
      }
    } else {
      // Create initial com_energia welcoming notification
      const initialNotice: PlatformNotification = {
        id: "notify-initial-energy",
        type: "com_energia",
        title: "Conexão Ativada com Sucesso!",
        message: "Ficamos muito felizes de ter você de volta estudando hoje. Aproveite a energia alta para concluir as metas pendentes!",
        imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/com_energia.png",
        timestamp: new Date().toLocaleTimeString("pt-PT").slice(0, 5) + " • " + new Date().toLocaleDateString("pt-PT"),
        read: false
      };
      setNotifications([initialNotice]);
      localStorage.setItem("cursaqi_notifications", JSON.stringify([initialNotice]));
    }
  }, [loadAttempt, navigate]);

  // Sync notifications with Supabase DB on user change
  useEffect(() => {
    async function syncDbNotifications() {
      if (currentUser) {
        try {
          const dbNotifs = await dbGetNotifications(currentUser.email);
          if (dbNotifs && dbNotifs.length > 0) {
            setNotifications(dbNotifs);
            localStorage.setItem("cursaqi_notifications", JSON.stringify(dbNotifs));
          } else {
            // Generate initial welcome notification for this student and save it to the DB
            const initialNotice: PlatformNotification = {
              id: "notify-welcome-" + currentUser.id,
              type: "com_energia",
              title: "Conexão Ativada com Sucesso!",
              message: "Ficamos muito felizes de ter você de volta estudando hoje. Aproveite a energia alta para concluir as metas pendentes!",
              imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/com_energia.png",
              timestamp: new Date().toLocaleTimeString("pt-PT").slice(0, 5) + " • " + new Date().toLocaleDateString("pt-PT"),
              read: false
            };
            setNotifications([initialNotice]);
            localStorage.setItem("cursaqi_notifications", JSON.stringify([initialNotice]));
            await dbSaveNotification(initialNotice, currentUser.email);
          }
        } catch (err) {
          console.error("Failed to load notifications from database:", err);
        }
      }
    }

    syncDbNotifications();
  }, [currentUser?.email]);

  // Cookie response handlers
  const handleAcceptCookies = () => {
    localStorage.setItem("cursaqi_cookie_consent", "accepted");
    setCookiePreference("accepted");
  };

  const handleDeclineCookies = () => {
    localStorage.setItem("cursaqi_cookie_consent", "declined");
    setCookiePreference("declined");
  };

  // Sync users to localStorage, Supabase and keep current session mirrored
  const syncCurrentUser = async (updatedMe: UserProfile) => {
    setCurrentUser(updatedMe);
    localStorage.setItem("cursaqi_session_v2", JSON.stringify(updatedMe));
    await dbSaveUser(updatedMe);
    
    // Sync with admin user management list if current logged in user is admin
    if (currentUser?.role === "admin") {
      setAdminUsers(prev => prev.map(u => u.id === updatedMe.id ? updatedMe : u));
    }
  };

  // Sync courses to storage and adjust counts
  const saveCoursesToStorage = (updatedList: Course[]) => {
    setCourses(updatedList);
    localStorage.setItem("cursaqi_courses_v2", JSON.stringify(updatedList));

    // Dynamic scale categories based on entries
    const countMap: Record<string, number> = {};
    updatedList.forEach((c) => {
      const catId = c.category;
      countMap[catId] = (countMap[catId] || 0) + 1;
    });

    const updatedCategories = categories.map((cat) => ({
      ...cat,
      count: countMap[cat.id] || 0,
    }));
    setCategories(updatedCategories);
  };

  // --- LOGOUT DISPATCH ---
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    localStorage.removeItem("cursaqi_session_v2");
    setPaymentTickets([]);
    setSelectedCourse(null);
    setIsStudying(false);
    resetDefaultSEO();
    if (typeof window !== "undefined") {
      window.history.pushState(null, "", window.location.pathname);
    }
    setCurrentView("home");
  };

  // --- LOGIN SUCCESS ---
  const handleLoginSuccess = async (user: UserProfile) => {
    const checkedUser = await dbCheckAndExpirePremium(user);
    setCurrentUser(checkedUser);
    localStorage.setItem("cursaqi_session_v2", JSON.stringify(checkedUser));

    // Re-fetch payment methods now that user is authenticated (RLS requires auth)
    const freshMethods = await dbGetPaymentMethods().catch(() => []);
    if (freshMethods.length > 0) setPaymentMethods(freshMethods);

    // Check if user was trying to access a course before logging in (Auth-Wall)
    let pendingId = pendingCourseForAuth?.id;
    if (!pendingId) {
      try {
        pendingId = sessionStorage.getItem("cursaqi_pending_course_id") || undefined;
      } catch (e) {}
    }
    const targetCourse = pendingId ? courses.find(c => c.id === pendingId) : null;

    if (targetCourse) {
      setSelectedCourse(targetCourse);
      setIsStudying(false);
      setPendingCourseForAuth(null);
      try {
        sessionStorage.removeItem("cursaqi_pending_course_id");
      } catch (e) {}
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", `?course=${encodeURIComponent(targetCourse.id)}`);
      }
      updateSEOTags({
        title: targetCourse.title,
        description: targetCourse.description,
        imageUrl: targetCourse.image,
        url: getFullShareUrl(targetCourse.id)
      });
      const userTkts = await dbGetPaymentTickets(checkedUser.id).catch(() => []);
      setPaymentTickets(userTkts);
    } else if (checkedUser.role === "admin") {
      setCurrentView("admin");
      const [dbUsers, allTickets] = await Promise.all([
        dbGetUsers(),
        dbGetPaymentTickets().catch(() => [])
      ]);
      setAdminUsers(dbUsers);
      setPaymentTickets(allTickets);
    } else {
      setCurrentView("dashboard");
      const userTkts = await dbGetPaymentTickets(checkedUser.id).catch(() => []);
      setPaymentTickets(userTkts);
    }
  };

  // --- REGISTER SUCCESS ---
  const handleRegisterSuccess = (newUser: UserProfile) => {
    if (currentUser?.role === "admin") {
      setAdminUsers(prev => [...prev, newUser]);
    }
    setPaymentTickets([]);
  };

  // --- SOCIAL SHARING TRIGGERS ---
  const handleShareSite = () => {
    setShareModalData({
      title: "CUrsaQi - Cursos Online de Informática com Aldo Valige",
      description: "Plataforma de cursos gratuitos e à venda na área de Informática, programação e redes criada pelo Formador Aldo Valige para quem quer aprender.",
      url: getFullShareUrl(),
      imageUrl: "https://ik.imagekit.io/mdsiwq57o/CursaQI/Logotipo.png"
    });
    setIsShareModalOpen(true);
  };

  const handleShareCourse = (course: Course) => {
    setShareModalData({
      title: `${course.title} | CUrsaQi`,
      description: `Confira o curso "${course.title}" com o formador ${course.instructorName} na plataforma CUrsaQi!`,
      url: getFullShareUrl(course.id),
      imageUrl: course.image
    });
    setIsShareModalOpen(true);
  };

  // --- COURSE OPENING WITH AUTH-WALL RESTRICTION ---
  // Requisito: "mas que utilizadores sem conta tenha que obrigatoriamente criar conta para ver os conteudos"
  const handleOpenCourse = (course: Course) => {
    if (!currentUser) {
      setPendingCourseForAuth(course);
      try {
        sessionStorage.setItem("cursaqi_pending_course_id", course.id);
      } catch (e) {}
      setIsAuthWallOpen(true);
      return;
    }

    setSelectedCourse(course);
    setIsStudying(false);
    if (typeof window !== "undefined") {
      window.history.pushState(null, "", `?course=${encodeURIComponent(course.id)}`);
    }
    updateSEOTags({
      title: course.title,
      description: course.description,
      imageUrl: course.image,
      url: getFullShareUrl(course.id)
    });
  };

  const handleCloseCourse = () => {
    setSelectedCourse(null);
    setIsStudying(false);
    if (typeof window !== "undefined") {
      window.history.pushState(null, "", window.location.pathname);
    }
    resetDefaultSEO();
  };

  // Popstate hook to support browser forward and back buttons
  useEffect(() => {
    const handlePopState = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const courseParam = urlParams.get("course");
      if (courseParam) {
        const found = courses.find(c => c.id === courseParam);
        if (found) {
          if (currentUser) {
            setSelectedCourse(found);
            setIsStudying(false);
          } else {
            setPendingCourseForAuth(found);
            setIsAuthWallOpen(true);
          }
          return;
        }
      }
      setSelectedCourse(null);
      setIsStudying(false);
      resetDefaultSEO();
      const viewParam = urlParams.get("view");
      if (viewParam) {
        setCurrentView(viewParam);
      } else {
        setCurrentView("home");
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [courses, currentUser]);

  // --- MATRICULA FLOW ---
  const handleEnrollCourse = (courseId: string) => {
    if (!currentUser) return;

    // Check if already enrolled
    const exists = currentUser.enrolledCourseProgress?.some(p => p.courseId === courseId);
    if (exists) return;

    // Increment local state count for this course in real-time
    setCourses(prev => prev.map(c => {
      if (c.id === courseId) {
        return { ...c, enrolledStudentsCount: (c.enrolledStudentsCount || 0) + 1 };
      }
      return c;
    }));

    const newProgress: UserProgress = {
      courseId: courseId,
      progress: 0,
      currentLessonIndex: 0,
      completedQuizzes: [],
    };

    const updatedMe: UserProfile = {
      ...currentUser,
      enrolledCourseProgress: [...(currentUser.enrolledCourseProgress || []), newProgress],
    };

    syncCurrentUser(updatedMe);
    
    // Trigger "determinado" notification upon enrolling into a new module
    triggerPlatformNotification("determinado");

    // Force modal update state
    if (selectedCourse?.id === courseId) {
      setSelectedCourse({ ...selectedCourse });
    }
  };

  // --- ANSWER QUIZ & TRIGGER PROGRESS UPGRADE ---
  const handleSaveQuizResult = (
    courseId: string, 
    quizId: string, 
    isCorrect: boolean,
    selectedOptionText?: string,
    questionText?: string
  ) => {
    if (!currentUser) return;

    // Course info
    const foundCourse = courses.find(c => c.id === courseId);
    const courseTitle = foundCourse?.title || "Curso CUrsaQi";

    // Quiz info
    const foundQuiz = quizzes.find(q => q.id === quizId);
    const qText = questionText || foundQuiz?.question || "Pergunta de fixação";
    const optText = selectedOptionText || (foundQuiz && foundQuiz.options ? foundQuiz.options[foundQuiz.correctIndex] : (isCorrect ? "Opção Correta" : "Opção Incorreta"));

    // Find or create progress entry
    const currentProgressList = currentUser.enrolledCourseProgress ? [...currentUser.enrolledCourseProgress] : [];
    let entryIndex = currentProgressList.findIndex(p => p.courseId === courseId);

    if (entryIndex === -1) {
      const newProg: UserProgress = {
        courseId,
        progress: 0,
        currentLessonIndex: 0,
        completedQuizzes: [],
      };
      currentProgressList.push(newProg);
      entryIndex = currentProgressList.length - 1;
    }

    const prevProgress = currentProgressList[entryIndex];
    const prevCompleted = prevProgress.completedQuizzes || [];
    let updatedAnswers = prevCompleted;

    if (isCorrect && !prevCompleted.includes(quizId)) {
      updatedAnswers = [...prevCompleted, quizId];
    }

    // Calculate next progress percent
    const courseQuizzesCount = quizzes.filter(q => q.courseId === courseId && q.type !== "exam").length || 1;
    const computedProgress = Math.min(100, Math.round((updatedAnswers.length / courseQuizzesCount) * 100));

    const updatedProgress: UserProgress = {
      ...prevProgress,
      completedQuizzes: updatedAnswers,
      progress: Math.max(prevProgress.progress, computedProgress),
    };

    currentProgressList[entryIndex] = updatedProgress;

    // Record quiz answer in quizAnswersTrack (both correct and incorrect answers)
    const prevTrack = currentUser.quizAnswersTrack || {};
    const updatedTrack = {
      ...prevTrack,
      [quizId]: {
        isCorrect,
        selectedOption: optText,
        questionText: qText,
        date: new Date().toLocaleDateString("pt-PT") + " " + new Date().toLocaleTimeString("pt-PT").slice(0, 5),
        courseTitle,
      }
    };

    const updatedMe: UserProfile = {
      ...currentUser,
      enrolledCourseProgress: currentProgressList,
      quizAnswersTrack: updatedTrack,
    };

    syncCurrentUser(updatedMe);
  };

  // --- SAVE FINAL EXAM RESULT AND GENERATE CERTIFICATE ---
  const handleSaveExamResult = (courseId: string, score: number, date: string, certificateId: string) => {
    if (!currentUser) return;

    const entryIndex = currentUser.enrolledCourseProgress?.findIndex(p => p.courseId === courseId);
    if (entryIndex === -1 || entryIndex === undefined) return;

    const currentProgressList = [...currentUser.enrolledCourseProgress];
    const prevProgress = currentProgressList[entryIndex];

    const updatedProgress: UserProgress = {
      ...prevProgress,
      examScore: score,
      examDate: date,
      certificateId: score >= 80 ? certificateId : prevProgress.certificateId,
    };

    currentProgressList[entryIndex] = updatedProgress;

    const updatedMe: UserProfile = {
      ...currentUser,
      enrolledCourseProgress: currentProgressList,
    };

    syncCurrentUser(updatedMe);

    // Persist attempt to Supabase exam_attempts table
    dbSaveExamAttempt({
      id: crypto.randomUUID(),
      userId: currentUser.id,
      courseId,
      score,
      passed: score >= 80,
      certificateId: score >= 80 ? certificateId : undefined,
      attemptedAt: new Date().toISOString()
    }).catch((err) => console.warn("Could not record exam attempt in Supabase:", err));

    // Only celebrate with a toast when the student passes the final exam
    if (score >= 80) {
      triggerPlatformNotification("orgulhoso");
    }

    // If modal is active and has corresponding details, refresh selectedCourse representation
    if (selectedCourse?.id === courseId) {
      setSelectedCourse({ ...selectedCourse });
    }
  };

  // --- FAVORITING (WISHLIST) COHESIVE WITH PROFILE OR GENERAL GUEST ---
  const handleToggleWishlist = (courseId: string) => {
    if (!currentUser) {
      // Non logged in user goes to login portal to prompt custom dashboard setup
      setCurrentView("auth");
      return;
    }

    const isFav = currentUser.favorites?.includes(courseId);
    let nextFavs = currentUser.favorites || [];

    if (isFav) {
      nextFavs = nextFavs.filter(id => id !== courseId);
    } else {
      nextFavs = [...nextFavs, courseId];
    }

    const updatedMe: UserProfile = { ...currentUser, favorites: nextFavs };
    syncCurrentUser(updatedMe);

    if (selectedCourse?.id === courseId) {
      setSelectedCourse({ ...selectedCourse });
    }
  };

  const handleSubscribePremium = () => {
    if (!currentUser) return;
    const mockPremiumCourse: Course = {
      id: PREMIUM_SUBSCRIPTION_ID,
      title: "Assinatura Estudantil Premium (90 dias)",
      category: "Assinatura",
      tag: "PREMIUM",
      lessonsCount: 0,
      price: PREMIUM_SUBSCRIPTION_PRICE,
      instructorName: "CUrsaQi",
      image: "https://ik.imagekit.io/mdsiwq57o/CursaQI/accoes/confiante.png",
      description: "Acesso total a todos os vídeos, cursos gratuitos e pagos, materiais didáticos e bónus extras por 90 dias.",
      enrolledStudentsCount: 0,
      rating: 5,
      skillsCovered: ["Todos os Cursos", "Todos os Materiais", "Bónus Extras"]
    };
    setPurchaseCourse(mockPremiumCourse);
    setIsPurchaseModalOpen(true);
  };

  // --- WATCH VIDEO TIMELINE LOGGER ---
  const handleWatchVideo = (courseId: string, videoId: string) => {
    if (!currentUser) return;
    const course = courses.find((c) => c.id === courseId);
    const video = videos.find((v) => v.id === videoId);
    if (!course || !video) return;

    // Check if duplicate watched
    const hasAlreadyWatched = currentUser.watchedVideos?.[videoId] !== undefined;
    if (hasAlreadyWatched) return;

    const trackEntry = {
      date: new Date().toLocaleDateString("pt-PT") + " " + new Date().toLocaleTimeString("pt-PT").slice(0, 5),
      videoTitle: video.title,
      courseTitle: course.title,
    };

    const updatedMe: UserProfile = {
      ...currentUser,
      watchedVideos: {
        ...(currentUser.watchedVideos || {}),
        [videoId]: trackEntry,
      },
    };

    syncCurrentUser(updatedMe);
  };

  // --- ADMIN CORE DIRECT ACTION MODS ---
  // Categories
  const handleAddCategory = async (newCat: Category) => {
    const nextCats = [...categories, newCat];
    await dbSaveCategory(newCat);
    setCategories(nextCats);
  };

  const handleDeleteCategory = async (catId: string) => {
    await dbDeleteCategory(catId);
    setCategories(categories.filter(c => c.id !== catId));
  };

  // Videos
  const handleAddVideo = async (newV: CourseVideo) => {
    const nextVids = [...videos, newV];
    await dbSaveVideo(newV);
    setVideos(nextVids);
    localStorage.setItem("cursaqi_videos_v2", JSON.stringify(nextVids));
  };

  const handleDeleteVideo = async (vId: string) => {
    const nextVids = videos.filter(v => v.id !== vId);
    await dbDeleteVideo(vId);
    setVideos(nextVids);
    localStorage.setItem("cursaqi_videos_v2", JSON.stringify(nextVids));
  };

  const handleUpdateVideo = async (updatedV: CourseVideo) => {
    const nextVids = videos.map(v => v.id === updatedV.id ? updatedV : v);
    await dbSaveVideo(updatedV);
    setVideos(nextVids);
    localStorage.setItem("cursaqi_videos_v2", JSON.stringify(nextVids));
  };

  // Quizzes CRUD
  const handleAddQuiz = async (newQ: Quiz) => {
    const nextQuizzes = [newQ, ...quizzes];
    await dbSaveQuiz(newQ);
    setQuizzes(nextQuizzes);
    localStorage.setItem("cursaqi_quizzes_v2", JSON.stringify(nextQuizzes));
  };

  const handleUpdateQuiz = async (updatedQ: Quiz) => {
    const nextQuizzes = quizzes.map(q => q.id === updatedQ.id ? updatedQ : q);
    await dbSaveQuiz(updatedQ);
    setQuizzes(nextQuizzes);
    localStorage.setItem("cursaqi_quizzes_v2", JSON.stringify(nextQuizzes));
  };

  const handleDeleteQuiz = async (qId: string) => {
    const nextQuizzes = quizzes.filter(q => q.id !== qId);
    await dbDeleteQuiz(qId);
    setQuizzes(nextQuizzes);
    localStorage.setItem("cursaqi_quizzes_v2", JSON.stringify(nextQuizzes));
  };

  // Didactic Materials CRUD
  const handleAddMaterial = async (newM: DidacticMaterial) => {
    const nextMats = [newM, ...allMaterials];
    await dbSaveMaterial(newM);
    setAllMaterials(nextMats);
    localStorage.setItem("cursaqi_materials_v2", JSON.stringify(nextMats));
  };

  const handleUpdateMaterial = async (updatedM: DidacticMaterial) => {
    const nextMats = allMaterials.map(m => m.id === updatedM.id ? updatedM : m);
    await dbSaveMaterial(updatedM);
    setAllMaterials(nextMats);
    localStorage.setItem("cursaqi_materials_v2", JSON.stringify(nextMats));
  };

  const handleDeleteMaterial = async (mId: string) => {
    const nextMats = allMaterials.filter(m => m.id !== mId);
    await dbDeleteMaterial(mId);
    setAllMaterials(nextMats);
    localStorage.setItem("cursaqi_materials_v2", JSON.stringify(nextMats));
  };

  // Banners
  const handleAddBanner = async (newB: PromoBanner) => {
    const success = await dbSaveBanner(newB);
    if (!success) {
      throw new Error("Não foi possível salvar o anúncio no Supabase.");
    }
    setBanners(prev => {
      const next = [newB, ...prev.filter(b => b.id !== newB.id)];
      localStorage.setItem("cursaqi_banners_v2", JSON.stringify(next));
      return next;
    });
  };

  const handleUpdateBanner = async (updatedB: PromoBanner) => {
    const success = await dbSaveBanner(updatedB);
    if (!success) {
      throw new Error("Não foi possível atualizar o anúncio no Supabase.");
    }
    setBanners(prev => {
      const next = prev.map(b => b.id === updatedB.id ? updatedB : b);
      localStorage.setItem("cursaqi_banners_v2", JSON.stringify(next));
      return next;
    });
  };

  const handleDeleteBanner = async (bId: string) => {
    await dbDeleteBanner(bId);
    setBanners(prev => {
      const next = prev.filter(b => b.id !== bId);
      localStorage.setItem("cursaqi_banners_v2", JSON.stringify(next));
      return next;
    });
  };

  // Student list moderators
  const handleUpdateUserProfile = async (updatedProfile: UserProfile) => {
    setAdminUsers(prev => prev.map(u => u.id === updatedProfile.id ? updatedProfile : u));
    await dbSaveUser(updatedProfile);
    if (currentUser && updatedProfile.id === currentUser.id) {
      setCurrentUser(updatedProfile);
      localStorage.setItem("cursaqi_session_v2", JSON.stringify(updatedProfile));
    }
  };

  const handleDeleteUser = async (userId: string) => {
    setAdminUsers(prev => prev.filter(u => u.id !== userId));
    await dbDeleteUser(userId);
  };

  // --- TICKET UPDATE DISPATCH ---
  const handleUpdateTicketStatus = async (
    ticketId: string,
    status: "APPROVED" | "REJECTED" | "UNDER_REVIEW",
    adminNotes: string
  ) => {
    if (!currentUser) return;
    const success = await dbUpdateTicketStatus(ticketId, status, adminNotes, currentUser.id);
    if (success) {
      // Reload admin and user tickets
      const allTkts = await dbGetPaymentTickets().catch(() => []);
      setPaymentTickets(allTkts);
      
      // Sync fresh user data to reflect enrollment if approved
      const updatedTicket = allTkts.find(t => t.id === ticketId);
      if (updatedTicket && status === "APPROVED" && currentUser.id === updatedTicket.userId) {
        const freshUser = await dbGetSingleUserProfile(currentUser.id);
        if (freshUser) {
          syncCurrentUser(freshUser);
        }
      } else if (updatedTicket && status === "APPROVED") {
        // If it was another student, update their profile in the admin users list
        const freshStudent = await dbGetSingleUserProfile(updatedTicket.userId);
        if (freshStudent) {
          setAdminUsers(prev => prev.map(u => u.id === freshStudent.id ? freshStudent : u));
        }
      }
      
      // Update courses with new enrollment count
      const dbCourses = await dbGetCourses();
      const coursesWithRealCounts = dbCourses ? await Promise.all(
        dbCourses.map(async (course) => {
          const count = await dbGetCourseEnrollmentCount(course.id);
          return { ...course, enrolledStudentsCount: count };
        })
      ) : [];
      setCourses(coursesWithRealCounts);
      
      // Trigger platform notification to show toast
      triggerPlatformNotification("com_energia", "Estado de Ticket Atualizado", `O ticket foi marcado como ${status}.`);
    } else {
      alert("Não foi possível atualizar o ticket.");
    }
  };

  // --- SAVE PAYMENT METHOD DISPATCH ---
  const handleSavePaymentMethod = async (method: PaymentMethod) => {
    const success = await dbSavePaymentMethod(method);
    if (success) {
      const methods = await dbGetPaymentMethods();
      setPaymentMethods(methods);
      triggerPlatformNotification("com_energia", "Configurações Salvas", "Canal de pagamento salvo com sucesso.");
    } else {
      alert("Não foi possível salvar o método de pagamento.");
    }
  };

  // Standard filtering parameters
  const filteredCourses = courses.filter((c) => {
    if (selectedCategoryId && c.category !== selectedCategoryId) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const titleMatch = c.title.toLowerCase().includes(q);
      const instructorMatch = c.instructorName.toLowerCase().includes(q);
      const tagMatch = c.tag.toLowerCase().includes(q);
      const descriptionMatch = c.description.toLowerCase().includes(q);
      const skillMatch = c.skillsCovered.some((skill) => skill.toLowerCase().includes(q));
      return titleMatch || instructorMatch || tagMatch || descriptionMatch || skillMatch;
    }
    return true;
  });

  const handleScrollToCourses = () => {
    const elt = document.getElementById("popular-courses-anchor");
    if (elt) {
      elt.scrollIntoView({ behavior: "smooth" });
    }
  };

  // O menu lateral (Sidebar) só deve aparecer se e quando o visitante fizer o cadastro e/ou login na plataforma:
  const showSidebar = Boolean(currentUser) && currentView !== "auth";
  const isPublicVisitor = !currentUser && currentView !== "auth";

  if (isAppLoading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center font-sans">
        <div className="text-center space-y-4" role="status">
          <div className="w-12 h-12 border-4 border-teal-100 border-t-teal-600 rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-[#0a2540]">A preparar a plataforma...</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center px-4 font-sans">
        <div
          role="alert"
          className="max-w-md w-full bg-white border border-rose-200 rounded-2xl p-7 text-center shadow-sm"
        >
          <h1 className="font-display font-bold text-xl text-[#0a2540]">Não foi possível carregar</h1>
          <p className="text-sm text-slate-600 mt-2">{loadError}</p>
          <button
            type="button"
            onClick={() => setLoadAttempt((attempt) => attempt + 1)}
            className="mt-5 px-5 py-3 bg-[#0d9488] hover:bg-[#0f766e] text-white text-sm font-bold rounded-xl"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col lg:flex-row font-sans selection:bg-[#0d9488]/20" id="cursaqi-react-root">
      <InstallAppPrompt />
      
      {/* Menu Lateral (Sidebar) - Apenas exibido para utilizadores autenticados */}
      {showSidebar && (
        <Sidebar
          currentView={currentView}
          onViewChange={(view) => {
            handleCloseCourse();
            setActiveCertificate(null);
            
            const requiresAuth = ["history", "certificates", "profile", "payments"].includes(view);
            if (requiresAuth && !currentUser) {
              setAuthScreenMode("login");
              setCurrentView("auth");
              return;
            }

            if (view === "admin") {
              if (currentUser && currentUser.role === "admin") {
                setCurrentView("admin");
              } else {
                setAuthScreenMode("login");
                setCurrentView("auth");
              }
            } else {
              setCurrentView(view);
              if (typeof window !== "undefined") {
                window.history.pushState(null, "", view === "home" ? window.location.pathname : `?view=${encodeURIComponent(view)}`);
              }
            }
          }}
          wishlistCount={currentUser?.favorites?.length || 0}
          currentUser={currentUser}
          isAdmin={currentUser?.role === "admin"}
          onLogout={handleLogout}
          onLoginClick={() => {
            handleCloseCourse();
            setActiveCertificate(null);
            setAuthScreenMode("login");
            setCurrentView("auth");
          }}
          onRegisterClick={() => {
            handleCloseCourse();
            setActiveCertificate(null);
            setAuthScreenMode("register");
            setCurrentView("auth");
          }}
          unreadNotificationsCount={notifications.filter(n => !n.read).length}
          onNotificationToggle={() => setIsNotificationOpen(!isNotificationOpen)}
          onShareSite={handleShareSite}
        />
      )}

      {/* Main Content Area - with left margin offset on desktop ONLY when sidebar is visible */}
      <div
        className={`flex-1 flex flex-col min-w-0 justify-between min-h-screen ${
          showSidebar
            ? "pt-16 pb-44 lg:pl-72 lg:pt-0 lg:pb-24"
            : isPublicVisitor
              ? "pt-28 pb-28 md:pt-16"
              : "pb-28"
        }`}
      >

        {/* Public Top Navigation Bar (Sem menu lateral - com botões de Entrar e Criar Conta) */}
        {isPublicVisitor && (
          <header className="fixed top-0 inset-x-0 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 z-40 px-4 md:px-8 py-3 shadow-2xs" id="landing-page-topbar">
            <div className="max-w-7xl mx-auto flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                {/* Brand Logo */}
                <button 
                  onClick={() => {
                    setCurrentView("home");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group text-left min-w-0"
                >
                  <img
                    src="https://ik.imagekit.io/mdsiwq57o/CursaQI/Logotipo.png"
                    alt="CUrsaQi"
                    className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover border border-teal-500/40 group-hover:scale-105 transition-transform shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-display font-black text-base sm:text-lg tracking-tight uppercase text-slate-900 leading-none truncate">
                      CUrsaQi
                    </span>
                    <span className="text-[9px] sm:text-[9.5px] font-mono uppercase tracking-wider text-teal-600 font-semibold mt-0.5 truncate">
                      Ensino Prático de Informática
                    </span>
                  </div>
                </button>

                {/* Desktop Navigation Links */}
                <nav className="hidden md:flex items-center gap-6 text-xs font-bold uppercase tracking-wider font-sans">
                  <button 
                    onClick={() => {
                      setCurrentView("home");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${currentView === "home" ? "text-[#0d9488] bg-teal-50/80" : "text-slate-600 hover:text-[#0d9488] hover:bg-slate-50"}`}
                  >
                    Início
                  </button>
                  <button 
                    onClick={() => {
                      if (currentView !== "home") {
                        setCurrentView("home");
                        setTimeout(() => handleScrollToCourses(), 100);
                      } else {
                        handleScrollToCourses();
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg text-slate-600 hover:text-[#0d9488] hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Cursos
                  </button>
                  <button 
                    onClick={() => setCurrentView("community")}
                    className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${currentView === "community" ? "text-[#0d9488] bg-teal-50/80" : "text-slate-600 hover:text-[#0d9488] hover:bg-slate-50"}`}
                  >
                    Comunidade
                  </button>
                  <button 
                    onClick={() => setCurrentView("about")}
                    className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${currentView === "about" ? "text-[#0d9488] bg-teal-50/80" : "text-slate-600 hover:text-[#0d9488] hover:bg-slate-50"}`}
                  >
                    Sobre Nós
                  </button>
                </nav>

                {/* Auth Actions (Login & Register CTA buttons) */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      setAuthScreenMode("login");
                      setCurrentView("auth");
                    }}
                    className="px-3 sm:px-3.5 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer font-sans"
                  >
                    Entrar
                  </button>
                  <button
                    onClick={() => {
                      setAuthScreenMode("register");
                      setCurrentView("auth");
                    }}
                    className="px-3.5 sm:px-4 py-2 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold rounded-xl transition-all shadow-xs hover:shadow cursor-pointer font-sans"
                  >
                    Criar Conta
                  </button>
                </div>
              </div>

              {/* Mobile Quick Navigation Pills */}
              <nav className="flex md:hidden items-center gap-1.5 pt-2 border-t border-slate-100 overflow-x-auto no-scrollbar">
                <button
                  onClick={() => {
                    setCurrentView("home");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    currentView === "home" ? "bg-teal-50 text-[#0d9488] font-bold" : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Início
                </button>
                <button
                  onClick={() => {
                    if (currentView !== "home") {
                      setCurrentView("home");
                      setTimeout(() => handleScrollToCourses(), 100);
                    } else {
                      handleScrollToCourses();
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-slate-600 hover:bg-slate-100 whitespace-nowrap transition-colors cursor-pointer"
                >
                  Cursos Disponíveis
                </button>
                <button
                  onClick={() => setCurrentView("community")}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    currentView === "community" ? "bg-teal-50 text-[#0d9488] font-bold" : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Comunidade
                </button>
                <button
                  onClick={() => setCurrentView("about")}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    currentView === "about" ? "bg-teal-50 text-[#0d9488] font-bold" : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Sobre Nós
                </button>
              </nav>
            </div>
          </header>
        )}

        {/* TV News Ticker Slide: Rodapé de TV passando cursos em tempo real na landing page */}
        {isPublicVisitor && (currentView === "home" || currentView === "dashboard") && !selectedCourse && !activeCertificate && !isStudying && (
          <CoursesTvTicker
            courses={courses}
            onCourseClick={(c) => handleOpenCourse(c)}
          />
        )}

        {/* Notification drawer component with simulator */}
        <NotificationCenter
          notifications={notifications}
          onTriggerNotification={triggerPlatformNotification}
          onClearNotifications={handleClearNotifications}
          onMarkAllRead={handleMarkAllNotificationsRead}
          isOpen={isNotificationOpen}
          onClose={() => setIsNotificationOpen(false)}
          onEnablePush={handleEnablePush}
          pushStatus={pushStatus}
        />

        {/* Animated Toasts Container rendering */}
        <ToastContainer
          toasts={activeToasts}
          onDismissToast={handleDismissToast}
        />

      {/* Primary Context Navigation view Switcher */}
      <Suspense fallback={<PageLoader />}>
      {activeCertificate ? (
        <main className="flex-1" id="main-certificate-viewer">
          <CertificateModal
            course={activeCertificate.course}
            user={currentUser!}
            examScore={activeCertificate.examScore}
            examDate={activeCertificate.examDate}
            certificateId={activeCertificate.certificateId}
            onClose={() => setActiveCertificate(null)}
          />
        </main>
      ) : isStudying && selectedCourse ? (
        <main className="flex-1" id="main-course-study-modal-overlay">
          <CourseModal
            course={selectedCourse}
            onClose={() => {
              setIsStudying(false);
              setInitialVideoId(null);
            }}
            isWishlisted={!!currentUser?.favorites?.includes(selectedCourse.id)}
            onToggleWishlist={handleToggleWishlist}
            currentUser={currentUser}
            onTriggerAuth={() => {
              setIsStudying(false);
              setSelectedCourse(null);
              setAuthScreenMode("login");
              setCurrentView("auth");
            }}
            onEnrollCourse={handleEnrollCourse}
            quizzes={quizzes}
            courseVideos={videos}
            onSaveQuizResult={handleSaveQuizResult}
            onSaveExamResult={handleSaveExamResult}
            onViewCertificate={(course, score, date, certId) => {
              setIsStudying(false);
              setActiveCertificate({ course, examScore: score, examDate: date, certificateId: certId });
            }}
            onWatchVideo={handleWatchVideo}
            initialVideoId={initialVideoId}
            paymentTickets={paymentTickets}
          />
        </main>
      ) : selectedCourse ? (
        <main className="flex-1" id="main-course-details-standalone">
          <CourseDetailView
            course={selectedCourse}
            videos={videos}
            currentUser={currentUser}
            onEnroll={handleEnrollCourse}
            onGoBack={handleCloseCourse}
            isEnrolled={
              currentUser?.planType === "pago" ||
              !!currentUser?.enrolledCourseProgress?.some((p) => p.courseId === selectedCourse.id) ||
              paymentTickets.some((t) => t.courseId === selectedCourse.id && t.userId === currentUser?.id && t.status === "APPROVED")
            }
            onOpenStudyModal={(videoId) => {
              setInitialVideoId(videoId || null);
              setIsStudying(true);
            }}
            onLoginTrigger={() => {
              setAuthScreenMode("login");
              setCurrentView("auth");
            }}
            onTriggerNotification={triggerPlatformNotification}
            materials={courseMaterials}
            paymentTickets={paymentTickets}
            onBuy={(c) => {
              setPurchaseCourse(c);
              setIsPurchaseModalOpen(true);
            }}
            onShare={handleShareCourse}
          />
        </main>
      ) : currentView === "auth" ? (
        <main className="flex-1" id="main-auth-portal">
          <AuthScreen
            onLoginSuccess={handleLoginSuccess}
            onRegisterSuccess={handleRegisterSuccess}
            onCancel={() => {
              handleCloseCourse();
              setPendingCourseForAuth(null);
              try {
                sessionStorage.removeItem("cursaqi_pending_course_id");
              } catch (e) {}
              setCurrentView("home");
            }}
            initialMode={authScreenMode}
          />
        </main>
      ) : currentView === "about" ? (
        <main className="flex-1" id="main-about">
          <AboutView
            courses={courses}
            videos={videos}
            categories={categories}
            materials={allMaterials}
          />
        </main>
      ) : currentView === "community" ? (
        <main className="flex-1" id="main-community">
          <CommunityView
            currentUser={currentUser}
            onRequireAuth={() => {
              setAuthScreenMode("login");
              setCurrentView("auth");
            }}
          />
        </main>
      ) : currentView === "terms" ? (
        <Suspense fallback={<PageLoader />}>
          <TermsOfUseView />
        </Suspense>
      ) : currentView === "privacy" ? (
        <Suspense fallback={<PageLoader />}>
          <PrivacyPolicyView />
        </Suspense>
      ) : currentView === "courses" ? (
        <main className="flex-1" id="main-courses-catalog">
          <CoursesCatalogView
            courses={courses}
            categories={categories}
            videos={videos}
            onViewCourseDetails={handleOpenCourse}
            favorites={currentUser?.favorites || []}
            onToggleWishlist={handleToggleWishlist}
            onShareCourse={handleShareCourse}
          />
        </main>
      ) : currentView === "history" && currentUser ? (
        <main className="flex-1" id="main-history">
          <HistoryView user={currentUser} />
        </main>
      ) : currentView === "certificates" && currentUser ? (
        <main className="flex-1" id="main-certificates">
          <CertificatesView
            user={currentUser}
            courses={courses}
            onViewCertificate={(course, score, date, certId) => {
              setActiveCertificate({ course, examScore: score, examDate: date, certificateId: certId });
            }}
          />
        </main>
      ) : currentView === "payments" && currentUser ? (
        <main className="flex-1" id="main-payments">
          <UserPaymentsView
            currentUser={currentUser}
            courses={courses}
          />
        </main>
      ) : currentView === "profile" && currentUser ? (
        <main className="flex-1" id="main-profile">
          <ProfileView
            user={currentUser}
            onUpdateProfile={(updated) => {
              syncCurrentUser(updated);
            }}
            onLogout={handleLogout}
            onSubscribePremium={handleSubscribePremium}
          />
        </main>
      ) : currentView === "admin" && currentUser?.role === "admin" ? (
        <main className="flex-1" id="main-admin-panel">
          <AdminPanel
            courses={courses}
            categories={categories}
            videos={videos}
            quizzes={quizzes}
            materials={allMaterials}
            banners={banners}
            users={adminUsers}
            onAddCourse={async (newC) => {
              const next = [newC, ...courses];
              await dbSaveCourse(newC);
              saveCoursesToStorage(next);
            }}
            onUpdateCourse={async (updatedC) => {
              const next = courses.map((c) => (c.id === updatedC.id ? updatedC : c));
              await dbSaveCourse(updatedC);
              saveCoursesToStorage(next);
            }}
            onDeleteCourse={async (courseId) => {
              const next = courses.filter((c) => c.id !== courseId);
              await dbDeleteCourse(courseId);
              saveCoursesToStorage(next);
            }}
            onAddCategory={handleAddCategory}
            onDeleteCategory={handleDeleteCategory}
            onAddVideo={handleAddVideo}
            onDeleteVideo={handleDeleteVideo}
            onUpdateVideo={handleUpdateVideo}
            onAddQuiz={handleAddQuiz}
            onUpdateQuiz={handleUpdateQuiz}
            onDeleteQuiz={handleDeleteQuiz}
            onAddMaterial={handleAddMaterial}
            onUpdateMaterial={handleUpdateMaterial}
            onDeleteMaterial={handleDeleteMaterial}
            onAddBanner={handleAddBanner}
            onUpdateBanner={handleUpdateBanner}
            onDeleteBanner={handleDeleteBanner}
            onUpdateUserProfile={handleUpdateUserProfile}
            onDeleteUser={handleDeleteUser}
            onClose={() => setCurrentView("home")}
            paymentMethods={paymentMethods}
            paymentTickets={paymentTickets}
            onUpdateTicketStatus={handleUpdateTicketStatus}
            onSavePaymentMethod={handleSavePaymentMethod}
            currentUser={currentUser}
          />
        </main>
      ) : (
        /* Unified Home Page Layout */
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 mt-5 mb-12" id="main-home-layout">
          <div className="flex flex-col space-y-8">
            
            {/* Invite Video Section — first card on the landing page for visitors */}
            {!currentUser && (
              <InviteVideoSection
                onRegisterClick={() => {
                  setAuthScreenMode("register");
                  setCurrentView("auth");
                }}
                onLoginClick={() => {
                  setAuthScreenMode("login");
                  setCurrentView("auth");
                }}
                onExploreCourses={handleScrollToCourses}
              />
            )}

            {/* Welcome Card */}
            <HomeWelcomeCard
              currentUser={currentUser}
              courses={courses}
              onExploreCourses={() => {
                if (currentUser) {
                  setCurrentView("courses");
                } else {
                  handleScrollToCourses();
                }
              }}
              onCourseClick={(course) => handleOpenCourse(course)}
              onContinueStudy={(course) => {
                handleOpenCourse(course);
                setIsStudying(true);
              }}
              onRegisterClick={() => {
                setAuthScreenMode("register");
                setCurrentView("auth");
              }}
              onLoginClick={() => {
                setAuthScreenMode("login");
                setCurrentView("auth");
              }}
              onNavigateToView={(view) => setCurrentView(view)}
            />

              {/* Page Content: Student Dashboard OR Visitor Explorer */}
              {currentUser ? (
                <HomeDashboardView
                  user={currentUser}
                  courses={courses}
                  videos={videos}
                  onViewCourseDetails={(c) => {
                    handleOpenCourse(c);
                  }}
                  onNavigateToView={(view) => {
                    setCurrentView(view);
                  }}
                  onOpenStudyModal={(c) => {
                    handleOpenCourse(c);
                    setIsStudying(true);
                  }}
                  onToggleWishlist={handleToggleWishlist}
                />
              ) : (
                <div className="space-y-8" id="visitor-explorer-body">
                  {/* Popular Courses Section for Guests */}
                  <section className="bg-white px-5 sm:px-8 py-8 rounded-2xl border border-slate-200 shadow-sm scroll-mt-24" id="popular-courses-anchor">
                    <div className="w-full" id="popular-courses-container">
                      
                      {/* Heading with search & layout actions */}
                      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 pb-6 mb-7" id="popular-courses-header">
                        <div className="text-left py-1" id="popular-courses-heading-wrap">
                          <h3 className="font-display text-2xl md:text-3xl font-bold text-[#0a2540] tracking-tight" id="courses-sec-title">
                            Cursos Disponíveis
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 font-sans mt-1.5" id="courses-sec-byline">
                            Escolha o tema que deseja dominar e comece a assistir às aulas práticas passo a passo.
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto" id="popular-courses-right-actions">
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Procurar curso (ex: Excel, Redes)..."
                            className="flex-1 sm:w-64 px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-sans text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:bg-white focus:border-[#0a2540] transition-all"
                          />
                          {(selectedCategoryId || searchQuery) && (
                            <button
                              onClick={() => {
                                setSelectedCategoryId(null);
                                setSearchQuery("");
                              }}
                              className="border border-slate-200 hover:border-[#0a2540] bg-white text-slate-700 hover:text-[#0a2540] transition-colors px-4 py-2.5 text-xs font-bold rounded-xl cursor-pointer font-sans"
                              id="view-all-courses-btn"
                            >
                              Ver Todos
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Course Card Grid: 1 col on mobile, 2 cols on tablet, 3 cols on desktop */}
                      <div 
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" 
                        id="popular-courses-grid"
                      >
                        {filteredCourses.map((course) => (
                          <CourseCard
                            key={course.id}
                            course={course}
                            isWishlisted={!!currentUser?.favorites?.includes(course.id)}
                            onToggleWishlist={handleToggleWishlist}
                            onViewDetails={handleOpenCourse}
                            onShare={handleShareCourse}
                          />
                        ))}

                        {filteredCourses.length === 0 && (
                          <div className="col-span-full py-14 px-4 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-2.5" id="courses-empty-card">
                            <h4 className="font-bold text-[#0a2540] text-sm">Não encontrámos nenhum curso com esse termo</h4>
                            <p className="text-xs text-slate-500 max-w-xs mx-auto font-sans">
                              Experimente limpar a pesquisa para ver todos os cursos práticos disponíveis.
                            </p>
                            <button
                              onClick={() => {
                                setSelectedCategoryId(null);
                                setSearchQuery("");
                              }}
                              className="mt-3 px-5 py-2.5 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                            >
                              Mostrar todos os cursos
                            </button>
                          </div>
                        )}
                      </div>

                    </div>
                  </section>

                  {/* Final CTA Banner */}
                  <div className="w-full bg-[#0a2540] rounded-2xl px-6 sm:px-10 py-10 text-center space-y-4 shadow-sm border border-slate-800">
                    <h3 className="font-display font-bold text-2xl md:text-3xl text-white leading-tight">
                      Junte-se a quem já está a aprender<br className="hidden md:block" /> e a evoluir na prática.
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 font-sans max-w-md mx-auto leading-relaxed">
                      Crie a sua conta gratuita em poucos segundos e tenha acesso imediato ao seu painel de estudos.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2 max-w-md mx-auto sm:max-w-none">
                      <button
                        onClick={() => { setAuthScreenMode("register"); setCurrentView("auth"); }}
                        className="px-7 py-3.5 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-sm cursor-pointer font-sans"
                      >
                        Criar Conta Gratuita
                      </button>
                      <button
                        onClick={() => { setAuthScreenMode("login"); setCurrentView("auth"); }}
                        className="px-7 py-3.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer font-sans"
                      >
                        Iniciar Sessão
                      </button>
                    </div>
                  </div>
                </div>
              )}
          </div>
        </main>
      )}
      </Suspense>
      {isPublicVisitor && currentView === "home" && (
        <LegalFooter
          hasSidebar={false}
          hasMobileNavigation={false}
        />
      )}
      </div>

      {/* Cookie Consent Verification Banner Layout */}
      {cookiePreference === null && (
        <div 
          className="fixed bottom-0 inset-x-0 z-50 bg-[#0a2540] border-t border-slate-800 p-4 sm:p-5 text-white text-left shadow-2xl animate-fade-in font-sans"
          id="cookie-consent-banner"
        >
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-xs text-[#2dd4bf] font-bold block">
                Privacidade e Cookies
              </span>
              <p className="text-slate-300 leading-relaxed max-w-4xl">
                Utilizamos cookies essenciais para guardar a sua sessão e o seu progresso nas aulas com segurança.
              </p>
            </div>
            <div className="flex items-center gap-3 w-full lg:w-auto shrink-0 mt-1 lg:mt-0 font-bold">
              <button
                type="button"
                onClick={handleDeclineCookies}
                className="flex-1 lg:flex-none border border-slate-600 hover:border-white text-slate-200 hover:text-white py-2.5 px-4 rounded-xl text-xs transition-colors cursor-pointer"
                id="cookie-decline-btn"
              >
                Apenas essenciais
              </button>
              <button
                type="button"
                onClick={handleAcceptCookies}
                className="flex-1 lg:flex-none bg-[#0d9488] hover:bg-[#0f766e] text-white py-2.5 px-5 rounded-xl text-xs transition-colors cursor-pointer"
                id="cookie-accept-btn"
              >
                Aceitar e continuar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Purchase Modal Checkout overlay */}
      {isPurchaseModalOpen && purchaseCourse && currentUser && (
        <PurchaseModal
          course={purchaseCourse}
          currentUser={currentUser}
          paymentMethods={paymentMethods}
          onClose={() => {
            setIsPurchaseModalOpen(false);
            setPurchaseCourse(null);
          }}
          onTicketCreated={(ticket) => {
            setPaymentTickets(prev => [ticket, ...prev]);
            setIsPurchaseModalOpen(false);
            setPurchaseCourse(null);
            triggerPlatformNotification(
              "com_energia", 
              "Comprovativo Enviado", 
              "Pagamento enviado com sucesso. O seu comprovativo encontra-se em análise."
            );
          }}
        />
      )}

      {/* Social Share Dialog */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        title={shareModalData.title}
        description={shareModalData.description}
        url={shareModalData.url}
        imageUrl={shareModalData.imageUrl}
      />

      {/* Mandatory Auth-Wall Modal for guests accessing course contents */}
      <AuthWallModal
        isOpen={isAuthWallOpen}
        onClose={() => {
          setIsAuthWallOpen(false);
          setPendingCourseForAuth(null);
          try {
            sessionStorage.removeItem("cursaqi_pending_course_id");
          } catch (e) {}
        }}
        course={pendingCourseForAuth}
        onGoToRegister={() => {
          setIsAuthWallOpen(false);
          setSelectedCourse(null);
          setAuthScreenMode("register");
          setCurrentView("auth");
        }}
        onGoToLogin={() => {
          setIsAuthWallOpen(false);
          setSelectedCourse(null);
          setAuthScreenMode("login");
          setCurrentView("auth");
        }}
      />

      {/* Live Real-Time Community & Support Chat Widget with Robot Icon */}
      <LiveChatWidget
        currentUser={currentUser}
        onRequireAuth={() => {
          setAuthScreenMode("login");
          setCurrentView("auth");
        }}
      />

    </div>
  );
}
