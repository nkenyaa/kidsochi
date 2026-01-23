import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Image, Video, Music, X, Upload, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { storageService } from '@/services/storage';
import { toast } from 'sonner';
import type { Attachment } from '@/types';

interface HomeworkFileUploadProps {
  homeworkId: string;
  uploaderId: string;
  type: 'homework' | 'submission';
  childId?: string;
  existingAttachments?: Attachment[];
  onAttachmentsChange: (attachments: Attachment[]) => void;
  disabled?: boolean;
  maxFiles?: number;
  maxSizeMB?: number;
}

export const HomeworkFileUpload: React.FC<HomeworkFileUploadProps> = ({
  homeworkId,
  uploaderId,
  type,
  childId,
  existingAttachments = [],
  onAttachmentsChange,
  disabled = false,
  maxFiles = 5,
  maxSizeMB = 10,
}) => {
  const [attachments, setAttachments] = useState<Attachment[]>(existingAttachments);
  const [uploading, setUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const remainingSlots = maxFiles - attachments.length;
    if (remainingSlots <= 0) {
      toast.error(`Максимум ${maxFiles} файлов`);
      return;
    }

    const filesToUpload = Array.from(files).slice(0, remainingSlots);
    const validFiles = filesToUpload.filter((file) => {
      if (file.size > maxSizeMB * 1024 * 1024) {
        toast.error(`${file.name} превышает ${maxSizeMB}МБ`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    setUploading(true);
    const newAttachments: Attachment[] = [];

    for (const file of validFiles) {
      try {
        const result = type === 'submission' && childId
          ? await storageService.uploadSubmissionAttachment(file, homeworkId, childId)
          : await storageService.uploadHomeworkAttachment(file, homeworkId, uploaderId);

        if (result.success && result.attachment) {
          newAttachments.push(result.attachment);
        } else {
          toast.error(`Ошибка загрузки ${file.name}`);
        }
      } catch (error) {
        console.error('Upload error:', error);
        toast.error(`Ошибка загрузки ${file.name}`);
      }
    }

    const updated = [...attachments, ...newAttachments];
    setAttachments(updated);
    onAttachmentsChange(updated);
    setUploading(false);

    if (newAttachments.length > 0) {
      toast.success(`Загружено ${newAttachments.length} файл(ов)`);
    }
  };

  const removeAttachment = (id: string) => {
    const updated = attachments.filter((a) => a.id !== id);
    setAttachments(updated);
    onAttachmentsChange(updated);
  };

  const getFileIcon = (type: Attachment['type']) => {
    switch (type) {
      case 'image': return Image;
      case 'video': return Video;
      case 'audio': return Music;
      default: return FileText;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} Б`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
  };

  return (
    <div className="space-y-3">
      {/* Drop Zone */}
      <motion.div
        whileHover={{ scale: disabled ? 1 : 1.01 }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          if (!disabled && !uploading) handleFiles(e.dataTransfer.files);
        }}
        onClick={() => !disabled && !uploading && inputRef.current?.click()}
        className={cn(
          'relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200',
          isDragOver
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-primary/50 hover:bg-secondary/50',
          (disabled || uploading) && 'opacity-50 cursor-not-allowed'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          disabled={disabled || uploading}
          className="hidden"
          accept="image/*,application/pdf,.doc,.docx,.txt"
        />

        <div className="flex flex-col items-center gap-2">
          {uploading ? (
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          ) : (
            <Upload className="w-8 h-8 text-muted-foreground" />
          )}
          <div>
            <p className="text-sm font-medium">
              {uploading ? 'Загрузка...' : 'Прикрепить файлы'}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Макс. {maxSizeMB}МБ, до {maxFiles} файлов
            </p>
          </div>
        </div>
      </motion.div>

      {/* Attachments List */}
      <AnimatePresence>
        {attachments.length > 0 && (
          <div className="space-y-2">
            {attachments.map((att) => {
              const Icon = getFileIcon(att.type);
              return (
                <motion.div
                  key={att.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-secondary"
                >
                  <div className="w-10 h-10 rounded-lg bg-background flex items-center justify-center">
                    {att.type === 'image' ? (
                      <img
                        src={att.url}
                        alt={att.name}
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                    ) : (
                      <Icon className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{att.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(att.size)}
                    </p>
                  </div>
                  {!disabled && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeAttachment(att.id);
                      }}
                      className="p-2 rounded-lg hover:bg-background transition-colors"
                    >
                      <X className="w-4 h-4 text-muted-foreground" />
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};