export type CourseCategory = string;

export type CourseLevel = 'Iniciante' | 'Intermediário' | 'Avançado';

export type CourseStatus = 'Publicado' | 'Rascunho';

export type UserRole = 'student' | 'instructor' | 'admin';

export interface LessonMaterial {
  id: string;
  title: string;
  type: 'pdf' | 'zip' | 'doc';
  size: string;
  url?: string;
}

export interface LessonReply {
  id: string;
  author: string;
  role: UserRole;
  content: string;
  createdAt: string;
}

export interface LessonComment {
  id: string;
  author: string;
  content: string;
  createdAt: string;
  replies?: LessonReply[];
}

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  type: 'video' | 'pdf';
  wistiaUrl: string;
  thumbnailUrl: string;
  imagekitUrl: string;
  summary: string;
  isPreview?: boolean;
  releaseDate?: string; // YYYY-MM-DD (drip scheduling)
  materials: LessonMaterial[];
  comments: LessonComment[];
}

export interface CourseModule {
  id: string;
  title: string;
  durationLabel: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  code: string;
  title: string;
  shortDescription: string;
  category: CourseCategory;
  level: CourseLevel;
  instructor: string;
  instructorRole: string;
  instructorBio: string;
  instructorAvatar?: string;
  rating: number;
  reviewCount: number;
  enrolledCount: number;
  hours: number;
  totalDurationLabel: string;
  price: number; // 0 means Gratuito
  originalPrice?: number;
  imageUrl: string;
  imagekitUrl: string;
  status: CourseStatus;
  featured?: boolean;
  bestsellerScore: number;
  createdAt: string;
  prerequisites?: string[];
  learningOutcomes: string[];
  includes: string[];
  modules: CourseModule[];
}

export interface Enrollment {
  courseId: string;
  enrolledAt: string;
  completedLessonIds: string[];
  favoriteLessonIds?: string[];
  lessonPositions?: Record<string, number>;
  quizScores?: Record<string, number>;
  lastLessonId?: string;
  notes: Record<string, string>;
}

export interface Certificate {
  id: string;
  courseId: string;
  courseTitle: string;
  studentName: string;
  hours: number;
  issuedAt: string;
  validationCode: string;
  theme: 'primary' | 'secondary';
}

export type PaymentMethod = 'mpesa' | 'emola' | 'card' | 'bank';

export interface PaymentMethodOption {
  id: string;
  name: string;
  type: PaymentMethod;
  accountName?: string;
  phone?: string;
  bank?: string;
  accountNumber?: string;
  instructions?: string;
  isActive: boolean;
  displayOrder: number;
}

export type OrderStatus = 'Aprovado' | 'Aguardando comprovativo' | 'Recusado';

export interface TransactionOrder {
  id: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  courseTitle: string;
  method: PaymentMethod;
  methodLabel: string;
  methodDetail: string;
  amount: number;
  originalAmount: number;
  discountAmount: number;
  couponCode?: string;
  receiptUrl?: string;
  status: OrderStatus;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  uses: number;
  active: boolean;
  autoApply?: boolean;
  courseId?: string;
  expiresAt?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  avatarUrl: string;
  role: UserRole;
  location: string;
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  role: UserRole;
  location: string;
  planType: 'gratuito' | 'pago';
  favorites: string[];
  enrollments: Enrollment[];
  progressPercent: number;
}

export interface CookiePreferences {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
}

export interface CourseReview {
  id: string;
  courseId: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  link?: string;
  type: 'progress' | 'certificate' | 'reply' | 'order' | 'course';
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface CourseBundle {
  id: string;
  title: string;
  subtitle: string;
  courseIds: string[];
  price: number;
  originalPrice: number;
  endsInLabel: string;
}
