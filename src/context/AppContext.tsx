import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  checkSupabaseRole,
  createCouponInSupabase,
  createPaymentTicketInSupabase,
  deleteCategoryInSupabase,
  deleteCouponInSupabase,
  deleteCourseVideoInSupabase,
  fetchCatalogFromSupabase,
  fetchAllUsersFromSupabase,
  fetchCouponsFromSupabase,
  fetchPaymentMethodsFromSupabase,
  fetchOrdersFromSupabase,
  fetchUserDataFromSupabase,
  getEffectiveCoursePrice,
  incrementCouponUseInSupabase,
  markAllNotificationsReadInSupabase,
  markNotificationReadInSupabase,
  supabase,
  syncUserRecordToSupabase,
  updateCouponActiveInSupabase,
  updatePaymentTicketStatusInSupabase,
  uploadAvatarToSupabase,
  upsertCategoryInSupabase,
  upsertCourseInSupabase,
  upsertCourseVideoInSupabase,
  type EffectiveCoursePrice,
} from '../lib/supabase';
import type {
  AppNotification,
  Certificate,
  CookiePreferences,
  Coupon,
  Course,
  CourseBundle,
  CourseReview,
  Enrollment,
  Lesson,
  OrderStatus,
  PaymentMethod,
  PaymentMethodOption,
  QuizQuestion,
  TransactionOrder,
  UserProfile,
  UserRole,
  PlatformUser,
} from '../types';

const LEGACY_STORAGE_KEYS = ['cursaqi_state_v1', 'cursaqi_state_v2'];
const COOKIE_STORAGE_KEY = 'cursaqi_cookie_consent';

interface PersistedState {
  courses: Course[];
  categories: string[];
  enrollments: Enrollment[];
  favorites: string[];
  certificates: Certificate[];
  orders: TransactionOrder[];
  coupons: Coupon[];
  reviews: CourseReview[];
  notifications: AppNotification[];
  user: UserProfile;
  isAuthenticated: boolean;
}

interface ToastMessage {
  id: string;
  message: string;
  variant: 'success' | 'info' | 'error';
}

interface AppContextValue extends PersistedState {
  toast: ToastMessage | null;
  dismissToast: () => void;
  notify: (message: string, variant?: 'success' | 'info' | 'error') => void;
  // Cookies
  cookiePrefs: CookiePreferences | null;
  saveCookiePrefs: (prefs: Omit<CookiePreferences, 'essential' | 'updatedAt'>) => void;
  cookieModalOpen: boolean;
  setCookieModalOpen: (open: boolean) => void;
  // Auth
  login: (
    email: string,
    name?: string,
    supabaseAccessToken?: string,
    password?: string
  ) => Promise<{ ok: boolean; error?: string; role?: UserRole }>;
  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string; needsEmailConfirmation?: boolean }>;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  uploadAvatar: (file: File) => Promise<boolean>;
  // Dados dinâmicos do Supabase
  authUserId: string | undefined;
  courseQuizzes: Record<string, QuizQuestion[]>;
  supabaseReady: boolean;
  catalogLoading: boolean;
  authLoading: boolean;
  platformUsers: PlatformUser[];
  paymentMethods: PaymentMethodOption[];
  platformStats: {
    activeUsers: number;
    publishedCourses: number;
    completionRate: number;
  };
  // Categories (Admin)
  addCategory: (name: string) => boolean;
  removeCategory: (name: string) => boolean;
  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  // Courses & Admin CMS
  addCourse: (course: Course) => void;
  updateCourse: (courseId: string, updates: Partial<Course>) => void;
  updateLesson: (courseId: string, moduleId: string, lessonId: string, updates: Partial<Lesson>) => void;
  addLesson: (courseId: string, moduleId: string, lesson: Lesson) => void;
  deleteLesson: (courseId: string, moduleId: string, lessonId: string) => void;
  reorderModules: (courseId: string, moduleIndex: number, direction: 'up' | 'down') => void;
  // Student learning
  toggleFavorite: (courseId: string) => void;
  toggleFavoriteLesson: (courseId: string, lessonId: string) => void;
  setLessonPosition: (courseId: string, lessonId: string, seconds: number) => void;
  submitModuleQuiz: (courseId: string, moduleId: string, scorePercent: number) => void;
  enrollInCourse: (courseId: string) => void;
  toggleLessonComplete: (courseId: string, lessonId: string) => void;
  setLessonNote: (courseId: string, lessonId: string, note: string) => void;
  addLessonComment: (courseId: string, moduleId: string, lessonId: string, content: string) => void;
  replyToComment: (
    courseId: string,
    moduleId: string,
    lessonId: string,
    commentId: string,
    content: string,
    asRole?: UserRole
  ) => void;
  addCourseReview: (courseId: string, rating: number, comment: string) => void;
  // Checkout & Orders
  completeOrder: (payload: {
    courseId: string;
    method: PaymentMethod;
    paymentMethodId?: string;
    methodDetail: string;
    couponCode?: string;
    receiptUrl?: string;
    discountAmount: number;
    amount: number;
  }) => TransactionOrder;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  // Coupons & Bundles
  bundles: CourseBundle[];
  addCoupon: (coupon: Omit<Coupon, 'id' | 'uses'>) => Promise<void>;
  toggleCouponActive: (couponId: string) => void;
  deleteCoupon: (couponId: string) => void;
  getEffectivePrice: (course: { id: string; price: number; originalPrice?: number }) => EffectiveCoursePrice;
  // Helpers & Gamification
  getCourseProgress: (courseId: string) => { completed: number; total: number; percent: number };
  getTotalStudiedMinutes: () => number;
  studyStreakDays: number;
  unlockedBadges: { id: string; title: string; subtitle: string; unlocked: boolean }[];
  verifyCertificate: (code: string) => Certificate | null;
}

