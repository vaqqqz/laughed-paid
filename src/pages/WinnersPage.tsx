import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Trophy, DollarSign, CircleCheck as CheckCircle, Calendar, CreditCard, User } from 'lucide-react';
import { Layout } from '../components/layout/Header';
import { getVideos, updateVideoStatus } from '../services/firebase';
import type { Video } from '../types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDate, getPaymentTypeLabel } from '../utils/helpers';

export const WinnersPage = () => {
  const [winners, setWinners] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'laughed' | 'paid'>('all');

  useEffect(() => {
    loadWinners();
  }, []);

  const loadWinners = async () => {
    setLoading(true);
    try {
      const [{ videos: laughedVideos }, { videos: paidVideos }] = await Promise.all([
        getVideos('laughed'),
        getVideos('paid'),
      ]);
      setWinners([...laughedVideos, ...paidVideos]);
    } catch (error) {
      console.error('Error loading winners:', error);
      toast.error('Ошибка загрузки победителей');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPaid = async (video: Video) => {
    setProcessing(video.id);
    try {
      await updateVideoStatus(video.id, 'paid');
      toast.success('Выплата отмечена');
      loadWinners();
    } catch (error) {
      console.error('Error marking paid:', error);
      toast.error('Ошибка при отметке выплаты');
    } finally {
      setProcessing(null);
    }
  };

  const filteredWinners = winners.filter((winner) => {
    if (filter === 'all') return true;
    if (filter === 'laughed') return winner.status === 'laughed';
    if (filter === 'paid') return winner.status === 'paid';
    return true;
  });

  const totalPaid = winners
    .filter((w) => w.status === 'paid')
    .reduce((sum, w) => sum + w.rewardAmount, 0);

  const totalPending = winners
    .filter((w) => w.status === 'laughed')
    .reduce((sum, w) => sum + w.rewardAmount, 0);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400">Загрузка победителей...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                <Trophy className="w-5 h-5 text-yellow-400" />
              </div>
              Победители
            </h1>
            <p className="text-gray-400 text-sm mt-1">Управление наградами и выплатами</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="text-center">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Trophy className="w-6 h-6 text-purple-400" />
            </div>
            <p className="text-3xl font-bold text-white">{winners.length}</p>
            <p className="text-gray-400 text-sm">Всего победителей</p>
          </Card>

          <Card className="text-center">
            <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <DollarSign className="w-6 h-6 text-yellow-400" />
            </div>
            <p className="text-3xl font-bold text-yellow-400">${totalPending}</p>
            <p className="text-gray-400 text-sm">К выплате</p>
          </Card>

          <Card className="text-center">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
            <p className="text-3xl font-bold text-green-400">${totalPaid}</p>
            <p className="text-gray-400 text-sm">Выплачено</p>
          </Card>
        </div>

        <div className="flex gap-2">
          {(['all', 'laughed', 'paid'] as const).map((f) => (
            <Button
              key={f}
              variant={filter === f ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setFilter(f)}
            >
              {f === 'all' && 'Все'}
              {f === 'laughed' && 'Ожидают выплаты'}
              {f === 'paid' && 'Выплачено'}
            </Button>
          ))}
        </div>

        {filteredWinners.length === 0 ? (
          <EmptyState
            icon={<Trophy className="w-10 h-10 text-gray-500" />}
            title="Нет победителей"
            description="Пока никто не выиграл. Стример крепко держится!"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredWinners.map((winner, index) => (
              <motion.div
                key={winner.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className={winner.status === 'paid' ? 'opacity-75' : ''}>
                  <div className="flex items-start gap-4">
                    <div className="relative flex-shrink-0 w-24 h-16 bg-gray-900 rounded-lg overflow-hidden">
                      <video
                        src={winner.videoUrl}
                        className="w-full h-full object-cover"
                        muted
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="text-white font-medium truncate">{winner.title}</h3>
                        <Badge
                          variant={winner.status === 'paid' ? 'success' : 'warning'}
                          className="flex-shrink-0"
                        >
                          ${winner.rewardAmount}
                        </Badge>
                      </div>

                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2 text-gray-400">
                          <User className="w-4 h-4" />
                          <span className="truncate">{winner.telegram}</span>
                        </div>

                        <div className="flex items-center gap-2 text-gray-400">
                          <CreditCard className="w-4 h-4" />
                          <span className="truncate">
                            {getPaymentTypeLabel(winner.paymentType)}: {winner.paymentData}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-gray-500">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {winner.status === 'paid'
                              ? `Выплачено: ${formatDate(winner.paidAt)}`
                              : `Выигрыш: ${formatDate(winner.laughedAt)}`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {winner.status === 'laughed' && (
                    <div className="mt-4 pt-4 border-t border-gray-800">
                      <Button
                        variant="success"
                        className="w-full"
                        loading={processing === winner.id}
                        onClick={() => handleMarkPaid(winner)}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Отметить как выплаченное
                      </Button>
                    </div>
                  )}

                  {winner.status === 'paid' && (
                    <div className="mt-4 pt-4 border-t border-gray-800">
                      <div className="flex items-center justify-center gap-2 text-green-400">
                        <CheckCircle className="w-5 h-5" />
                        <span>Выплата завершена</span>
                      </div>
                    </div>
                  )}
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};
