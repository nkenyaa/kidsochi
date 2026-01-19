// Album Store with Private Albums, Consents, and Moderation
import type { Album, Photo, Consent, Student } from '@/types';

// Extended types for private albums
export type AlbumVisibility = 'public' | 'internal' | 'targeted';
export type PhotoModerationStatus = 'pending' | 'approved' | 'hidden';

export interface ExtendedPhoto extends Photo {
  studentIds?: string[]; // Students visible in this photo
  moderationStatus: PhotoModerationStatus;
  uploadedBy: string;
  uploadedAt: Date;
}

export interface ExtendedAlbum extends Album {
  visibility: AlbumVisibility;
  targetGroupIds?: string[]; // For targeted visibility
  photos: ExtendedPhoto[];
}

export interface StudentConsent {
  studentId: string;
  studentName: string;
  groupId: string;
  consents: {
    photo_public: boolean;
    photo_internal: boolean;
    data_processing: boolean;
  };
  updatedAt: Date;
}

// Visibility labels in Russian
export const visibilityLabels: Record<AlbumVisibility, string> = {
  public: 'Публичный',
  internal: 'Внутренний',
  targeted: 'Для группы',
};

export const moderationStatusLabels: Record<PhotoModerationStatus, string> = {
  pending: 'На модерации',
  approved: 'Одобрено',
  hidden: 'Скрыто',
};

// Mock students with group assignments
export const mockStudentsWithGroups: Array<{ id: string; name: string; groupId: string; groupName: string }> = [
  { id: 'student-1', name: 'Иванов Артём', groupId: 'group-1', groupName: 'Солнышки (3-4 года)' },
  { id: 'student-2', name: 'Петрова Мария', groupId: 'group-1', groupName: 'Солнышки (3-4 года)' },
  { id: 'student-3', name: 'Сидоров Дима', groupId: 'group-1', groupName: 'Солнышки (3-4 года)' },
  { id: 'student-4', name: 'Козлова Анна', groupId: 'group-2', groupName: 'Звёздочки (5-6 лет)' },
  { id: 'student-5', name: 'Николаев Максим', groupId: 'group-2', groupName: 'Звёздочки (5-6 лет)' },
  { id: 'student-6', name: 'Фёдорова Софья', groupId: 'group-3', groupName: 'Умники (7-8 лет)' },
];

// Mock consents - some students have missing consents
const initialConsents: StudentConsent[] = [
  {
    studentId: 'student-1',
    studentName: 'Иванов Артём',
    groupId: 'group-1',
    consents: { photo_public: true, photo_internal: true, data_processing: true },
    updatedAt: new Date('2025-09-01'),
  },
  {
    studentId: 'student-2',
    studentName: 'Петрова Мария',
    groupId: 'group-1',
    consents: { photo_public: false, photo_internal: true, data_processing: true }, // No public photos!
    updatedAt: new Date('2025-09-01'),
  },
  {
    studentId: 'student-3',
    studentName: 'Сидоров Дима',
    groupId: 'group-1',
    consents: { photo_public: false, photo_internal: false, data_processing: true }, // No photos at all!
    updatedAt: new Date('2025-08-15'),
  },
  {
    studentId: 'student-4',
    studentName: 'Козлова Анна',
    groupId: 'group-2',
    consents: { photo_public: true, photo_internal: true, data_processing: true },
    updatedAt: new Date('2025-09-02'),
  },
  {
    studentId: 'student-5',
    studentName: 'Николаев Максим',
    groupId: 'group-2',
    consents: { photo_public: true, photo_internal: true, data_processing: true },
    updatedAt: new Date('2025-09-02'),
  },
  {
    studentId: 'student-6',
    studentName: 'Фёдорова Софья',
    groupId: 'group-3',
    consents: { photo_public: false, photo_internal: true, data_processing: true },
    updatedAt: new Date('2025-09-03'),
  },
];

