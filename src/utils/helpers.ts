import type { VideoStatus } from '../types';

export const formatDate = (date: Date | null): string => {
  if (!date) return '-';
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const getStatusLabel = (status: VideoStatus): string => {
  const labels: Record<VideoStatus, string> = {
    pending: 'На модерации',
    approved: 'Одобрено',
    rejected: 'Отклонено',
    laughed: 'Засмеялся',
    paid: 'Выплачено',
    archived: 'Архив',
  };
  return labels[status];
};

export const getStatusColor = (status: VideoStatus): string => {
  const colors: Record<VideoStatus, string> = {
    pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    approved: 'bg-green-500/20 text-green-400 border-green-500/30',
    rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
    laughed: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    paid: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    archived: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  };
  return colors[status];
};

export const getPaymentTypeLabel = (type: string): string => {
  const labels: Record<string, string> = {
    usdt_trc20: 'USDT TRC20',
    usdt_ton: 'USDT TON',
    paypal: 'PayPal',
    other: 'Другое',
  };
  return labels[type] || type;
};

export const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const formatFileSize = (bytes: number): string => {
  if (bytes >= 100 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
  }
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
  }
  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(1)} КБ`;
  }
  return `${bytes} Б`;
};

export const getVideoDuration = (file: File): Promise<number> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(video.src);
      resolve(video.duration);
    };
    video.onerror = () => {
      URL.revokeObjectURL(video.src);
      reject(new Error('Не удалось загрузить видео'));
    };
    video.src = URL.createObjectURL(file);
  });
};

export const AcceptedFormats = ['video/mp4', 'video/quicktime', 'video/webm'];
export const MAX_FILE_SIZE = 100 * 1024 * 1024;
export const MAX_DURATION = 60;

export const validateVideoFile = (file: File): Promise<string | null> => {
  return new Promise(async (resolve) => {
    if (!AcceptedFormats.includes(file.type)) {
      resolve('Неподдерживаемый формат. Используйте MP4, MOV или WebM');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      resolve('Размер файла превышает 100 МБ');
      return;
    }

    try {
      const duration = await getVideoDuration(file);
      if (duration > MAX_DURATION) {
        resolve('Длительность видео превышает 60 секунд');
        return;
      }
    } catch {
      resolve('Не удалось проверить длительность видео');
      return;
    }

    resolve(null);
  });
};
