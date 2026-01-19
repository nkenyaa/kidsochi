import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Images, Newspaper, ChevronRight, Plus, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { useTranslation } from '@/i18n';
import { albumStore, mockGroups } from '@/data/album-store';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

const TeacherContent = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'albums' | 'news'>('albums');
  
  const teacherAlbums = albumStore.getAlbumsForUser('teacher', mockGroups.map(g => g.id));
  
  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="glass-strong safe-top sticky top-0 z-40">
        <div className="px-4 py-4"><h1 className="font-display text-xl font-bold">{t('nav.content')}</h1></div>
        <div className="px-4 pb-3">
          <div className="flex gap-2">
            <button onClick={() => setActiveTab('albums')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === 'albums' ? 'bg-primary text-primary-foreground' : 'bg-muted/50 text-muted-foreground hover:bg-muted'}`}><Images className="w-4 h-4" />Фотоальбомы</button>
            <button onClick={() => setActiveTab('news')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === 'news' ? 'bg-primary text-primary-foreground' : 'bg-muted/50 text-muted-foreground hover:bg-muted'}`}><Newspaper className="w-4 h-4" />Публикации</button>
          </div>
        </div>
      </header>
      
      <main className="p-4 space-y-4">
        {activeTab === 'albums' ? (
          <>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-foreground">Мои альбомы ({teacherAlbums.length})</h2>
              <Button asChild size="sm" className="gap-2"><Link to="/teacher/albums"><Plus className="w-4 h-4" />Создать</Link></Button>
            </div>
            
            {teacherAlbums.length === 0 ? (
              <GlassCard className="text-center py-12">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-muted flex items-center justify-center mb-4"><Images className="w-8 h-8 text-muted-foreground" /></div>
                <h3 className="font-semibold mb-2">Нет альбомов</h3>
                <p className="text-sm text-muted-foreground mb-4">Создайте фотоальбом для ваших групп</p>
                <Button asChild><Link to="/teacher/albums">Создать альбом</Link></Button>
              </GlassCard>
            ) : (
              <div className="grid gap-3">
                {teacherAlbums.slice(0, 5).map((album, index) => (
                  <motion.div key={album.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
                    <Link to="/teacher/albums">
                      <GlassCard className="p-4 hover:bg-secondary/50 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center"><Images className="w-6 h-6 text-muted-foreground" /></div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-foreground line-clamp-1">{album.title}</h3>
                            <p className="text-sm text-muted-foreground">{album.photos.length} фото • {format(new Date(album.createdAt), 'd MMM yyyy', { locale: ru })}</p>
                            <div className="flex items-center gap-2 mt-1">{album.isApproved ? <Chip variant="green" size="sm">Опубликован</Chip> : <Chip variant="yellow" size="sm">На модерации</Chip>}</div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-muted-foreground" />
                        </div>
                      </GlassCard>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        ) : (
          <GlassCard className="text-center py-12">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-muted flex items-center justify-center mb-4"><Newspaper className="w-8 h-8 text-muted-foreground" /></div>
            <h3 className="font-semibold mb-2">Публикации для групп</h3>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">Скоро вы сможете создавать объявления для родителей ваших групп</p>
          </GlassCard>
        )}
      </main>
      
      <GlassBottomNav variant="teacher" />
    </div>
  );
};

export default TeacherContent;