// Mock photos with student associations
const mockExtendedPhotos: ExtendedPhoto[] = [
  {
    id: 'photo-1',
    url: '/placeholder.svg',
    thumbnailUrl: '/placeholder.svg',
    caption: 'Групповое занятие',
    order: 1,
    studentIds: ['student-1', 'student-2', 'student-3'],
    moderationStatus: 'approved',
    uploadedBy: 'teacher-1',
    uploadedAt: new Date('2026-01-10'),
  },
  {
    id: 'photo-2',
    url: '/placeholder.svg',
    thumbnailUrl: '/placeholder.svg',
    caption: 'Творческий мастер-класс',
    order: 2,
    studentIds: ['student-1', 'student-4'],
    moderationStatus: 'approved',
    uploadedBy: 'teacher-1',
    uploadedAt: new Date('2026-01-10'),
  },
  {
    id: 'photo-3',
    url: '/placeholder.svg',
    thumbnailUrl: '/placeholder.svg',
    caption: 'Физкультура на свежем воздухе',
    order: 3,
    studentIds: ['student-2'],
    moderationStatus: 'approved',
    uploadedBy: 'teacher-2',
    uploadedAt: new Date('2026-01-11'),
  },
  {
    id: 'photo-4',
    url: '/placeholder.svg',
    thumbnailUrl: '/placeholder.svg',
    caption: 'Подготовка к празднику',
    order: 4,
    studentIds: ['student-5', 'student-6'],
    moderationStatus: 'pending', // Awaiting moderation
    uploadedBy: 'teacher-1',
    uploadedAt: new Date('2026-01-15'),
  },
  {
    id: 'photo-5',
    url: '/placeholder.svg',
    thumbnailUrl: '/placeholder.svg',
    caption: 'Новогодний утренник',
    order: 5,
    studentIds: ['student-1', 'student-2', 'student-3', 'student-4'],
    moderationStatus: 'approved',
    uploadedBy: 'admin',
    uploadedAt: new Date('2025-12-25'),
  },
  {
    id: 'photo-6',
    url: '/placeholder.svg',
    thumbnailUrl: '/placeholder.svg',
    caption: 'Скрытое фото (нарушение правил)',
    order: 6,
    studentIds: ['student-3'],
    moderationStatus: 'hidden', // Hidden by admin
    uploadedBy: 'teacher-2',
    uploadedAt: new Date('2026-01-12'),
  },
];

// Mock private albums
const initialAlbums: ExtendedAlbum[] = [
  {
    id: 'album-1',
    title: 'Новогодний утренник 2025',
    description: 'Волшебный праздник с Дедом Морозом и Снегурочкой',
    coverImage: '/placeholder.svg',
    photos: [mockExtendedPhotos[4], mockExtendedPhotos[0]],
    groupId: 'group-1',
    targetGroupIds: ['group-1', 'group-2'],
    eventDate: new Date('2025-12-25'),
    createdBy: 'admin',
    isPublic: false,
    isApproved: true,
    createdAt: new Date('2025-12-26'),
    visibility: 'internal',
  },
  {
    id: 'album-2',
    title: 'Занятия группы Солнышки',
    description: 'Ежедневные занятия и творческие мастер-классы',
    coverImage: '/placeholder.svg',
    photos: [mockExtendedPhotos[0], mockExtendedPhotos[1], mockExtendedPhotos[2]],
    groupId: 'group-1',
    targetGroupIds: ['group-1'],
    eventDate: new Date('2026-01-10'),
    createdBy: 'teacher-1',
    isPublic: false,
    isApproved: true,
    createdAt: new Date('2026-01-10'),
    visibility: 'targeted',
  },
  {
    id: 'album-3',
    title: 'Звёздочки на прогулке',
    description: 'Зимние прогулки и игры на свежем воздухе',
    coverImage: '/placeholder.svg',
    photos: [mockExtendedPhotos[3]],
    groupId: 'group-2',
    targetGroupIds: ['group-2'],
    eventDate: new Date('2026-01-15'),
    createdBy: 'teacher-2',
    isPublic: false,
    isApproved: false, // Pending approval
    createdAt: new Date('2026-01-15'),
    visibility: 'targeted',
  },
  {
    id: 'album-4',
    title: 'День открытых дверей',
    description: 'Публичное мероприятие для всех желающих',
    coverImage: '/placeholder.svg',
    photos: [mockExtendedPhotos[1], mockExtendedPhotos[4]],
    eventDate: new Date('2026-01-05'),
    createdBy: 'admin',
    isPublic: true,
    isApproved: true,
    createdAt: new Date('2026-01-05'),
    visibility: 'public',
  },
  {
    id: 'album-5',
    title: 'Занятия группы Умники',
    description: 'Подготовка к школе и развивающие игры',
    coverImage: '/placeholder.svg',
    photos: [mockExtendedPhotos[3], mockExtendedPhotos[5]],
    groupId: 'group-3',
    targetGroupIds: ['group-3'],
    eventDate: new Date('2026-01-12'),
    createdBy: 'teacher-1',
    isPublic: false,
    isApproved: true,
    createdAt: new Date('2026-01-12'),
    visibility: 'targeted',
  },
];

