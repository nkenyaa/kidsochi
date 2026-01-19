import * as React from 'react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Globe, Lock, Users, Upload, X, Image as ImageIcon } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { FileUpload } from '@/components/ui/file-upload';
import type { ExtendedAlbum, ExtendedPhoto, AlbumVisibility } from '@/data/album-store';
import { mockGroups } from '@/data/album-store';
import { cn } from '@/lib/utils';

interface AlbumFormProps {
  album?: ExtendedAlbum;
  onSave: (data: Partial<ExtendedAlbum>) => void;
  onCancel: () => void;
  isTeacher?: boolean;
}

export const AlbumForm: React.FC<AlbumFormProps> = ({
  album,
  onSave,
  onCancel,
  isTeacher = false,
}) => {
  const [title, setTitle] = useState(album?.title || '');
  const [description, setDescription] = useState(album?.description || '');
  const [visibility, setVisibility] = useState<AlbumVisibility>(
    album?.visibility || 'targeted'
  );
  const [selectedGroups, setSelectedGroups] = useState<string[]>(
    album?.targetGroupIds || []
  );
  const [eventDate, setEventDate] = useState(
    album?.eventDate?.toISOString().split('T')[0] || ''
  );
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Mock uploaded photos
    const newPhotos: ExtendedPhoto[] = uploadedFiles.map((file, index) => ({
      id: `photo-new-${Date.now()}-${index}`,
      url: URL.createObjectURL(file),
      thumbnailUrl: URL.createObjectURL(file),
      caption: file.name.replace(/\.[^/.]+$/, ''),
      order: (album?.photos.length || 0) + index + 1,
      moderationStatus: 'pending' as const,
      uploadedBy: isTeacher ? 'teacher-1' : 'admin',
      uploadedAt: new Date(),
    }));

    onSave({
      title,
      description,
      visibility,
      targetGroupIds: visibility === 'targeted' ? selectedGroups : undefined,
      eventDate: eventDate ? new Date(eventDate) : new Date(),
      photos: album ? [...album.photos, ...newPhotos] : newPhotos,
      coverImage: newPhotos[0]?.thumbnailUrl || album?.coverImage || '/placeholder.svg',
      isPublic: visibility === 'public',
      createdBy: isTeacher ? 'teacher-1' : 'admin',
    });
  };

  const toggleGroup = (groupId: string) => {
    setSelectedGroups((prev) =>
      prev.includes(groupId)
        ? prev.filter((id) => id !== groupId)
        : [...prev, groupId]
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <GlassCard>
        <h3 className="font-semibold text-foreground mb-4">Основная информация</h3>

        <div className="space-y-4">
          <div>
            <Label htmlFor="title">Название альбома *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Новогодний утренник 2025"
              required
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="description">Описание</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Краткое описание альбома..."
              rows={3}
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="eventDate">Дата события *</Label>
            <Input
              id="eventDate"
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              required
              className="mt-1.5"
            />
          </div>
        </div>
      </GlassCard>

      <GlassCard>
        <h3 className="font-semibold text-foreground mb-4">Видимость</h3>

        <div className="grid gap-3">
          {/* Public option - only for admin */}
          {!isTeacher && (
            <label
              className={cn(
                'flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all',
                visibility === 'public'
                  ? 'border-green-500 bg-green-500/5'
                  : 'border-border hover:border-green-500/50'
              )}
            >
              <input
                type="radio"
                name="visibility"
                value="public"
                checked={visibility === 'public'}
                onChange={() => setVisibility('public')}
                className="sr-only"
              />
              <Globe
                className={cn(
                  'w-5 h-5 mt-0.5',
                  visibility === 'public' ? 'text-green-500' : 'text-muted-foreground'
                )}
              />
              <div>
                <p className="font-medium text-foreground">Публичный</p>
                <p className="text-sm text-muted-foreground">
                  Виден всем посетителям сайта
                </p>
              </div>
            </label>
          )}

          {/* Internal option */}
          <label
            className={cn(
              'flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all',
              visibility === 'internal'
                ? 'border-blue-500 bg-blue-500/5'
                : 'border-border hover:border-blue-500/50'
            )}
          >
            <input
              type="radio"
              name="visibility"
              value="internal"
              checked={visibility === 'internal'}
              onChange={() => setVisibility('internal')}
              className="sr-only"
            />
            <Users
              className={cn(
                'w-5 h-5 mt-0.5',
                visibility === 'internal' ? 'text-blue-500' : 'text-muted-foreground'
              )}
            />
            <div>
              <p className="font-medium text-foreground">Внутренний</p>
              <p className="text-sm text-muted-foreground">
                Только для авторизованных пользователей
              </p>
            </div>
          </label>

          {/* Targeted option */}
          <label
            className={cn(
              'flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all',
              visibility === 'targeted'
                ? 'border-purple-500 bg-purple-500/5'
                : 'border-border hover:border-purple-500/50'
            )}
          >
            <input
              type="radio"
              name="visibility"
              value="targeted"
              checked={visibility === 'targeted'}
              onChange={() => setVisibility('targeted')}
              className="sr-only"
            />
            <Lock
              className={cn(
                'w-5 h-5 mt-0.5',
                visibility === 'targeted' ? 'text-purple-500' : 'text-muted-foreground'
              )}
            />
            <div>
              <p className="font-medium text-foreground">Для группы</p>
              <p className="text-sm text-muted-foreground">
                Только для выбранных групп/классов
              </p>
            </div>
          </label>
        </div>

        {/* Group selection for targeted visibility */}
        {visibility === 'targeted' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-4 pt-4 border-t border-border"
          >
            <Label className="mb-3 block">Выберите группы</Label>
            <div className="space-y-2">
              {mockGroups.map((group) => (
                <label
                  key={group.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 cursor-pointer hover:bg-secondary transition-colors"
                >
                  <Checkbox
                    checked={selectedGroups.includes(group.id)}
                    onCheckedChange={() => toggleGroup(group.id)}
                  />
                  <span className="text-sm text-foreground">{group.name}</span>
                </label>
              ))}
            </div>
          </motion.div>
        )}
      </GlassCard>

      <GlassCard>
        <h3 className="font-semibold text-foreground mb-4">Фотографии</h3>

        <FileUpload
          accept="image/*"
          multiple
          maxFiles={20}
          maxSize={10}
          onFilesChange={setUploadedFiles}
        />

        {album && album.photos.length > 0 && (
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-sm text-muted-foreground mb-3">
              Текущие фото: {album.photos.length}
            </p>
            <div className="flex flex-wrap gap-2">
              {album.photos.slice(0, 4).map((photo) => (
                <div
                  key={photo.id}
                  className="w-16 h-16 rounded-lg overflow-hidden bg-secondary"
                >
                  <img
                    src={photo.thumbnailUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
              {album.photos.length > 4 && (
                <div className="w-16 h-16 rounded-lg bg-secondary flex items-center justify-center text-sm text-muted-foreground">
                  +{album.photos.length - 4}
                </div>
              )}
            </div>
          </div>
        )}
      </GlassCard>

      {/* Actions */}
      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          Отмена
        </Button>
        <Button
          type="submit"
          className="flex-1"
          disabled={!title || !eventDate || (visibility === 'targeted' && selectedGroups.length === 0)}
        >
          {album ? 'Сохранить' : 'Создать альбом'}
        </Button>
      </div>

      {isTeacher && (
        <p className="text-xs text-muted-foreground text-center">
          Альбом будет отправлен на модерацию администратору
        </p>
      )}
    </form>
  );
};
