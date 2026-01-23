import { supabase } from '@/integrations/supabase/client';

export interface NewsArticle {
  id: string;
  title: string;
  content: string | null;
  coverUrl: string | null;
  targetType: 'public' | 'internal';
  targetId: string | null;
  isPinned: boolean;
  publishedAt: Date | null;
  createdBy: string | null;
  createdAt: Date;
}

const mapNewsRow = (row: any): NewsArticle => ({
  id: row.id,
  title: row.title,
  content: row.content,
  coverUrl: row.cover_url,
  targetType: row.target_type as 'public' | 'internal',
  targetId: row.target_id,
  isPinned: row.is_pinned || false,
  publishedAt: row.published_at ? new Date(row.published_at) : null,
  createdBy: row.created_by,
  createdAt: new Date(row.created_at),
});

export const newsService = {
  async getPublishedNews(limit = 20): Promise<NewsArticle[]> {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .not('published_at', 'is', null)
      .order('is_pinned', { ascending: false })
      .order('published_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching news:', error);
      return [];
    }

    return (data || []).map(mapNewsRow);
  },

  async getUrgentAnnouncements(): Promise<NewsArticle[]> {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .not('published_at', 'is', null)
      .eq('is_pinned', true)
      .order('published_at', { ascending: false })
      .limit(5);

    if (error) {
      console.error('Error fetching urgent announcements:', error);
      return [];
    }

    return (data || []).map(mapNewsRow);
  },

  async getNewsById(id: string): Promise<NewsArticle | null> {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching news by id:', error);
      return null;
    }

    return mapNewsRow(data);
  },

  async createNews(news: Omit<NewsArticle, 'id' | 'createdAt'>): Promise<NewsArticle | null> {
    const { data, error } = await supabase
      .from('news')
      .insert({
        title: news.title,
        content: news.content,
        cover_url: news.coverUrl,
        target_type: news.targetType,
        target_id: news.targetId,
        is_pinned: news.isPinned,
        published_at: news.publishedAt?.toISOString() || null,
        created_by: news.createdBy,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating news:', error);
      return null;
    }

    return mapNewsRow(data);
  },

  async updateNews(id: string, updates: Partial<NewsArticle>): Promise<NewsArticle | null> {
    const updateData: any = {};
    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.content !== undefined) updateData.content = updates.content;
    if (updates.coverUrl !== undefined) updateData.cover_url = updates.coverUrl;
    if (updates.targetType !== undefined) updateData.target_type = updates.targetType;
    if (updates.isPinned !== undefined) updateData.is_pinned = updates.isPinned;
    if (updates.publishedAt !== undefined) updateData.published_at = updates.publishedAt?.toISOString() || null;

    const { data, error } = await supabase
      .from('news')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating news:', error);
      return null;
    }

    return mapNewsRow(data);
  },

  async deleteNews(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('news')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting news:', error);
      return false;
    }

    return true;
  },
};
