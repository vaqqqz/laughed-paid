import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useDebounce } from 'use-debounce';
import { Shield, Search, Eye, Check, X, Calendar, MessageCircle } from 'lucide-react';
import { Layout } from '../components/layout/Header';
import { getVideos, updateVideoStatus } from '../services/firebase';
import type { Video } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { VideoCardSkeleton } from '../components/ui/Skeleton';
import { formatDate, getStatusColor, getStatusLabel } from '../utils/helpers';
import { RejectModal } from '../components/modals/RejectModal';

export const ModeratorPage = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [showReject, setShowReject] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch] = useDebounce(searchTerm, 300);
  const [filterStatus, setFilterStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');

  useEffect(() => {
    loadVideos();
  }, [filterStatus]);

  const loadVideos = async () => {
    setLoading(true);
    try {
      const { videos: fetchedVideos } = await getVideos(filterStatus);
      setVideos(fetchedVideos);
    } catch (error) {
      console.error('Error loading videos:', error);
      toast.error('Ошибка загрузки видео');
    } finally {
      setLoading(false);
    }
  };

  const filteredVideos = videos.filter(
    (video) =>
      video.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      video.telegram.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      video.description.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  const handleApprove = async (video: Video) => {
    try {
      await updateVideoStatus(video.id, 'approved');
      toast.success('Видео одобрено');
      setSelectedVideo(null);
      loadVideos();
    } catch (error) {
      console.error('Error approving video:', error);
      toast.error('Ошибка при одобрении');
    }
  };

  const handleReject = async (video: Video, reason: string) => {
    try {
      await updateVideoStatus(video.id, 'rejected', { rejectionReason: reason });
      toast.success('Видео отклонено');
      setShowReject(false);
      setSelectedVideo(null);
      loadVideos();
    } catch (error) {
      console.error('Error rejecting video:', error);
      toast.error('Ошибка при отклонении');
    }
  };

  const openRejectModal = (video: Video) => {
    setSelectedVideo(video);
    setShowReject(true);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-purple-400" />
              </div>
              Панель модератора
            </h1>
            <p className="text-gray-400 text-sm mt-1">Модерация видео перед эфиром</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <Input
              placeholder="Поиск по названию или Telegram"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex gap-2">
            {(['pending', 'approved', 'rejected'] as const).map((status) => (
              <Button
                key={status}
                variant={filterStatus === status ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setFilterStatus(status)}
              >
                {status === 'pending' && 'Ожидают'}
                {status === 'approved' && 'Одобрены'}
                {status === 'rejected' && 'Отклонены'}
              </Button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <VideoCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredVideos.length === 0 ? (
          <EmptyState
            icon={<Shield className="w-10 h-10 text-gray-500" />}
            title="Нет видео для модерации"
            description={
              filterStatus === 'pending'
                ? 'Все видео проверены'
                : 'Нет видео в этой категории'
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {filteredVideos.map((video, index) => (
                <motion.div
                  key={video.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card
                    hoverable
                    onClick={() => setSelectedVideo(video)}
                    className="overflow-hidden"
                  >
                    <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden mb-4">
                      <video
                        src={video.videoUrl}
                        className="w-full h-full object-cover"
                        muted
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/20 transition-colors">
                        <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                          <Eye className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      <div className="absolute top-2 right-2">
                        <span className={`px-2 py-1 text-xs rounded ${getStatusColor(video.status)}`}>
                          {getStatusLabel(video.status)}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-white font-medium truncate mb-1">{video.title}</h3>
                    <p className="text-gray-400 text-sm mb-3 truncate">{video.telegram}</p>

                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{formatDate(video.createdAt)}</span>
                    </div>

                    {video.status === 'pending' && (
                      <div className="flex gap-2 mt-4 pt-4 border-t border-gray-800">
                        <Button
                          variant="success"
                          size="sm"
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleApprove(video);
                          }}
                        >
                          <Check className="w-4 h-4 mr-1" />
                          Одобрить
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            openRejectModal(video);
                          }}
                        >
                          <X className="w-4 h-4 mr-1" />
                          Отклонить
                        </Button>
                      </div>
                    )}
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        <motion.div
          key={selectedVideo?.id || 'empty'}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
        </motion.div>

        {selectedVideo && !showReject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80" onClick={() => setSelectedVideo(null)}>
            <div className="bg-[#1A1A1A] border border-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="p-4 border-b border-gray-800 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-white truncatemax-w-[60%]">{selectedVideo.title}</h2>
                <button onClick={() => setSelectedVideo(null)} className="p-2 text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto">
                <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden mb-4">
                  <video
                    src={selectedVideo.videoUrl}
                    className="w-full h-full object-contain"
                    controls
                    autoPlay
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Название</label>
                    <p className="text-white">{selectedVideo.title}</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Telegram</label>
                    <p className="text-white">{selectedVideo.telegram}</p>
                  </div>
                </div>

                {selectedVideo.description && (
                  <div className="mb-4">
                    <label className="text-xs text-gray-500 mb-1 block">Описание</label>
                    <p className="text-gray-300">{selectedVideo.description}</p>
                  </div>
                )}

                <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                  <Calendar className="w-4 h-4" />
                  {formatDate(selectedVideo.createdAt)}
                </div>

                {selectedVideo.status === 'pending' && (
                  <div className="flex gap-3 pt-4 border-t border-gray-800">
                    <Button
                      variant="success"
                      className="flex-1"
                      onClick={() => handleApprove(selectedVideo)}
                    >
                      <Check className="w-5 h-5 mr-2" />
                      Одобрить
                    </Button>
                    <Button
                      variant="danger"
                      className="flex-1"
                      onClick={() => setShowReject(true)}
                    >
                      <X className="w-5 h-5 mr-2" />
                      Отклонить
                    </Button>
                  </div>
                )}

                {selectedVideo.status === 'rejected' && selectedVideo.rejectionReason && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <div className="flex items-center gap-2 text-red-400 mb-2">
                      <MessageCircle className="w-4 h-4" />
                      <span className="text-sm font-medium">Причина отклонения</span>
                    </div>
                    <p className="text-red-300">{selectedVideo.rejectionReason}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <RejectModal
          isOpen={showReject}
          onClose={() => {
            setShowReject(false);
            setSelectedVideo(null);
          }}
          onReject={(reason) => {
            if (selectedVideo) {
              handleReject(selectedVideo, reason);
            }
          }}
        />
      </div>
    </Layout>
  );
};