// Storage keys
const ALBUMS_KEY = 'kids_academy_albums';
const CONSENTS_KEY = 'kids_academy_consents';

// Initialize from localStorage or use defaults
const loadAlbums = (): ExtendedAlbum[] => {
  try {
    const stored = localStorage.getItem(ALBUMS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((a: ExtendedAlbum) => ({
        ...a,
        eventDate: new Date(a.eventDate),
        createdAt: new Date(a.createdAt),
        photos: a.photos.map((p: ExtendedPhoto) => ({
          ...p,
          uploadedAt: new Date(p.uploadedAt),
        })),
      }));
    }
  } catch (e) {
    console.error('Failed to load albums', e);
  }
  return initialAlbums;
};

const loadConsents = (): StudentConsent[] => {
  try {
    const stored = localStorage.getItem(CONSENTS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((c: StudentConsent) => ({
        ...c,
        updatedAt: new Date(c.updatedAt),
      }));
    }
  } catch (e) {
    console.error('Failed to load consents', e);
  }
  return initialConsents;
};

// Store state
let albums = loadAlbums();
let consents = loadConsents();

// Persist helpers
const persistAlbums = () => {
  localStorage.setItem(ALBUMS_KEY, JSON.stringify(albums));
};

const persistConsents = () => {
  localStorage.setItem(CONSENTS_KEY, JSON.stringify(consents));
};

// Album operations
export const albumStore = {
  // Get all albums (for admin)
  getAllAlbums: (): ExtendedAlbum[] => albums,

  // Get albums visible to a user based on role and group
  getAlbumsForUser: (
    userRole: 'parent' | 'student' | 'teacher' | 'admin',
    userGroupIds: string[] = []
  ): ExtendedAlbum[] => {
    if (userRole === 'admin') {
      return albums;
    }

    return albums.filter((album) => {
      // Public albums are visible to all
      if (album.visibility === 'public' && album.isApproved) {
        return true;
      }

      // Internal albums visible to all authenticated users
      if (album.visibility === 'internal' && album.isApproved) {
        return true;
      }

      // Targeted albums visible only to specific groups
      if (album.visibility === 'targeted' && album.isApproved) {
        return album.targetGroupIds?.some((gid) => userGroupIds.includes(gid));
      }

      // Teachers can see pending albums they created
      if (userRole === 'teacher' && !album.isApproved) {
        return album.createdBy === 'teacher-1' || album.createdBy === 'teacher-2';
      }

      return false;
    });
  },

  // Get single album
  getAlbum: (id: string): ExtendedAlbum | undefined => {
    return albums.find((a) => a.id === id);
  },

  // Create album
  createAlbum: (album: Omit<ExtendedAlbum, 'id' | 'createdAt' | 'isApproved'>): ExtendedAlbum => {
    const newAlbum: ExtendedAlbum = {
      ...album,
      id: `album-${Date.now()}`,
      createdAt: new Date(),
      isApproved: false, // Needs admin approval
    };
    albums = [newAlbum, ...albums];
    persistAlbums();
    return newAlbum;
  },

  // Update album
  updateAlbum: (id: string, updates: Partial<ExtendedAlbum>): ExtendedAlbum | null => {
    const index = albums.findIndex((a) => a.id === id);
    if (index === -1) return null;
    albums[index] = { ...albums[index], ...updates };
    persistAlbums();
    return albums[index];
  },

  // Delete album
  deleteAlbum: (id: string): boolean => {
    const index = albums.findIndex((a) => a.id === id);
    if (index === -1) return false;
    albums.splice(index, 1);
    persistAlbums();
    return true;
  },

  // Add photos to album
  addPhotos: (albumId: string, photos: ExtendedPhoto[]): boolean => {
    const album = albums.find((a) => a.id === albumId);
    if (!album) return false;
    album.photos = [...album.photos, ...photos];
    persistAlbums();
    return true;
  },

  // Update photo moderation status
  updatePhotoStatus: (
    albumId: string,
    photoId: string,
    status: PhotoModerationStatus
  ): boolean => {
    const album = albums.find((a) => a.id === albumId);
    if (!album) return false;
    const photo = album.photos.find((p) => p.id === photoId);
    if (!photo) return false;
    photo.moderationStatus = status;
    persistAlbums();
    return true;
  },

  // Approve album
  approveAlbum: (id: string): boolean => {
    const album = albums.find((a) => a.id === id);
    if (!album) return false;
    album.isApproved = true;
    persistAlbums();
    return true;
  },

  // Get pending albums for moderation
  getPendingAlbums: (): ExtendedAlbum[] => {
    return albums.filter((a) => !a.isApproved);
  },

  // Get photos pending moderation
  getPendingPhotos: (): Array<{ album: ExtendedAlbum; photo: ExtendedPhoto }> => {
    const result: Array<{ album: ExtendedAlbum; photo: ExtendedPhoto }> = [];
    albums.forEach((album) => {
      album.photos.forEach((photo) => {
        if (photo.moderationStatus === 'pending') {
          result.push({ album, photo });
        }
      });
    });
    return result;
  },
};

