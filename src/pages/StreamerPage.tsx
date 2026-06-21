import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Play, SkipForward, Laugh, Frown, Trophy } from 'lucide-react';
import { Layout } from '../components/layout/Header';
import { getVideos, updateVideoStatus, getShowSettings } from '../services/firebase';
import type { Video } from '../types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDate } from '../utils/helpers';

export const StreamerPage = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [rewardAmount, setRewardAmount] = useState(10);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentVideo = videos[currentIndex];

  useEffect(() => {
    loadVideos();
    loadSettings();
  }, []);

  const loadVideos = async () => {
    setLoading(true);
    try {
      const { videos: fetchedVideos } = await getVideos('approved');
      setVideos(fetchedVideos);
    } catch (error) {
      console.error('Error loading videos:', error);
      toast.error('Ошибка загрузки видео');
    } finally {
      setLoading(false);
    }
  };

  const loadSettings = async () => {
    try {
      const settings = await getShowSettings();
      if (settings) {
        setRewardAmount(settings.rewardAmount);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleArchive = async () => {
    if (!currentVideo) return;

    setProcessing(true);
    try {
      await updateVideoStatus(currentVideo.id, 'archived');
      toast.success('Видео архивировано');
      nextVideo();
      loadVideos();
    } catch (error) {
      console.error('Error archiving video:', error);
      toast.error('Ошибка при архивации');
    } finally {
      setProcessing(false);
    }
  };

  const handleLaugh = async () => {
    if (!currentVideo) return;

    setProcessing(true);
    try {
      await updateVideoStatus(currentVideo.id, 'laughed', { rewardAmount });
      toast.success(`Видео "${currentVideo.title}" - победитель!`);
      nextVideo();
      loadVideos();
    } catch (error) {
      console.error('Error marking laughed:', error);
      toast.error('Ошибка при отметке');
    } finally {
      setProcessing(false);
    }
  };

  const nextVideo = () => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    if (currentIndex < videos.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const prevVideo = () => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400">Загрузка видео...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (videos.length === 0) {
    return (
      <Layout>
        <EmptyState
          icon={<Play className="w-10 h-10 text-gray-500" />}
          title="Нет видео для показа"
          description="Ожидайте новые одобренные видео"
        />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Режим эфира</h1>
            <p className="text-gray-400 text-sm">Смотри видео и отмечай реакцию</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-lg">
              <Trophy className="w-5 h-5 text-yellow-400" />
              <span className="text-green-400 text-sm">Приз:</span>
              <span className="text-white font-bold">${rewardAmount}</span>
            </div>

            <div className="px-4 py-2 bg-gray-800 rounded-lg">
              <span className="text-gray-400 text-sm">
                {currentIndex + 1} / {videos.length}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <motion.div
              key={currentVideo?.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="overflow-hidden">
                <div className="aspect-video bg-black rounded-lg overflow-hidden mb-4">
                  <video
                    ref={videoRef}
                    src={currentVideo?.videoUrl}
                    className="w-full h-full object-contain"
                    controls
                    autoPlay
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
                      {currentVideo?.title}
                    </h2>
                    {currentVideo?.description && (
                      <p className="text-gray-400">{currentVideo.description}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div className="flex items-center gap-2 text-gray-400">
                      <span className="text-purple-400">Telegram:</span>
                      {currentVideo?.telegram}
                    </div>
                    <div className="flex items-center gap-2 text-gray-400">
                      <span className="text-gray-500">Добавлено:</span>
                      {formatDate(currentVideo?.createdAt)}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>

            <div className="grid grid-cols-3 gap-3">
              <Button
                variant="secondary"
                size="lg"
                onClick={prevVideo}
                disabled={currentIndex === 0 || processing}
                className="h-16"
              >
                Назад
              </Button>

              <Button
                variant="ghost"
                size="lg"
                onClick={nextVideo}
                disabled={currentIndex === videos.length - 1 || processing}
                className="h-16"
              >
                <SkipForward className="w-6 h-6 mr-2" />
                Пропустить
              </Button>

              <Button
                variant="danger"
                size="lg"
                onClick={handleArchive}
                loading={processing}
                className="h-16"
              >
                <Frown className="w-6 h-6 mr-2" />
                Не засмеялся
              </Button>
            </div>

            <Button
              variant="success"
              size="lg"
              onClick={handleLaugh}
              loading={processing}
              className="w-full h-20 text-xl"
            >
              <Laugh className="w-8 h-8 mr-3" />
              ЗАСМЕЯЛСЯ! (${rewardAmount})
            </Button>
          </div>

          <div className="lg:col-span-1">
            <Card>
              <h3 className="text-lg font-semibold text-white mb-4">Очередь видео</h3>
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
                {videos.map((video, index) => (
                  <motion.div
                    key={video.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => setCurrentIndex(index)}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      index === currentIndex
                        ? 'bg-purple-600/20 border border-purple-500'
                        : 'bg-gray-800/50 border border-transparent hover:bg-gray-800'
                    }`}
                  >
                    <p className="text-white text-sm font-medium truncate">{video.title}</p>
                    <p className="text-gray-500 text-xs truncate">{video.telegram}</p>
                  </motion.div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};
