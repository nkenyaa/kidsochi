import { supabase } from '@/integrations/supabase/client';
import type { Attachment } from '@/types';

export interface UploadResult {
  success: boolean;
  attachment?: Attachment;
  error?: string;
}

const getFileType = (mimeType: string): Attachment['type'] => {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  return 'document';
};

export const storageService = {
  async uploadHomeworkAttachment(
    file: File,
    homeworkId: string,
    userId: string
  ): Promise<UploadResult> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${homeworkId}/${userId}/${Date.now()}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from('homework')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('Upload error:', error);
      return { success: false, error: error.message };
    }

    const { data: urlData } = supabase.storage
      .from('homework')
      .getPublicUrl(data.path);

    const attachment: Attachment = {
      id: crypto.randomUUID(),
      name: file.name,
      url: urlData.publicUrl,
      type: getFileType(file.type),
      size: file.size,
    };

    return { success: true, attachment };
  },

  async uploadSubmissionAttachment(
    file: File,
    homeworkId: string,
    childId: string
  ): Promise<UploadResult> {
    const fileExt = file.name.split('.').pop();
    const fileName = `submissions/${homeworkId}/${childId}/${Date.now()}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from('homework')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('Upload error:', error);
      return { success: false, error: error.message };
    }

    const { data: urlData } = supabase.storage
      .from('homework')
      .getPublicUrl(data.path);

    const attachment: Attachment = {
      id: crypto.randomUUID(),
      name: file.name,
      url: urlData.publicUrl,
      type: getFileType(file.type),
      size: file.size,
    };

    return { success: true, attachment };
  },

  async deleteAttachment(bucket: string, path: string): Promise<boolean> {
    const { error } = await supabase.storage.from(bucket).remove([path]);
    
    if (error) {
      console.error('Delete error:', error);
      return false;
    }

    return true;
  },

  getSignedUrl: async (bucket: string, path: string, expiresIn = 3600): Promise<string | null> => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, expiresIn);

    if (error) {
      console.error('Signed URL error:', error);
      return null;
    }

    return data.signedUrl;
  },
};