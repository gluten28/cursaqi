import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AppNotification,
  Coupon,
  Course,
  CourseLevel,
  Enrollment,
  Lesson,
  LessonMaterial,
  OrderStatus,
  PaymentMethod,
  PaymentMethodOption,
  PlatformUser,
  QuizQuestion,
  UserRole,
  TransactionOrder,
} from '../types';

export const SITE_CONFIG = {
  name: 'CursaQI',
  logoUrl: 'https://ik.imagekit.io/mdsiwq57o/CursaQI/Logotipo.png?updatedAt=1779969622514',
  location: 'Matola-Moçambique',
  email: 'contacto@cursaqi.co.mz',
  whatsappUrl: 'https://wa.me/+258873308934',
  whatsappLabel: '+258 87 330 8934',
  facebookUrl: 'https://web.facebook.com/profile.php?id=61597232317558',
  linkedinUrl: 'https://www.linkedin.com/in/aldovalige/',
  bankHolder: 'Aldo Bonifácio Valige',
};

export interface ManualPaymentAccount {
  id: string;
  method: PaymentMethod;
  name: string;
  provider: string;
  accountNumber: string;
  holder: string;
  instructions: string;
}

export const MANUAL_PAYMENT_ACCOUNTS: ManualPaymentAccount[] = [
  {
    id: 'manual-mpesa',
    method: 'mpesa',
    name: 'M-Pesa',
    provider: 'Vodacom Moçambique',
    accountNumber: '844302388',
    holder: 'Aldo Bonifácio Valige',
    instructions:
      'Transfira o valor total para o número M-Pesa acima e indique abaixo o código/referência da transação (SMS).',
  },
  {
    id: 'manual-emola',
    method: 'emola',
    name: 'e-Mola',
    provider: 'Movitel Moçambique',
    accountNumber: '873308934',
    holder: 'Aldo Bonifácio Valige',
    instructions:
      'Transfira o valor total para o número e-Mola acima e indique abaixo o código/referência da transação (SMS).',
  },
  {
    id: 'manual-bim',
    method: 'bank',
    name: 'Millennium BIM',
    provider: 'Transferência Bancária',
    accountNumber: '1262711081',
    holder: 'Aldo Bonifácio Valige',
    instructions:
      'Transfira o valor total para a conta Millennium BIM acima e indique abaixo a referência do comprovativo.',
  },
];

function cleanEnvValue(raw: string | undefined, keyName: string): string {
  if (!raw) return '';
  let val = raw.trim();
  const prefix = `${keyName}=`;
  if (val.startsWith(prefix)) {
    val = val.slice(prefix.length).trim();
  }
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1).trim();
  }
  return val;
}

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

// Chaves públicas fornecidas pelo utilizador (role: "anon" — públicas para browser com RLS)
const PUBLIC_SUPABASE_URL_FALLBACK = 'https://yfrjmcytijnjjvzlkxuh.supabase.co';
const PUBLIC_SUPABASE_ANON_KEY_FALLBACK =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlmcmptY3l0aWpuamp2emxreHVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgxNDQ4NzEsImV4cCI6MjA5MzcyMDg3MX0.YhbOztXq8Ztmc7EfyDEflhdJ5NtcIWTg3LItjDLtWHg';

const envSupabaseUrl = cleanEnvValue(
  import.meta.env.VITE_SUPABASE_URL as string | undefined,
  'VITE_SUPABASE_URL'
);
const envSupabaseAnonKey = cleanEnvValue(
  import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,
  'VITE_SUPABASE_ANON_KEY'
);

const supabaseUrl = isValidHttpUrl(envSupabaseUrl) ? envSupabaseUrl : PUBLIC_SUPABASE_URL_FALLBACK;
const supabaseAnonKey = envSupabaseAnonKey || PUBLIC_SUPABASE_ANON_KEY_FALLBACK;

export function isSupabaseConfigured(): boolean {
  return Boolean(isValidHttpUrl(supabaseUrl) && supabaseAnonKey);
}

function initSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  try {
    return createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch {
    return null;
  }
}

export const supabase: SupabaseClient | null = initSupabaseClient();

async function fetchAvatarUrlForUser(userId: string): Promise<string | undefined> {
  if (!supabase) return undefined;

  try {
    const { data, error } = await supabase.storage
      .from('avatars')
      .list('avatars', {
        limit: 100,
        offset: 0,
        sortBy: { column: 'updated_at', order: 'desc' },
      });

    if (error || !data) return undefined;
    const avatar = data.find((item) =>
      item.name.startsWith(`avatar_${userId}_`)
    );
    if (!avatar) return undefined;

    return supabase.storage
      .from('avatars')
      .getPublicUrl(`avatars/${avatar.name}`).data.publicUrl;
  } catch {
    return undefined;
  }
}