const defaultState: PersistedState = {
  courses: [],
  categories: [],
  enrollments: [],
  favorites: [],
  certificates: [],
  orders: [],
  coupons: [],
  reviews: [],
  notifications: [],
  user: {
    name: '',
    email: '',
    avatarUrl: '',
    role: 'student',
    location: 'Moçambique',
  },
  isAuthenticated: false,
};

function purgeLegacyStorage(): void {
  try {
    for (const key of LEGACY_STORAGE_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage access errors in restricted modes
  }
}

function loadCookiePrefs(): CookiePreferences | null {
  try {
    const raw = localStorage.getItem(COOKIE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CookiePreferences;
    if (typeof parsed.preferences === 'boolean' && typeof parsed.analytics === 'boolean') {
      return { ...parsed, essential: true };
    }
    return null;
  } catch {
    return null;
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export function formatMT(value: number): string {
  if (value <= 0) return 'Gratuito';
  return `${value.toLocaleString('pt-PT').replace(/\s/g, '.')} MT`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(defaultState);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [cookiePrefs, setCookiePrefs] = useState<CookiePreferences | null>(loadCookiePrefs);
  const [cookieModalOpen, setCookieModalOpen] = useState(false);
  const [courseQuizzes, setCourseQuizzes] = useState<Record<string, QuizQuestion[]>>({});
  const [categoryIdByName, setCategoryIdByName] = useState<Record<string, string>>({});
  const [authUserId, setAuthUserId] = useState<string | undefined>(undefined);
  const [supabaseReady, setSupabaseReady] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(Boolean(supabase));
  const [authLoading, setAuthLoading] = useState(Boolean(supabase));
  const [platformUsers, setPlatformUsers] = useState<PlatformUser[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodOption[]>([]);

  useEffect(() => {
    purgeLegacyStorage();
  }, []);

  // Carrega catálogo real do Supabase (categories, courses, course_videos, materials, quizzes)
  useEffect(() => {
    let active = true;
    if (!supabase) {
      setCatalogLoading(false);
      return;
    }
    (async () => {
      try {
        const [catalog, users, methods, ordersFromDb, couponsFromDb] = await Promise.all([
          fetchCatalogFromSupabase(),
          fetchAllUsersFromSupabase(),
          fetchPaymentMethodsFromSupabase(),
          fetchOrdersFromSupabase(),
          fetchCouponsFromSupabase(),
        ]);
        if (!active) return;
        if (catalog) {
          setCourseQuizzes(catalog.courseQuizzes);
          setCategoryIdByName(catalog.categoryIdByName);
          setSupabaseReady(true);
          setState((prev) => ({
            ...prev,
            categories: catalog.categories,
            courses: catalog.courses,
            coupons: couponsFromDb,
          }));
        } else {
          setState((prev) => ({
            ...prev,
            categories: [],
            courses: [],
            coupons: couponsFromDb,
          }));
        }
        setPlatformUsers(users);
        setPaymentMethods(methods);
        if (ordersFromDb.length > 0) {
          setState((prev) => ({ ...prev, orders: ordersFromDb }));
        }
      } catch {
        if (!active) return;
        setState((prev) => ({
          ...prev,
          categories: [],
          courses: [],
        }));
      } finally {
        if (active) setCatalogLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Restaura sessão real do Supabase Auth e carrega `users` + `notifications`
  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const hydrateSession = async (
      sessionUser: { id: string; email?: string | null; user_metadata?: Record<string, unknown> },
      accessToken?: string
    ) => {
      const email = sessionUser.email ?? '';
      if (!email) return;
      const [verifiedRole, userData] = await Promise.all([
        checkSupabaseRole(accessToken),
        fetchUserDataFromSupabase(sessionUser.id, email),
      ]);
      if (!active) return;
      setAuthUserId(sessionUser.id);
      const dbProfile = userData.profile;
      setState((prev) => ({
        ...prev,
        isAuthenticated: true,
        user: {
          ...prev.user,
          email,
          name:
            dbProfile?.full_name ||
            (typeof sessionUser.user_metadata?.full_name === 'string'
              ? sessionUser.user_metadata.full_name
              : email.split('@')[0]),
          location: dbProfile?.address || prev.user.location || 'Moçambique',
          avatarUrl: dbProfile?.avatar_url || prev.user.avatarUrl,
          role: verifiedRole,
        },
        favorites: userData.favorites,
        enrollments: userData.enrollments,
        notifications: userData.notifications,
      }));
    };

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (data.session?.user) {
          await hydrateSession(data.session.user, data.session.access_token).catch(() => {});
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session?.user) {
        if (!active) return;
        setAuthUserId(undefined);
        setState((prev) => ({
          ...prev,
          isAuthenticated: false,
          favorites: [],
          enrollments: [],
          notifications: [],
          user: {
            ...prev.user,
            name: '',
            email: '',
            role: 'student',
          },
        }));
        return;
      }
      hydrateSession(session.user, session.access_token).catch(() => {});
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = (message: string, variant: 'success' | 'info' | 'error' = 'success') => {
    setToast({ id: `${Date.now()}`, message, variant });
  };

  const dismissToast = () => setToast(null);

  const saveCookiePrefs = (prefs: Omit<CookiePreferences, 'essential' | 'updatedAt'>) => {
    const record: CookiePreferences = {
      essential: true,
      preferences: prefs.preferences,
      analytics: prefs.analytics,
      updatedAt: new Date().toISOString(),
    };
    setCookiePrefs(record);
    setCookieModalOpen(false);
    try {
      localStorage.setItem(COOKIE_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage errors
    }
    notify('Preferências de cookies guardadas.');
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
    markNotificationReadInSupabase(id).catch(() => {});
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    markAllNotificationsReadInSupabase(state.user.email).catch(() => {});
  };

  const login = async (
    email: string,
    name?: string,
    _supabaseAccessToken?: string,
    password?: string
  ): Promise<{ ok: boolean; error?: string; role?: UserRole }> => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Preencha o e-mail e a senha para entrar.' };
    }
    if (!supabase) {
      return { ok: false, error: 'Serviço de autenticação indisponível de momento.' };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error || !data.session || !data.user) {
      const msg = error?.message?.toLowerCase() ?? '';
      return {
        ok: false,
        error: msg.includes('email not confirmed')
          ? 'Confirme o seu e-mail antes de iniciar sessão.'
          : msg.includes('invalid')
            ? 'E-mail ou senha incorretos.'
            : error?.message || 'E-mail ou senha incorretos.',
      };
    }

    const [verifiedRole, userData] = await Promise.all([
      checkSupabaseRole(data.session.access_token),
      fetchUserDataFromSupabase(data.user.id, data.user.email ?? cleanEmail),
    ]);
    setAuthUserId(data.user.id);
    const dbProfile = userData.profile;
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: {
        ...prev.user,
        email: data.user.email ?? cleanEmail,
        name:
          dbProfile?.full_name ||
          name?.trim() ||
          (typeof data.user.user_metadata?.full_name === 'string'
            ? data.user.user_metadata.full_name
            : cleanEmail.split('@')[0]),
        location: dbProfile?.address || prev.user.location || 'Moçambique',
        avatarUrl: dbProfile?.avatar_url || prev.user.avatarUrl,
        role: verifiedRole,
      },
      favorites: userData.favorites,
      enrollments: userData.enrollments,
      notifications: userData.notifications,
    }));
    notify('Sessão iniciada com sucesso.');
    return { ok: true, role: verifiedRole };
  };

  const register = async (
    name: string,
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string; needsEmailConfirmation?: boolean }> => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (!cleanName || !cleanEmail || password.length < 8) {
      return { ok: false, error: 'Preencha todos os campos (senha mínima de 8 caracteres).' };
    }
    if (!supabase) {
      return { ok: false, error: 'Serviço de cadastro indisponível de momento.' };
    }

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: { data: { full_name: cleanName } },
    });
    if (error) {
      return {
        ok: false,
        error:
          error.message.toLowerCase().includes('already')
            ? 'Este e-mail já está registado. Tente iniciar sessão.'
            : error.message || 'Não foi possível criar a sua conta.',
      };
    }

    if (data.user) {
      await supabase.from('users').upsert({
        id: data.user.id,
        full_name: cleanName,
        email: cleanEmail,
        role: 'user',
        enrolled_course_progress: [],
        favorites: [],
        plan_type: 'gratuito',
        quiz_answers_track: {},
        watched_videos: {},
      });
    }

    if (data.session && data.user) {
      setAuthUserId(data.user.id);
      setState((prev) => ({
        ...prev,
        isAuthenticated: true,
        user: {
          ...prev.user,
          email: cleanEmail,
          name: cleanName,
          role: 'student',
        },
        favorites: [],
        enrollments: [],
        notifications: [],
      }));
      notify('Conta criada com sucesso!');
      return { ok: true };
    }

    notify('Conta criada! Verifique o seu e-mail para confirmar o acesso.', 'info');
    return { ok: true, needsEmailConfirmation: true };
  };

  const logout = () => {
    if (supabase) {
      supabase.auth.signOut().catch(() => {});
    }
    setAuthUserId(undefined);
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
      user: { ...prev.user, role: 'student' },
    }));
    notify('Sessão terminada.', 'info');
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      // Impede promoção local para admin fora do Supabase
      user: { ...prev.user, ...updates, role: prev.user.role },
      certificates: updates.name
        ? prev.certificates.map((cert) => ({ ...cert, studentName: updates.name! }))
        : prev.certificates,
    }));
    syncUserRecordToSupabase({
      userId: authUserId,
      email: state.user.email,
      fullName: updates.name,
      address: updates.location,
    }).catch(() => {});
    notify('Dados pessoais guardados com sucesso.');
  };

  const uploadAvatar = async (file: File): Promise<boolean> => {
    if (!authUserId) {
      notify('Inicie sessão antes de alterar a fotografia.', 'error');
      return false;
    }

    const avatarUrl = await uploadAvatarToSupabase(authUserId, file);
    if (!avatarUrl) {
      notify('Não foi possível carregar a fotografia.', 'error');
      return false;
    }

    setState((prev) => ({
      ...prev,
      user: { ...prev.user, avatarUrl },
    }));
    await syncUserRecordToSupabase({
      userId: authUserId,
      email: state.user.email,
      avatarUrl,
    });
    notify('Fotografia atualizada com sucesso.');
    return true;
  };

  const addCategory = (rawName: string): boolean => {
    const name = rawName.trim();
    if (!name) {
      notify('Indique o nome da categoria.', 'error');
      return false;
    }
    const exists = state.categories.some((cat) => cat.toLowerCase() === name.toLowerCase());
    if (exists) {
      notify('Essa categoria já existe.', 'error');
      return false;
    }
    setState((prev) => ({
      ...prev,
      categories: [...prev.categories, name],
    }));
    upsertCategoryInSupabase(name).catch(() => {});
    notify(`Categoria "${name}" criada com sucesso.`);
    return true;
  };

  const removeCategory = (name: string): boolean => {
    const inUse = state.courses.some((course) => course.category === name);
    if (inUse) {
      notify(`Não é possível remover "${name}" porque existem cursos associados.`, 'error');
      return false;
    }
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((cat) => cat !== name),
    }));
    deleteCategoryInSupabase(categoryIdByName[name] ?? name).catch(() => {});
    notify(`Categoria "${name}" removida.`, 'info');
    return true;
  };

  const addCourse = (course: Course) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.includes(course.category)
        ? prev.categories
        : [...prev.categories, course.category],
      courses: [course, ...prev.courses],
    }));
    upsertCourseInSupabase(course, categoryIdByName).catch(() => {});
    notify('Novo curso adicionado ao catálogo.');
  };

  const updateCourse = (courseId: string, updates: Partial<Course>) => {
    let updatedCourse: Course | undefined;
    setState((prev) => ({
      ...prev,
      categories:
        updates.category && !prev.categories.includes(updates.category)
          ? [...prev.categories, updates.category]
          : prev.categories,
      courses: prev.courses.map((c) => {
        if (c.id !== courseId) return c;
        updatedCourse = { ...c, ...updates };
        return updatedCourse;
      }),
    }));
    if (updatedCourse) {
      upsertCourseInSupabase(updatedCourse, categoryIdByName).catch(() => {});
    }
    notify('Alterações do curso guardadas.');
  };

  const updateLesson = (
    courseId: string,
    moduleId: string,
    lessonId: string,
    updates: Partial<Lesson>
  ) => {
    let updatedLesson: Lesson | undefined;
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((course) => {
        if (course.id !== courseId) return course;
        return {
          ...course,
          modules: course.modules.map((mod) => {
            if (mod.id !== moduleId) return mod;
            return {
              ...mod,
              lessons: mod.lessons.map((les) => {
                if (les.id !== lessonId) return les;
                updatedLesson = { ...les, ...updates };
                return updatedLesson;
              }),
            };
          }),
        };
      }),
    }));
    if (updatedLesson) {
      upsertCourseVideoInSupabase(courseId, updatedLesson).catch(() => {});
    }
    notify('Aula atualizada com sucesso.');
  };

  const addLesson = (courseId: string, moduleId: string, lesson: Lesson) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((course) => {
        if (course.id !== courseId) return course;
        return {
          ...course,
          modules: course.modules.map((mod) => {
            if (mod.id !== moduleId) return mod;
            return {
              ...mod,
              lessons: [...mod.lessons, lesson],
            };
          }),
        };
      }),
    }));
    upsertCourseVideoInSupabase(courseId, lesson).catch(() => {});
    notify('Nova aula adicionada ao módulo.');
  };

  const deleteLesson = (courseId: string, moduleId: string, lessonId: string) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((course) => {
        if (course.id !== courseId) return course;
        return {
          ...course,
          modules: course.modules.map((mod) => {
            if (mod.id !== moduleId) return mod;
            return {
              ...mod,
              lessons: mod.lessons.filter((les) => les.id !== lessonId),
            };
          }),
        };
      }),
    }));
    deleteCourseVideoInSupabase(lessonId).catch(() => {});
    notify('Aula removida.', 'info');
  };

  const reorderModules = (courseId: string, moduleIndex: number, direction: 'up' | 'down') => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((course) => {
        if (course.id !== courseId) return course;
        const nextIndex = direction === 'up' ? moduleIndex - 1 : moduleIndex + 1;
        if (nextIndex < 0 || nextIndex >= course.modules.length) return course;
        const nextModules = [...course.modules];
        const [moved] = nextModules.splice(moduleIndex, 1);
        nextModules.splice(nextIndex, 0, moved);
        return { ...course, modules: nextModules };
      }),
    }));
    notify('Ordem dos módulos atualizada.');
  };

  const toggleFavoriteLesson = (courseId: string, lessonId: string) => {
    setState((prev) => {
      const existing = prev.enrollments.find((e) => e.courseId === courseId);
      const currentFavs = existing?.favoriteLessonIds ?? [];
      const exists = currentFavs.includes(lessonId);
      const nextFavs = exists
        ? currentFavs.filter((id) => id !== lessonId)
        : [...currentFavs, lessonId];
      notify(exists ? 'Aula removida dos favoritos.' : 'Aula favoritada para revisão.', 'info');
      const nextEnrollments = existing
        ? prev.enrollments.map((e) =>
            e.courseId === courseId ? { ...e, favoriteLessonIds: nextFavs } : e
          )
        : [
            {
              courseId,
              enrolledAt: new Date().toISOString().slice(0, 10),
              completedLessonIds: [],
              favoriteLessonIds: nextFavs,
              lastLessonId: lessonId,
              notes: {},
            },
            ...prev.enrollments,
          ];
      return { ...prev, enrollments: nextEnrollments };
    });
  };

  const setLessonPosition = (courseId: string, lessonId: string, seconds: number) => {
    setState((prev) => {
      const existing = prev.enrollments.find((e) => e.courseId === courseId);
      if (!existing) return prev;
      return {
        ...prev,
        enrollments: prev.enrollments.map((e) =>
          e.courseId === courseId
            ? {
                ...e,
                lastLessonId: lessonId,
                lessonPositions: { ...(e.lessonPositions ?? {}), [lessonId]: Math.max(0, Math.round(seconds)) },
              }
            : e
        ),
      };
    });
  };

  const submitModuleQuiz = (courseId: string, moduleId: string, scorePercent: number) => {
    setState((prev) => {
      const existing = prev.enrollments.find((e) => e.courseId === courseId);
      const nextEnrollments = existing
        ? prev.enrollments.map((e) =>
            e.courseId === courseId
              ? { ...e, quizScores: { ...(e.quizScores ?? {}), [moduleId]: scorePercent } }
              : e
          )
        : [
            {
              courseId,
              enrolledAt: new Date().toISOString().slice(0, 10),
              completedLessonIds: [],
              quizScores: { [moduleId]: scorePercent },
              notes: {},
            },
            ...prev.enrollments,
          ];
      const nextNotifications =
        scorePercent >= 70
          ? [
              {
                id: `notif-${Date.now()}`,
                title: 'Quiz aprovado!',
                message: `Obteve ${scorePercent}% na avaliação do módulo.`,
                createdAt: 'agora',
                read: false,
                link: `/aula/${courseId}`,
                type: 'progress' as const,
              },
              ...prev.notifications,
            ]
          : prev.notifications;
      return { ...prev, enrollments: nextEnrollments, notifications: nextNotifications };
    });
    if (scorePercent >= 70) {
      notify(`Parabéns! Aprovado com ${scorePercent}%.`);
    } else {
      notify(`Pontuação: ${scorePercent}%. Reveja as aulas e tente novamente.`, 'info');
    }
  };

  const toggleFavorite = (courseId: string) => {
    setState((prev) => {
      const exists = prev.favorites.includes(courseId);
      const favorites = exists
        ? prev.favorites.filter((id) => id !== courseId)
        : [...prev.favorites, courseId];
      syncUserRecordToSupabase({
        userId: authUserId,
        email: prev.user.email,
        favorites,
      }).catch(() => {});
      notify(exists ? 'Removido dos favoritos.' : 'Guardado nos favoritos.', 'info');
      return { ...prev, favorites };
    });
  };

  const enrollInCourse = (courseId: string) => {
    setState((prev) => {
      if (prev.enrollments.some((e) => e.courseId === courseId)) return prev;
      const course = prev.courses.find((c) => c.id === courseId);
      const firstLesson = course?.modules[0]?.lessons[0]?.id;
      const nextEnrollments = [
        {
          courseId,
          enrolledAt: new Date().toISOString().slice(0, 10),
          completedLessonIds: [],
          lastLessonId: firstLesson,
          notes: {},
        },
        ...prev.enrollments,
      ];
      syncUserRecordToSupabase({
        userId: authUserId,
        email: prev.user.email,
        enrollments: nextEnrollments,
      }).catch(() => {});
      return {
        ...prev,
        enrollments: nextEnrollments,
      };
    });
  };

  const toggleLessonComplete = (courseId: string, lessonId: string) => {
    setState((prev) => {
      const course = prev.courses.find((c) => c.id === courseId);
      const existingEnrollment = prev.enrollments.find((e) => e.courseId === courseId);
      const allLessonIds = course?.modules.flatMap((m) => m.lessons.map((l) => l.id)) ?? [];

      const currentCompleted = existingEnrollment?.completedLessonIds ?? [];
      const isCompleted = currentCompleted.includes(lessonId);
      const nextCompleted = isCompleted
        ? currentCompleted.filter((id) => id !== lessonId)
        : [...currentCompleted, lessonId];

      const nextEnrollments = existingEnrollment
        ? prev.enrollments.map((e) =>
            e.courseId === courseId
              ? { ...e, completedLessonIds: nextCompleted, lastLessonId: lessonId }
              : e
          )
        : [
            {
              courseId,
              enrolledAt: new Date().toISOString().slice(0, 10),
              completedLessonIds: nextCompleted,
              lastLessonId: lessonId,
              notes: {},
            },
            ...prev.enrollments,
          ];

      let nextCertificates = prev.certificates;
      let nextNotifications = prev.notifications;
      const prevPercent =
        allLessonIds.length > 0 ? Math.round((currentCompleted.length / allLessonIds.length) * 100) : 0;
      const nextPercent =
        allLessonIds.length > 0 ? Math.round((nextCompleted.length / allLessonIds.length) * 100) : 0;

      if (course && prevPercent < 50 && nextPercent >= 50 && nextPercent < 100) {
        nextNotifications = [
          {
            id: `notif-50-${Date.now()}`,
            title: 'Metade do curso concluída!',
            message: `Você completou ${nextPercent}% de "${course.title}". Continue assim!`,
            createdAt: 'agora',
            read: false,
            link: `/aula/${courseId}`,
            type: 'progress',
          },
          ...nextNotifications,
        ];
      }

      if (
        course &&
        allLessonIds.length > 0 &&
        nextCompleted.length === allLessonIds.length &&
        !prev.certificates.some((c) => c.courseId === courseId)
      ) {
        const suffix = courseId.slice(0, 3).toUpperCase();
        const codeNum = Math.floor(1000 + Math.random() * 9000);
        const today = new Date();
        const dateStr = `${String(today.getDate()).padStart(2, '0')}/${String(
          today.getMonth() + 1
        ).padStart(2, '0')}/${today.getFullYear()}`;
        nextCertificates = [
          {
            id: `cert-${Date.now()}`,
            courseId,
            courseTitle: course.title,
            studentName: prev.user.name,
            hours: course.hours,
            issuedAt: dateStr,
            validationCode: `CQ-${codeNum}-${suffix}`,
            theme: prev.certificates.length % 2 === 0 ? 'primary' : 'secondary',
          },
          ...prev.certificates,
        ];
        nextNotifications = [
          {
            id: `notif-cert-${Date.now()}`,
            title: 'Certificado emitido!',
            message: `Concluiu 100% de "${course.title}". O seu certificado PDF já está disponível.`,
            createdAt: 'agora',
            read: false,
            link: '/certificados',
            type: 'certificate',
          },
          ...nextNotifications,
        ];
        notify('Parabéns! Novo certificado emitido.');
      }

      syncUserRecordToSupabase({
        userId: authUserId,
        email: prev.user.email,
        enrollments: nextEnrollments,
      }).catch(() => {});

      return {
        ...prev,
        enrollments: nextEnrollments,
        certificates: nextCertificates,
        notifications: nextNotifications,
      };
    });
  };

  const setLessonNote = (courseId: string, lessonId: string, note: string) => {
    setState((prev) => {
      const existing = prev.enrollments.find((e) => e.courseId === courseId);
      const nextEnrollments = existing
        ? prev.enrollments.map((e) =>
            e.courseId === courseId ? { ...e, notes: { ...e.notes, [lessonId]: note } } : e
          )
        : [
            {
              courseId,
              enrolledAt: new Date().toISOString().slice(0, 10),
              completedLessonIds: [],
              lastLessonId: lessonId,
              notes: { [lessonId]: note },
            },
            ...prev.enrollments,
          ];
      return { ...prev, enrollments: nextEnrollments };
    });
    notify('Anotação guardada com sucesso.');
  };

  const addLessonComment = (
    courseId: string,
    moduleId: string,
    lessonId: string,
    content: string
  ) => {
    if (!content.trim()) return;
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((course) => {
        if (course.id !== courseId) return course;
        return {
          ...course,
          modules: course.modules.map((mod) => {
            if (mod.id !== moduleId) return mod;
            return {
              ...mod,
              lessons: mod.lessons.map((les) =>
                les.id === lessonId
                  ? {
                      ...les,
                      comments: [
                        {
                          id: `com-${Date.now()}`,
                          author: prev.user.name,
                          content: content.trim(),
                          createdAt: 'agora mesmo',
                        },
                        ...les.comments,
                      ],
                    }
                  : les
              ),
            };
          }),
        };
      }),
    }));
    notify('Dúvida publicada na aula.');
  };

  const replyToComment = (
    courseId: string,
    moduleId: string,
    lessonId: string,
    commentId: string,
    content: string,
    asRole?: UserRole
  ) => {
    const clean = content.trim();
    if (!clean) return;
    const replyRole: UserRole = asRole ?? state.user.role;
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((course) => {
        if (course.id !== courseId) return course;
        return {
          ...course,
          modules: course.modules.map((mod) => {
            if (mod.id !== moduleId) return mod;
            return {
              ...mod,
              lessons: mod.lessons.map((les) => {
                if (les.id !== lessonId) return les;
                return {
                  ...les,
                  comments: les.comments.map((com) =>
                    com.id === commentId
                      ? {
                          ...com,
                          replies: [
                            ...(com.replies ?? []),
                            {
                              id: `rep-${Date.now()}`,
                              author: replyRole === 'student' ? prev.user.name : 'Equipa Pedagógica CursaQI',
                              role: replyRole,
                              content: clean,
                              createdAt: 'agora mesmo',
                            },
                          ],
                        }
                      : com
                  ),
                };
              }),
            };
          }),
        };
      }),
      notifications: [
        {
          id: `notif-rep-${Date.now()}`,
          title: 'Nova resposta na aula',
          message: clean.slice(0, 80),
          createdAt: 'agora',
          read: false,
          link: `/aula/${courseId}`,
          type: 'reply',
        },
        ...prev.notifications,
      ],
    }));
    notify('Resposta publicada com sucesso.');
  };

  const addCourseReview = (courseId: string, rating: number, comment: string) => {
    const clean = comment.trim();
    if (!clean) {
      notify('Escreva um breve comentário para avaliar o curso.', 'error');
      return;
    }
    const clampedRating = Math.max(1, Math.min(5, Math.round(rating)));
    const review: CourseReview = {
      id: `rev-${Date.now()}`,
      courseId,
      author: state.user.name,
      rating: clampedRating,
      comment: clean,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => {
      const nextCourses = prev.courses.map((c) => {
        if (c.id !== courseId) return c;
        const nextCount = c.reviewCount + 1;
        const nextRating = Number(
          ((c.rating * c.reviewCount + clampedRating) / nextCount).toFixed(1)
        );
        return { ...c, reviewCount: nextCount, rating: nextRating };
      });
      return {
        ...prev,
        reviews: [review, ...prev.reviews],
        courses: nextCourses,
      };
    });
    notify('Avaliação publicada. Obrigado pelo feedback!');
  };

  const completeOrder = (payload: {
    courseId: string;
    method: PaymentMethod;
    paymentMethodId?: string;
    methodDetail: string;
    couponCode?: string;
    receiptUrl?: string;
    discountAmount: number;
    amount: number;
  }): TransactionOrder => {
    const course = state.courses.find((c) => c.id === payload.courseId)!;
    const methodLabelMap: Record<PaymentMethod, string> = {
      mpesa: 'M-Pesa',
      emola: 'e-Mola',
      card: 'Transferência Bancária',
      bank: 'Millennium BIM',
    };
    const orderId = `CQ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: TransactionOrder = {
      id: orderId,
      studentName: state.user.name,
      studentEmail: state.user.email,
      courseId: course.id,
      courseTitle: course.title,
      method: payload.method,
      methodLabel: methodLabelMap[payload.method],
      methodDetail: payload.methodDetail,
      amount: payload.amount,
      originalAmount: course.originalPrice ?? course.price,
      discountAmount: payload.discountAmount,
      couponCode: payload.couponCode,
      receiptUrl: payload.receiptUrl,
      // Todos os pagamentos são manuais e ficam pendentes até confirmação pelo admin.
      status: 'Aguardando comprovativo',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => {
      const nextCoupons = payload.couponCode
        ? prev.coupons.map((cp) =>
            cp.code.toUpperCase() === payload.couponCode!.toUpperCase()
              ? { ...cp, uses: cp.uses + 1 }
              : cp
          )
        : prev.coupons;

      return {
        ...prev,
        orders: [newOrder, ...prev.orders],
        coupons: nextCoupons,
      };
    });

    createPaymentTicketInSupabase({
      ticketNumber: orderId,
      userId: authUserId,
      courseId: course.id,
      paymentMethodId: payload.paymentMethodId,
      amount: payload.amount,
      transactionReference: payload.methodDetail,
      receiptUrl: payload.receiptUrl,
    }).catch(() => {});

    if (payload.couponCode) {
      incrementCouponUseInSupabase(payload.couponCode).catch(() => {});
    }

    notify('Pedido registado! Aguarda confirmação do pagamento.', 'info');
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => {
      const targetOrder = prev.orders.find((o) => o.id === orderId);
      const nextOrders = prev.orders.map((o) => (o.id === orderId ? { ...o, status } : o));
      let nextEnrollments = prev.enrollments;

      if (
        status === 'Aprovado' &&
        targetOrder &&
        targetOrder.studentEmail.toLowerCase() === prev.user.email.toLowerCase() &&
        !prev.enrollments.some((e) => e.courseId === targetOrder.courseId)
      ) {
        const course = prev.courses.find((c) => c.id === targetOrder.courseId);
        nextEnrollments = [
          {
            courseId: targetOrder.courseId,
            enrolledAt: new Date().toISOString().slice(0, 10),
            completedLessonIds: [],
            lastLessonId: course?.modules[0]?.lessons[0]?.id,
            notes: {},
          },
          ...prev.enrollments,
        ];
      }

      return {
        ...prev,
        orders: nextOrders,
        enrollments: nextEnrollments,
      };
    });
    updatePaymentTicketStatusInSupabase(orderId, status).catch(() => {});
    notify(`Estado da transação atualizado para "${status}".`);
  };

  const addCoupon = async (coupon: Omit<Coupon, 'id' | 'uses'>) => {
    const cleanCode = coupon.code.toUpperCase().trim();
    const saved = await createCouponInSupabase({ ...coupon, code: cleanCode });
    if (saved) {
      setState((prev) => ({
        ...prev,
        coupons: [saved, ...prev.coupons.filter((c) => c.id !== saved.id)],
      }));
      notify(`Cupom ${cleanCode} guardado na base de dados.`);
      return;
    }

    // Caso a tabela ainda não esteja criada / RLS bloqueie, informa claramente sem perder a UX.
    setState((prev) => ({
      ...prev,
      coupons: [
        {
          ...coupon,
          id: `cp-${Date.now()}`,
          code: cleanCode,
          uses: 0,
        },
        ...prev.coupons,
      ],
    }));
    notify(
      `Cupom ${cleanCode} adicionado localmente. Execute o schema_payment_methods.sql no Supabase para persistir.`,
      'info'
    );
  };

  const toggleCouponActive = (couponId: string) => {
    let nextActive = true;
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) => {
        if (c.id !== couponId) return c;
        nextActive = !c.active;
        return { ...c, active: nextActive };
      }),
    }));
    updateCouponActiveInSupabase(couponId, nextActive).catch(() => {});
  };

  const deleteCoupon = (couponId: string) => {
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.filter((c) => c.id !== couponId),
    }));
    deleteCouponInSupabase(couponId).catch(() => {});
    notify('Cupom removido.', 'info');
  };

  const getEffectivePrice = (course: { id: string; price: number; originalPrice?: number }) =>
    getEffectiveCoursePrice(course, state.coupons);

  const getCourseProgress = (courseId: string) => {
    const course = state.courses.find((c) => c.id === courseId);
    const enrollment = state.enrollments.find((e) => e.courseId === courseId);
    const total = course?.modules.reduce((acc, m) => acc + m.lessons.length, 0) ?? 0;
    const completed = enrollment?.completedLessonIds.length ?? 0;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percent };
  };

  const getTotalStudiedMinutes = () => {
    let totalMinutes = 0;
    for (const enrollment of state.enrollments) {
      const course = state.courses.find((c) => c.id === enrollment.courseId);
      if (!course) continue;
      for (const mod of course.modules) {
        for (const les of mod.lessons) {
          if (enrollment.completedLessonIds.includes(les.id)) {
            const [mins = 0, secs = 0] = les.duration.split(':').map(Number);
            totalMinutes += (mins || 0) + (secs || 0) / 60;
          }
        }
      }
    }
    return Math.round(totalMinutes);
  };

  const verifyCertificate = (code: string): Certificate | null => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return null;
    return (
      state.certificates.find((cert) => cert.validationCode.toUpperCase() === normalized) ?? null
    );
  };

  const totalCompletedLessons = state.enrollments.reduce(
    (sum, e) => sum + e.completedLessonIds.length,
    0
  );
  const totalPassedQuizzes = state.enrollments.reduce(
    (sum, e) =>
      sum + Object.values(e.quizScores ?? {}).filter((score) => score >= 70).length,
    0
  );
  const studyStreakDays = Math.min(30, Math.max(1, totalCompletedLessons + state.certificates.length));

  const unlockedBadges = [
    {
      id: 'first-lesson',
      title: 'Primeiro Passo',
      subtitle: 'Concluiu a primeira aula',
      unlocked: totalCompletedLessons >= 1,
    },
    {
      id: 'five-lessons',
      title: 'Ritmo Constante',
      subtitle: '5+ aulas concluídas',
      unlocked: totalCompletedLessons >= 5,
    },
    {
      id: 'quiz-master',
      title: 'Mente Analítica',
      subtitle: 'Aprovado num quiz',
      unlocked: totalPassedQuizzes >= 1,
    },
    {
      id: 'first-cert',
      title: 'Certificado CursaQI',
      subtitle: 'Emitiu um certificado',
      unlocked: state.certificates.length >= 1,
    },
  ];

  const platformStats = useMemo(() => {
    const activeUsers = platformUsers.length;
    const publishedCourses = state.courses.filter(
      (course) => course.status === 'Publicado'
    ).length;
    const completionRate =
      platformUsers.length > 0
        ? Math.round(
            platformUsers.reduce(
              (sum, platformUser) => sum + platformUser.progressPercent,
              0
            ) / platformUsers.length
          )
        : 0;

    return { activeUsers, publishedCourses, completionRate };
  }, [platformUsers, state.courses]);

  return (
    <AppContext.Provider
      value={{
        ...state,
        toast,
        dismissToast,
        notify,
        cookiePrefs,
        saveCookiePrefs,
        cookieModalOpen,
        setCookieModalOpen,
        login,
        register,
        logout,
        updateProfile,
        uploadAvatar,
        authUserId,
        courseQuizzes,
        supabaseReady,
        catalogLoading,
        authLoading,
        platformUsers,
        paymentMethods,
        platformStats,
        addCategory,
        removeCategory,
        markNotificationRead,
        markAllNotificationsRead,
        addCourse,
        updateCourse,
        updateLesson,
        addLesson,
        deleteLesson,
        reorderModules,
        toggleFavorite,
        toggleFavoriteLesson,
        setLessonPosition,
        submitModuleQuiz,
        enrollInCourse,
        toggleLessonComplete,
        setLessonNote,
        addLessonComment,
        replyToComment,
        addCourseReview,
        completeOrder,
        updateOrderStatus,
        bundles: [],
        addCoupon,
        toggleCouponActive,
        deleteCoupon,
        getEffectivePrice,
        getCourseProgress,
        getTotalStudiedMinutes,
        studyStreakDays,
        unlockedBadges,
        verifyCertificate,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