// Consent operations
export const consentStore = {
  // Get all consents
  getAllConsents: (): StudentConsent[] => consents,

  // Get consent for a specific student
  getStudentConsent: (studentId: string): StudentConsent | undefined => {
    return consents.find((c) => c.studentId === studentId);
  },

  // Get consents by group
  getConsentsByGroup: (groupId: string): StudentConsent[] => {
    return consents.filter((c) => c.groupId === groupId);
  },

  // Update consent
  updateConsent: (
    studentId: string,
    updates: Partial<StudentConsent['consents']>
  ): StudentConsent | null => {
    const index = consents.findIndex((c) => c.studentId === studentId);
    if (index === -1) return null;
    consents[index] = {
      ...consents[index],
      consents: { ...consents[index].consents, ...updates },
      updatedAt: new Date(),
    };
    persistConsents();
    return consents[index];
  },

  // Check if photo can be shown to user based on consent
  canShowPhoto: (
    photo: ExtendedPhoto,
    visibility: AlbumVisibility,
    viewerStudentIds: string[] = []
  ): { canShow: boolean; needsBlur: boolean; blockedStudents: string[] } => {
    if (!photo.studentIds || photo.studentIds.length === 0) {
      return { canShow: true, needsBlur: false, blockedStudents: [] };
    }

    const blockedStudents: string[] = [];

    photo.studentIds.forEach((studentId) => {
      const consent = consents.find((c) => c.studentId === studentId);
      if (!consent) {
        // No consent record - block by default
        blockedStudents.push(studentId);
        return;
      }

      // Check consent based on visibility
      if (visibility === 'public' && !consent.consents.photo_public) {
        blockedStudents.push(studentId);
      } else if (
        (visibility === 'internal' || visibility === 'targeted') &&
        !consent.consents.photo_internal
      ) {
        blockedStudents.push(studentId);
      }
    });

    // If viewer is one of the students in photo, always show (their own photos)
    const isViewerInPhoto = photo.studentIds.some((sid) => viewerStudentIds.includes(sid));
    if (isViewerInPhoto) {
      return { canShow: true, needsBlur: false, blockedStudents: [] };
    }

    // If all students in photo have blocked consent, hide completely
    if (blockedStudents.length === photo.studentIds.length) {
      return { canShow: false, needsBlur: false, blockedStudents };
    }

    // If some students blocked, blur the photo
    if (blockedStudents.length > 0) {
      return { canShow: true, needsBlur: true, blockedStudents };
    }

    return { canShow: true, needsBlur: false, blockedStudents: [] };
  },

  // Get students with missing consents
  getStudentsWithMissingConsents: (): StudentConsent[] => {
    return consents.filter(
      (c) => !c.consents.photo_public || !c.consents.photo_internal || !c.consents.data_processing
    );
  },
};

// Groups for filtering
export const mockGroups = [
  { id: 'group-1', name: 'Солнышки (3-4 года)' },
  { id: 'group-2', name: 'Звёздочки (5-6 лет)' },
  { id: 'group-3', name: 'Умники (7-8 лет)' },
];