function mapUserEnrollments(row: DbUserRow): Enrollment[] {
  const watchedMap = row.watched_videos ?? {};
  return Array.isArray(row.enrolled_course_progress)
    ? row.enrolled_course_progress.map((item) => {
        const rawWatched = watchedMap[item.courseId];
        const completedLessonIds = Array.isArray(rawWatched) ? rawWatched : [];
        return {
          courseId: item.courseId,
          enrolledAt: new Date().toISOString().slice(0, 10),
          completedLessonIds,
          notes: {},
          quizScores:
            item.completedQuizzes && item.completedQuizzes.length > 0
              ? Object.fromEntries(item.completedQuizzes.map((qId) => [qId, 100]))
              : {},
        };
      })
    : [];
}

// --- Tipos exatos das 7 tabelas reais do Supabase ---

export interface DbCategoryRow {
  id: string;
  name: string;
  icon_name: string | null;
  count: number | null;
}

export interface DbCourseRow {
  id: string;
  title: string;
  category: string;
  tag: string | null;
  lessons_count: number | null;
  price: number | null;
  instructor_name: string | null;
  instructor_title: string | null;
  instructor_avatar: string | null;
  image: string | null;
  description: string | null;
  enrolled_students_count: number | null;
  rating: number | null;
  skills_covered: string[] | null;
  is_featured: boolean | null;
}

export interface DbCourseVideoRow {
  id: string;
  course_id: string;
  title: string;
  video_url: string;
  duration: string | null;
}

export interface DbMaterialRow {
  id: string;
  course_id: string;
  name: string;
  type: string | null;
  size: string | null;
  url: string | null;
  created_at: string | null;
}

export interface DbQuizRow {
  id: string;
  course_id: string;
  question: string;
  options: string[] | null;
  correct_index: number | null;
  type: string | null;
  created_at: string | null;
}

export interface DbNotificationRow {
  id: string;
  user_email: string;
  type: string | null;
  title: string;
  message: string;
  image_url: string | null;
  timestamp: string | null;
  read: boolean | null;
  created_at: string | null;
}

export interface DbPaymentMethodRow {
  id: string;
  name: string;
  type: string;
  account_name: string | null;
  phone: string | null;
  bank: string | null;
  account_number: string | null;
  instructions: string | null;
  is_active: boolean | null;
  display_order: number | null;
}

export interface DbPaymentTicketRow {
  id: string;
  ticket_number: string;
  user_id: string;
  course_id: string;
  payment_method_id: string;
  amount: number;
  transaction_reference: string | null;
  receipt_url: string | null;
  status: string;
  created_at: string;
}

export interface DbEnrolledProgressItem {
  courseId: string;
  progress?: number;
  completedQuizzes?: string[];
  currentLessonIndex?: number;
}

export interface DbUserRow {
  id: string;
  full_name: string | null;
  email: string;
  whatsapp: string | null;
  address: string | null;
  role: string | null;
  enrolled_course_progress: DbEnrolledProgressItem[] | null;
  favorites: string[] | null;
  plan_type: string | null;
  quiz_answers_track: Record<string, number> | null;
  watched_videos: Record<string, string[] | boolean> | null;
  premium_activated_at: string | null;
  premium_expires_at: string | null;
  avatar_url: string | null;
}

// --- Utilitários de mapeamento ---

export function slugifyCategoryId(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9à-ÿ-]/g, '');
}

export function extractWistiaId(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (/^[a-z0-9]{8,20}$/i.test(trimmed)) return trimmed;
  const match =
    trimmed.match(/wistia\.(?:com|net)\/(?:medias|embed\/iframe)\/([a-z0-9]+)/i) ??
    trimmed.match(/wmediaid=([a-z0-9]+)/i);
  return match ? match[1] : null;
}

export function toWistiaEmbedUrl(raw?: string | null): string {
  const id = extractWistiaId(raw);
  if (id) return `https://fast.wistia.net/embed/iframe/${id}`;
  return raw?.trim() || 'https://cursaqi.wistia.com/medias/intro';
}

function parseDurationToMinutes(duration?: string | null): number {
  if (!duration) return 10;
  const parts = duration.split(':').map((p) => Number(p) || 0);
  if (parts.length === 2) return parts[0] + parts[1] / 60;
  if (parts.length === 3) return parts[0] * 60 + parts[1] + parts[2] / 60;
  return 10;
}

function formatMinutesLabel(minutes: number): string {
  const totalMins = Math.max(10, Math.round(minutes));
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hrs === 0) return `${mins} min`;
  return `${hrs}h ${String(mins).padStart(2, '0')}m`;
}

function parseLessonOrder(title: string): number {
  const match = title.match(/\b(?:aula|m[oó]dulo|li[cç][aã]o)\s*(\d+)/i) ?? title.match(/^(\d+)/);
  return match ? Number(match[1]) : 999;
}

function mapDbRole(rawRole?: string | null): UserRole {
  const normalized = (rawRole ?? '').trim().toLowerCase();
  if (
    normalized === 'admin' ||
    normalized === 'superadmin' ||
    normalized === 'super_admin' ||
    normalized === 'administrador'
  ) {
    return 'admin';
  }
  if (
    normalized === 'instructor' ||
    normalized === 'instrutor' ||
    normalized === 'teacher' ||
    normalized === 'professor'
  ) {
    return 'instructor';
  }
  return 'student';
}

function mapMaterialType(raw?: string | null): LessonMaterial['type'] {
  const normalized = (raw ?? 'pdf').toLowerCase();
  if (normalized.includes('zip') || normalized.includes('rar')) return 'zip';
  if (normalized.includes('doc')) return 'doc';
  return 'pdf';
}

function mapNotificationType(raw?: string | null): AppNotification['type'] {
  const value = (raw ?? '').toLowerCase();
  if (value.includes('cert')) return 'certificate';
  if (value.includes('reply') || value.includes('resp')) return 'reply';
  if (value.includes('order') || value.includes('pag')) return 'order';
  if (value.includes('course') || value.includes('curso')) return 'course';
  return 'progress';
}

function inferLevel(row: DbCourseRow): CourseLevel {
  const text = `${row.title} ${row.tag ?? ''}`.toLowerCase();
  if (text.includes('avanç') || text.includes('avanc') || text.includes('produto')) return 'Avançado';
  if (text.includes('básic') || text.includes('basic') || text.includes('iniciante') || text.includes('inciante')) {
    return 'Iniciante';
  }
  return 'Intermediário';
}

// --- Carregamento real do catálogo (5 tabelas públicas) ---

export interface SupabaseCatalogPayload {
  categories: string[];
  categoryIdByName: Record<string, string>;
  courses: Course[];
  courseQuizzes: Record<string, QuizQuestion[]>;
}

export async function fetchCatalogFromSupabase(): Promise<SupabaseCatalogPayload | null> {
  if (!supabase) return null;

  const [catRes, courseRes, videoRes, matRes, quizRes] = await Promise.all([
    supabase.from('categories').select('*'),
    supabase.from('courses').select('*'),
    supabase.from('course_videos').select('*'),
    supabase.from('materials').select('*'),
    supabase.from('quizzes').select('*'),
  ]);

  if (courseRes.error || !courseRes.data || courseRes.data.length === 0) {
    return null;
  }

  const dbCategories = (catRes.data ?? []) as DbCategoryRow[];
  const dbCourses = courseRes.data as DbCourseRow[];
  const dbVideos = (videoRes.data ?? []) as DbCourseVideoRow[];
  const dbMaterials = (matRes.data ?? []) as DbMaterialRow[];
  const dbQuizzes = (quizRes.data ?? []) as DbQuizRow[];

  const categoryNameById: Record<string, string> = {};
  const categoryIdByName: Record<string, string> = {};
  const categories: string[] = [];

  for (const cat of dbCategories) {
    categoryNameById[cat.id] = cat.name;
    categoryIdByName[cat.name] = cat.id;
    if (!categories.includes(cat.name)) categories.push(cat.name);
  }

  const videosByCourse: Record<string, DbCourseVideoRow[]> = {};
  for (const vid of dbVideos) {
    if (!videosByCourse[vid.course_id]) videosByCourse[vid.course_id] = [];
    videosByCourse[vid.course_id].push(vid);
  }

  const materialsByCourse: Record<string, LessonMaterial[]> = {};
  for (const mat of dbMaterials) {
    if (!materialsByCourse[mat.course_id]) materialsByCourse[mat.course_id] = [];
    materialsByCourse[mat.course_id].push({
      id: mat.id,
      title: mat.name,
      type: mapMaterialType(mat.type),
      size: mat.size || 'PDF',
      url: mat.url || undefined,
    });
  }

  const courseQuizzes: Record<string, QuizQuestion[]> = {};
  for (const q of dbQuizzes) {
    if (!Array.isArray(q.options) || q.options.length < 2) continue;
    if (!courseQuizzes[q.course_id]) courseQuizzes[q.course_id] = [];
    courseQuizzes[q.course_id].push({
      id: q.id,
      question: q.question,
      options: q.options,
      correctIndex: typeof q.correct_index === 'number' ? q.correct_index : 0,
    });
  }

  const courses: Course[] = dbCourses.map((row) => {
    const categoryName = categoryNameById[row.category] ?? row.category;
    if (categoryName && !categories.includes(categoryName)) {
      categories.push(categoryName);
      categoryIdByName[categoryName] = row.category;
    }

    const sortedVideos = [...(videosByCourse[row.id] ?? [])].sort(
      (a, b) => parseLessonOrder(a.title) - parseLessonOrder(b.title)
    );
    const courseMaterials = materialsByCourse[row.id] ?? [];
    const totalMinutes =
      sortedVideos.length > 0
        ? sortedVideos.reduce((acc, v) => acc + parseDurationToMinutes(v.duration), 0)
        : Math.max(60, (row.lessons_count ?? 1) * 20);
    const hours = Math.max(1, Math.round(totalMinutes / 60));

    const lessons: Lesson[] =
      sortedVideos.length > 0
        ? sortedVideos.map((vid, idx) => ({
            id: vid.id,
            title: vid.title,
            duration: vid.duration || '10:00',
            type: 'video',
            wistiaUrl: toWistiaEmbedUrl(vid.video_url),
            thumbnailUrl: row.image || SITE_CONFIG.logoUrl,
            imagekitUrl: row.image || SITE_CONFIG.logoUrl,
            summary:
              idx === 0 && row.description
                ? row.description.slice(0, 320)
                : `Aula prática do curso ${row.title}.`,
            isPreview: idx < 2,
            materials: idx === 0 ? courseMaterials : [],
            comments: [],
          }))
        : [
            {
              id: `${row.id}-intro`,
              title: '1.1 Apresentação do curso',
              duration: '08:00',
              type: 'video',
              wistiaUrl: 'https://cursaqi.wistia.com/medias/intro',
              thumbnailUrl: row.image || SITE_CONFIG.logoUrl,
              imagekitUrl: row.image || SITE_CONFIG.logoUrl,
              summary: row.description || `Formação prática ${row.title}.`,
              isPreview: true,
              materials: courseMaterials,
              comments: [],
            },
          ];

    const descText = (row.description ?? '').trim();
    const shortDescription = descText
      ? descText.split('\n')[0].slice(0, 220)
      : `Formação prática na área de ${categoryName}.`;

    const avatarIsUrl = Boolean(row.instructor_avatar && /^https?:\/\//i.test(row.instructor_avatar));

    return {
      id: row.id,
      code: row.tag || row.id.slice(0, 8).toUpperCase(),
      title: row.title,
      shortDescription,
      category: categoryName,
      level: inferLevel(row),
      instructor: row.instructor_name || 'Aldo Valige',
      instructorRole: row.instructor_title || 'Instrutor CursaQI',
      instructorBio:
        descText || `Especialista em ${categoryName} e formador na plataforma CursaQI.`,
      instructorAvatar: avatarIsUrl ? row.instructor_avatar! : undefined,
      rating: row.rating && row.rating > 0 ? row.rating : 4.8,
      reviewCount: Math.max(row.enrolled_students_count ?? 0, row.rating ? 12 : 0),
      enrolledCount: row.enrolled_students_count ?? 0,
      hours,
      totalDurationLabel: formatMinutesLabel(totalMinutes),
      price: Number(row.price ?? 0),
      imageUrl: row.image || SITE_CONFIG.logoUrl,
      imagekitUrl: row.image || SITE_CONFIG.logoUrl,
      status: 'Publicado',
      featured: Boolean(row.is_featured),
      bestsellerScore: (row.enrolled_students_count ?? 0) * 10 + (row.is_featured ? 50 : 0),
      createdAt: new Date().toISOString().slice(0, 10),
      learningOutcomes:
        Array.isArray(row.skills_covered) && row.skills_covered.length > 0
          ? row.skills_covered
          : ['Dominar os fundamentos práticos aplicados ao mercado real'],
      includes: [
        'Certificado de participação na plataforma CursaQI (não válido para concursos)',
        'Acesso vitalício em computador e telemóvel',
        courseMaterials.length > 0
          ? `${courseMaterials.length} materiais complementares para download`
          : 'Quizzes práticos de avaliação',
      ],
      modules: [
        {
          id: `${row.id}-mod-1`,
          title: 'Módulo 1: Aulas do Curso',
          durationLabel: `${lessons.length} ${lessons.length === 1 ? 'aula' : 'aulas'} • ${formatMinutesLabel(totalMinutes)}`,
          lessons,
        },
      ],
    };
  });

  return {
    categories,
    categoryIdByName,
    courses,
    courseQuizzes,
  };
}

// --- Autenticação & Dados do Utilizador (`users` + `notifications`) ---

export async function checkSupabaseRole(accessToken?: string): Promise<UserRole> {
  if (!supabase && (!supabaseUrl || !supabaseAnonKey || !accessToken)) {
    return 'student';
  }

  try {
    if (!supabase) return 'student';

    const { data, error } = accessToken
      ? await supabase.auth.getUser(accessToken)
      : await supabase.auth.getUser();
    if (error || !data.user) return 'student';

    const metaRole =
      (data.user.app_metadata?.role as string | undefined) ||
      (data.user.user_metadata?.role as string | undefined);
    const mappedMetaRole = mapDbRole(metaRole);
    if (mappedMetaRole === 'admin' || mappedMetaRole === 'instructor') {
      return mappedMetaRole;
    }

    const userId = data.user.id;
    const userEmail = data.user.email;

    // 1. Tenta tabela `users` por id
    const { data: userRow, error: userErr } = await supabase
      .from('users')
      .select('role')
      .eq('id', userId)
      .maybeSingle();
    if (userErr) {
      console.warn('[CursaQI Auth] Falha ao ler role em public.users por id:', userErr.message);
    }
    if (userRow?.role) {
      const mapped = mapDbRole(userRow.role);
      if (mapped !== 'student') return mapped;
    }

    // 2. Tenta tabela `users` por email (case-insensitive)
    if (userEmail) {
      const { data: byEmail, error: emailErr } = await supabase
        .from('users')
        .select('role')
        .ilike('email', userEmail)
        .maybeSingle();
      if (emailErr) {
        console.warn('[CursaQI Auth] Falha ao ler role em public.users por email:', emailErr.message);
      }
      if (byEmail?.role) {
        const mapped = mapDbRole(byEmail.role);
        if (mapped !== 'student') return mapped;
      }
    }

    // 3. Fallback: tenta tabela `profiles` (caso o projeto use profiles para roles)
    const { data: profileRow } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle();
    if (profileRow?.role) {
      return mapDbRole(profileRow.role);
    }

    return 'student';
  } catch (err) {
    console.warn('[CursaQI Auth] Erro inesperado ao verificar permissão:', err);
    return 'student';
  }
}

export async function checkSupabaseAdminRole(accessToken?: string): Promise<boolean> {
  return (await checkSupabaseRole(accessToken)) === 'admin';
}

export async function fetchUserDataFromSupabase(
  userId: string | undefined,
  email: string
): Promise<{
  profile: DbUserRow | null;
  notifications: AppNotification[];
  enrollments: Enrollment[];
  favorites: string[];
}> {
  if (!supabase) {
    return { profile: null, notifications: [], enrollments: [], favorites: [] };
  }

  const profilePromise = userId
    ? supabase.from('users').select('*').eq('id', userId).maybeSingle()
    : supabase.from('users').select('*').eq('email', email).maybeSingle();

  const notifPromise = supabase
    .from('notifications')
    .select('*')
    .eq('user_email', email)
    .order('created_at', { ascending: false })
    .limit(20);

  const [profileRes, notifRes] = await Promise.all([profilePromise, notifPromise]);
  let profile = (profileRes.data as DbUserRow | null) ?? null;

  if (!profile && userId && email) {
    const byEmail = await supabase.from('users').select('*').eq('email', email).maybeSingle();
    profile = (byEmail.data as DbUserRow | null) ?? null;
  }

  if (profile && !profile.avatar_url && userId) {
    profile = {
      ...profile,
      avatar_url: (await fetchAvatarUrlForUser(userId)) ?? null,
    };
  }

  const enrollments = profile ? mapUserEnrollments(profile) : [];

  const notifications: AppNotification[] = ((notifRes.data ?? []) as DbNotificationRow[]).map(
    (row) => ({
      id: row.id,
      title: row.title,
      message: row.message,
      createdAt: row.timestamp || row.created_at?.slice(0, 10) || 'Hoje',
      read: Boolean(row.read),
      type: mapNotificationType(row.type),
      link: '/painel',
    })
  );

  return {
    profile,
    notifications,
    enrollments,
    favorites: Array.isArray(profile?.favorites) ? profile!.favorites : [],
  };
}

export async function fetchAllUsersFromSupabase(): Promise<PlatformUser[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('full_name', { ascending: true });

  if (error || !Array.isArray(data)) return [];

  const rows = data as DbUserRow[];
  const avatarRows = await supabase.storage
    .from('avatars')
    .list('avatars', {
      limit: 100,
      offset: 0,
      sortBy: { column: 'updated_at', order: 'desc' },
    })
    .then(({ data: objects }) => objects ?? [])
    .catch(() => []);

  return rows.map((row) => {
    const avatarObject = avatarRows.find((item) =>
      item.name.startsWith(`avatar_${row.id}_`)
    );
    const storedAvatarUrl = avatarObject
      ? supabase.storage
          .from('avatars')
          .getPublicUrl(`avatars/${avatarObject.name}`).data.publicUrl
      : undefined;
    const enrollments = mapUserEnrollments(row);
    const progressValues = Array.isArray(row.enrolled_course_progress)
      ? row.enrolled_course_progress
          .map((item) => Number(item.progress ?? 0))
          .filter((value) => Number.isFinite(value))
      : [];
    const progressPercent =
      progressValues.length > 0
        ? Math.round(
            progressValues.reduce((sum, value) => sum + value, 0) /
              progressValues.length
          )
        : 0;

    return {
      id: row.id,
      name: row.full_name || row.email.split('@')[0],
      email: row.email,
      avatarUrl: row.avatar_url || storedAvatarUrl || '',
      role: mapDbRole(row.role),
      location: row.address || 'Moçambique',
      planType: row.plan_type === 'pago' ? 'pago' : 'gratuito',
      favorites: Array.isArray(row.favorites) ? row.favorites : [],
      enrollments,
      progressPercent,
    };
  });
}

export async function fetchPaymentMethodsFromSupabase(): Promise<PaymentMethodOption[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('payment_methods')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (error || !Array.isArray(data)) return [];

  const seenTypes = new Set<string>();
  const result: PaymentMethodOption[] = [];

  for (const row of data as DbPaymentMethodRow[]) {
    const type: PaymentMethod = ['mpesa', 'emola', 'card', 'bank'].includes(row.type)
      ? (row.type as PaymentMethod)
      : 'bank';
    // Deduplica por tipo para nunca mostrar M-Pesa, e-Mola ou BIM repetidos.
    if (seenTypes.has(type)) continue;
    seenTypes.add(type);

    result.push({
      id: row.id,
      name: row.name,
      type,
      accountName: row.account_name || undefined,
      phone: row.phone || undefined,
      bank: row.bank || undefined,
      accountNumber: row.account_number || undefined,
      instructions: row.instructions || undefined,
      isActive: row.is_active !== false,
      displayOrder: row.display_order || 1,
    });
  }

  return result;
}

export async function fetchOrdersFromSupabase(): Promise<TransactionOrder[]> {
  if (!supabase) return [];

  const [ticketsRes, usersRes, coursesRes, methodsRes] = await Promise.all([
    supabase.from('payment_tickets').select('*'),
    supabase.from('users').select('id,full_name,email'),
    supabase.from('courses').select('id,title'),
    supabase.from('payment_methods').select('id,name,type'),
  ]);

  if (ticketsRes.error || !Array.isArray(ticketsRes.data)) return [];

  const users = new Map(
    (usersRes.data ?? []).map((user) => [
      user.id,
      { name: user.full_name || user.email, email: user.email },
    ])
  );
  const courses = new Map(
    (coursesRes.data ?? []).map((course) => [course.id, course.title])
  );
  const methods = new Map(
    (methodsRes.data ?? []).map((method) => [
      method.id,
      {
        name: method.name,
        type: ['mpesa', 'emola', 'card', 'bank'].includes(method.type)
          ? (method.type as PaymentMethod)
          : ('bank' as PaymentMethod),
      },
    ])
  );

  return (ticketsRes.data as DbPaymentTicketRow[]).map((ticket) => {
    const user = users.get(ticket.user_id);
    const method = methods.get(ticket.payment_method_id);
    const status: OrderStatus =
      ticket.status === 'APPROVED'
        ? 'Aprovado'
        : ticket.status === 'REJECTED'
          ? 'Recusado'
          : 'Aguardando comprovativo';

    return {
      id: ticket.id,
      studentName: user?.name || 'Utilizador CursaQI',
      studentEmail: user?.email || '',
      courseId: ticket.course_id,
      courseTitle: courses.get(ticket.course_id) || 'Curso CursaQI',
      method: method?.type || 'bank',
      methodLabel: method?.name || 'Transferência Manual',
      methodDetail: ticket.transaction_reference || '',
      amount: Number(ticket.amount ?? 0),
      originalAmount: Number(ticket.amount ?? 0),
      discountAmount: 0,
      receiptUrl: ticket.receipt_url || undefined,
      status,
      createdAt: ticket.created_at,
    };
  });
}

export async function uploadPaymentReceiptToSupabase(
  userId: string | undefined,
  file: File
): Promise<string | null> {
  if (!supabase) return null;

  const owner = userId || 'anon';
  const rawExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(rawExt) ? rawExt : 'jpg';
  const filePath = `${owner}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  const { error } = await supabase.storage
    .from('payments-receipts')
    .upload(filePath, file, {
      cacheControl: '3600',
      contentType: file.type || `image/${safeExt === 'jpg' ? 'jpeg' : safeExt}`,
      upsert: false,
    });

  if (error) {
    console.warn('[CursaQI Pagamentos] Erro ao enviar comprovativo para payments-receipts:', error.message);
    return null;
  }

  return supabase.storage.from('payments-receipts').getPublicUrl(filePath).data.publicUrl;
}

export async function createPaymentTicketInSupabase(payload: {
  ticketNumber: string;
  userId?: string;
  courseId: string;
  paymentMethodId?: string;
  amount: number;
  transactionReference: string;
  receiptUrl?: string;
}): Promise<string | null> {
  if (!supabase || !payload.userId) return null;
  try {
    const row: Record<string, unknown> = {
      ticket_number: payload.ticketNumber,
      user_id: payload.userId,
      course_id: payload.courseId,
      amount: payload.amount,
      transaction_reference: payload.transactionReference,
      receipt_url: payload.receiptUrl ?? null,
      status: 'PENDING',
    };
    if (payload.paymentMethodId) {
      row.payment_method_id = payload.paymentMethodId;
    }
    const { data, error } = await supabase
      .from('payment_tickets')
      .insert(row)
      .select('id')
      .maybeSingle();
    if (error) {
      console.warn('[CursaQI Pagamentos] Erro ao gravar ticket no Supabase:', error.message);
      return null;
    }
    return (data as { id?: string } | null)?.id ?? null;
  } catch (err) {
    console.warn('[CursaQI Pagamentos] Exceção ao gravar ticket:', err);
    return null;
  }
}

export async function updatePaymentTicketStatusInSupabase(
  ticketId: string,
  status: OrderStatus
): Promise<void> {
  if (!supabase) return;
  const dbStatus =
    status === 'Aprovado' ? 'APPROVED' : status === 'Recusado' ? 'REJECTED' : 'PENDING';
  try {
    const { error } = await supabase
      .from('payment_tickets')
      .update({ status: dbStatus })
      .eq('id', ticketId);
    if (error) {
      console.warn('[CursaQI Pagamentos] Erro ao atualizar estado do ticket:', error.message);
    }
  } catch {
    // Mantém estado local caso RLS bloqueie
  }
}

// --- Operações de sincronização (fail-safe sem quebrar a UI) ---

export async function syncUserRecordToSupabase(payload: {
  userId?: string;
  email: string;
  fullName?: string;
  address?: string;
  avatarUrl?: string;
  favorites?: string[];
  enrollments?: Enrollment[];
}): Promise<void> {
  if (!supabase || !payload.email) return;

  const updateFields: Record<string, unknown> = {};
  if (payload.fullName !== undefined) updateFields.full_name = payload.fullName;
  if (payload.address !== undefined) updateFields.address = payload.address;
  if (payload.avatarUrl !== undefined) updateFields.avatar_url = payload.avatarUrl;
  if (payload.favorites !== undefined) updateFields.favorites = payload.favorites;
  if (payload.enrollments !== undefined) {
    updateFields.enrolled_course_progress = payload.enrollments.map((e) => ({
      courseId: e.courseId,
      progress: e.completedLessonIds.length,
      completedQuizzes: Object.keys(e.quizScores ?? {}),
      currentLessonIndex: 0,
    }));
    updateFields.watched_videos = Object.fromEntries(
      payload.enrollments.map((e) => [e.courseId, e.completedLessonIds])
    );
  }

  if (Object.keys(updateFields).length === 0) return;

  try {
    if (payload.userId) {
      await supabase.from('users').update(updateFields).eq('id', payload.userId);
    } else {
      await supabase.from('users').update(updateFields).eq('email', payload.email);
    }
  } catch {
    // Mantém estado local caso RLS bloqueie escrita
  }
}

export async function uploadAvatarToSupabase(
  userId: string,
  file: File
): Promise<string | null> {
  if (!supabase || !userId) return null;

  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const path = `avatars/avatar_${userId}_${Date.now()}.${extension}`;
  const { error } = await supabase.storage.from('avatars').upload(path, file, {
    cacheControl: '3600',
    upsert: true,
  });

  if (error) return null;
  return supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl;
}

export async function markNotificationReadInSupabase(id: string): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('notifications').update({ read: true }).eq('id', id);
  } catch {
    // Ignora erros de RLS
  }
}

export async function markAllNotificationsReadInSupabase(email: string): Promise<void> {
  if (!supabase || !email) return;
  try {
    await supabase.from('notifications').update({ read: true }).eq('user_email', email);
  } catch {
    // Ignora erros de RLS
  }
}

export async function upsertCategoryInSupabase(name: string): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('categories').upsert({
      id: slugifyCategoryId(name),
      name,
      icon_name: 'BookOpen',
      count: 0,
    });
  } catch {
    // Ignora erros de RLS
  }
}

export async function deleteCategoryInSupabase(idOrName: string): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('categories').delete().eq('id', slugifyCategoryId(idOrName));
  } catch {
    // Ignora erros de RLS
  }
}

export async function upsertCourseInSupabase(
  course: Course,
  categoryIdByName: Record<string, string>
): Promise<void> {
  if (!supabase) return;
  const lessonsCount = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
  try {
    await supabase.from('courses').upsert({
      id: course.id,
      title: course.title,
      category: categoryIdByName[course.category] ?? slugifyCategoryId(course.category),
      tag: course.code || 'CURSO',
      lessons_count: lessonsCount,
      price: course.price,
      instructor_name: course.instructor,
      instructor_title: course.instructorRole,
      instructor_avatar: course.instructor
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      image: course.imageUrl,
      description: course.shortDescription,
      enrolled_students_count: course.enrolledCount,
      rating: course.rating,
      skills_covered: course.learningOutcomes,
      is_featured: Boolean(course.featured),
    });
  } catch {
    // Ignora erros de RLS
  }
}

export async function upsertCourseVideoInSupabase(
  courseId: string,
  lesson: Lesson
): Promise<void> {
  if (!supabase) return;
  const wistiaId = extractWistiaId(lesson.wistiaUrl) ?? lesson.wistiaUrl;
  try {
    await supabase.from('course_videos').upsert({
      id: lesson.id,
      course_id: courseId,
      title: lesson.title,
      video_url: wistiaId,
      duration: lesson.duration,
    });
  } catch {
    // Ignora erros de RLS
  }
}

export async function deleteCourseVideoInSupabase(lessonId: string): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('course_videos').delete().eq('id', lessonId);
  } catch {
    // Ignora erros de RLS
  }
}

// --- Cupons de desconto (`public.coupons`) e cálculo automático de preços ---

export interface DbCouponRow {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  uses: number | null;
  active: boolean | null;
  auto_apply: boolean | null;
  course_id: string | null;
  expires_at: string | null;
}

function mapCouponRow(row: DbCouponRow): Coupon {
  return {
    id: row.id,
    code: row.code.toUpperCase(),
    type: row.type === 'fixed' ? 'fixed' : 'percent',
    value: Number(row.value) || 0,
    uses: Number(row.uses ?? 0),
    active: row.active !== false,
    autoApply: Boolean(row.auto_apply),
    courseId: row.course_id || undefined,
    expiresAt: row.expires_at || undefined,
  };
}

export function isCouponValidForCourse(
  coupon: Coupon,
  courseId: string,
  todayIso = new Date().toISOString().slice(0, 10)
): boolean {
  if (!coupon.active) return false;
  if (coupon.courseId && coupon.courseId !== courseId) return false;
  if (coupon.expiresAt && coupon.expiresAt < todayIso) return false;
  return true;
}

export function getCouponDiscountAmount(
  coupon: Coupon,
  coursePrice: number
): number {
  if (coursePrice <= 0) return 0;
  if (coupon.type === 'percent') {
    const pct = Math.max(0, Math.min(100, coupon.value));
    return Math.round((coursePrice * pct) / 100);
  }
  return Math.max(0, Math.min(coursePrice, Math.round(coupon.value)));
}

export interface EffectiveCoursePrice {
  originalPrice: number;
  finalPrice: number;
  discountAmount: number;
  discountPercent: number;
  appliedCoupon: Coupon | null;
}

export function getEffectiveCoursePrice(
  course: { id: string; price: number; originalPrice?: number },
  coupons: Coupon[]
): EffectiveCoursePrice {
  const basePrice = Math.max(0, Number(course.price) || 0);
  const baseOriginal =
    course.originalPrice && course.originalPrice > basePrice
      ? course.originalPrice
      : basePrice;

  if (basePrice <= 0) {
    return {
      originalPrice: baseOriginal,
      finalPrice: 0,
      discountAmount: 0,
      discountPercent: 0,
      appliedCoupon: null,
    };
  }

  let bestCoupon: Coupon | null = null;
  let bestDiscount = 0;

  for (const coupon of coupons) {
    if (!coupon.autoApply) continue;
    if (!isCouponValidForCourse(coupon, course.id)) continue;
    const discount = getCouponDiscountAmount(coupon, basePrice);
    if (discount > bestDiscount) {
      bestDiscount = discount;
      bestCoupon = coupon;
    }
  }

  const finalPrice = Math.max(0, basePrice - bestDiscount);
  const originalPrice = bestDiscount > 0 ? Math.max(baseOriginal, basePrice) : baseOriginal;
  const discountTotal = Math.max(0, originalPrice - finalPrice);
  const discountPercent =
    originalPrice > 0 ? Math.round((discountTotal / originalPrice) * 100) : 0;

  return {
    originalPrice,
    finalPrice,
    discountAmount: bestDiscount,
    discountPercent,
    appliedCoupon: bestCoupon,
  };
}

export async function fetchCouponsFromSupabase(): Promise<Coupon[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !Array.isArray(data)) {
    if (error) {
      console.warn('[CursaQI Cupons] Tabela coupons indisponível ou bloqueada por RLS:', error.message);
    }
    return [];
  }

  return (data as DbCouponRow[]).map(mapCouponRow);
}

export async function createCouponInSupabase(
  coupon: Omit<Coupon, 'id' | 'uses'>
): Promise<Coupon | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('coupons')
      .insert({
        code: coupon.code.toUpperCase().trim(),
        type: coupon.type,
        value: coupon.value,
        active: coupon.active,
        auto_apply: Boolean(coupon.autoApply),
        course_id: coupon.courseId || null,
        expires_at: coupon.expiresAt || null,
      })
      .select('*')
      .maybeSingle();

    if (error || !data) {
      console.warn('[CursaQI Cupons] Erro ao criar cupom no Supabase:', error?.message);
      return null;
    }
    return mapCouponRow(data as DbCouponRow);
  } catch (err) {
    console.warn('[CursaQI Cupons] Exceção ao criar cupom:', err);
    return null;
  }
}

export async function updateCouponActiveInSupabase(
  couponId: string,
  active: boolean
): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('coupons')
      .update({ active, updated_at: new Date().toISOString() })
      .eq('id', couponId);
    if (error) {
      console.warn('[CursaQI Cupons] Erro ao atualizar cupom:', error.message);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function deleteCouponInSupabase(couponId: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('coupons').delete().eq('id', couponId);
    if (error) {
      console.warn('[CursaQI Cupons] Erro ao remover cupom:', error.message);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function incrementCouponUseInSupabase(code: string): Promise<void> {
  if (!supabase || !code.trim()) return;
  try {
    await supabase.rpc('increment_coupon_use', { coupon_code: code.trim().toUpperCase() });
  } catch {
    // Fallback silencioso caso a função RPC ainda não tenha sido criada
  }
}
