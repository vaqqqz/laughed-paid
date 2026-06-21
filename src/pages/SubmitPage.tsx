import { useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Upload, X, CircleAlert as AlertCircle, FileVideoCamera as FileVideo, Send, ArrowLeft } from 'lucide-react';
import { uploadVideo, createVideo } from '../services/firebase';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { Select } from '../components/ui/Select';
import { validateVideoFile, formatFileSize, formatDuration, MAX_FILE_SIZE, MAX_DURATION } from '../utils/helpers';
import type { PaymentType } from '../types';

const submitSchema = z.object({
  title: z.string().min(3, 'Минимум 3 символа').max(100, 'Максимум 100 символов'),
  description: z.string().max(500, 'Максимум 500 символов').optional(),
  telegram: z.string().min(3, 'Введите Telegram').max(50, 'Слишком длинный'),
  paymentType: z.enum(['usdt_trc20', 'usdt_ton', 'paypal', 'other']),
  paymentData: z.string().min(3, 'Введите данные для выплаты'),
});

type SubmitForm = z.infer<typeof submitSchema>;

const paymentOptions = [
  { value: 'usdt_trc20', label: 'USDT TRC20' },
  { value: 'usdt_ton', label: 'USDT TON' },
  { value: 'paypal', label: 'PayPal' },
  { value: 'other', label: 'Другое' },
];

const paymentPlaceholders: Record<PaymentType, string> = {
  usdt_trc20: 'Введите адрес TRC20 кошелька',
  usdt_ton: 'Введите TON кошелёк',
  paypal: 'Введите email PayPal',
  other: 'Укажите способ получения',
};

export const SubmitPage = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<SubmitForm>({
    resolver: zodResolver(submitSchema),
    defaultValues: {
      paymentType: 'usdt_trc20',
      description: '',
    },
  });

  const paymentType = watch('paymentType');

  const handleVideoSelect = useCallback(async (file: File) => {
    setVideoError(null);
    setPreviewUrl(null);
    setVideoFile(null);
    setDuration(null);

    const error = await validateVideoFile(file);
    if (error) {
      setVideoError(error);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setVideoFile(file);

    const videoElement = document.createElement('video');
    videoElement.src = url;
    videoElement.onloadedmetadata = () => {
      setDuration(videoElement.duration);
    };
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) {
        handleVideoSelect(file);
      }
    },
    [handleVideoSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleVideoSelect(file);
    }
  };

  const removeVideo = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setVideoFile(null);
    setPreviewUrl(null);
    setVideoError(null);
    setDuration(null);
  };

  const onSubmit = async (data: SubmitForm) => {
    if (!videoFile) {
      setVideoError('Выберите видеофайл');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const videoUrl = await uploadVideo(videoFile, (progress) => {
        setUploadProgress(progress);
      });

      await createVideo({
        title: data.title,
        description: data.description || '',
        telegram: data.telegram,
        videoUrl,
        paymentType: data.paymentType,
        paymentData: data.paymentData,
      });

      toast.success('Видео успешно отправлено!');
      reset();
      removeVideo();
      navigate('/');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Ошибка при отправке видео');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F] py-6 sm:py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="flex items-center gap-4 mb-6 sm:mb-8">
          <Link to="/" className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-400" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">Отправить видео</h1>
            <p className="text-sm text-gray-400">Заполни форму и отправь ролик на модерацию</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#1A1A1A] border border-gray-800 rounded-xl p-4 sm:p-6"
          >
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Видеофайл
            </label>

            <AnimatePresence mode="wait">
              {!videoFile ? (
                <motion.div
                  key="dropzone"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  className={`relative border-2 border-dashed rounded-xl p-8 sm:p-12 text-center transition-colors ${
                    isDragging
                      ? 'border-purple-500 bg-purple-500/10'
                      : 'border-gray-700 hover:border-gray-600'
                  } ${videoError ? 'border-red-500' : ''}`}
                >
                  <input
                    type="file"
                    accept="video/mp4,video/quicktime,video/webm"
                    onChange={handleFileInput}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Upload className="w-10 h-10 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-300 mb-2">
                    Перетащи видео сюда или <span className="text-purple-400">выбери файл</span>
                  </p>
                  <p className="text-xs text-gray-500">
                    MP4, MOV, WebM • До {formatFileSize(MAX_FILE_SIZE)} • До {MAX_DURATION} сек
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="preview"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <div className="relative rounded-xl overflow-hidden bg-gray-900">
                    <video
                      src={previewUrl!}
                      className="w-full aspect-video object-contain"
                      controls
                    />
                    <div className="absolute top-2 right-2">
                      <button
                        type="button"
                        onClick={removeVideo}
                        className="p-2 bg-red-500/80 hover:bg-red-600 rounded-lg transition-colors"
                      >
                        <X className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-gray-400">
                      <FileVideo className="w-4 h-4" />
                      <span>{videoFile.name}</span>
                    </div>
                    <div className="flex items-center gap-4 text-gray-500">
                      <span>{formatFileSize(videoFile.size)}</span>
                      {duration && <span>{formatDuration(duration)}</span>}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {videoError && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 flex items-center gap-2 text-red-400 text-sm"
              >
                <AlertCircle className="w-4 h-4" />
                {videoError}
              </motion.div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-[#1A1A1A] border border-gray-800 rounded-xl p-4 sm:p-6 space-y-5"
          >
            <Input
              label="Название видео"
              placeholder="Заголовок ролика"
              {...register('title')}
              error={errors.title?.message}
            />

            <Textarea
              label="Описание (необязательно)"
              placeholder="О чём видео..."
              rows={3}
              {...register('description')}
              error={errors.description?.message}
            />

            <Input
              label="Telegram автора"
              placeholder="@username"
              {...register('telegram')}
              error={errors.telegram?.message}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-[#1A1A1A] border border-gray-800 rounded-xl p-4 sm:p-6 space-y-5"
          >
            <h3 className="text-white font-medium">Способ получения награды</h3>

            <Select
              label="Выберите способ"
              options={paymentOptions}
              {...register('paymentType')}
            />

            <Input
              label="Реквизиты для выплаты"
              placeholder={paymentPlaceholders[paymentType as PaymentType]}
              {...register('paymentData')}
              error={errors.paymentData?.message}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Button
              type="submit"
              size="lg"
              loading={isUploading}
              disabled={!videoFile}
              className="w-full"
            >
              {isUploading ? (
                <span>Загрузка: {Math.round(uploadProgress)}%</span>
              ) : (
                <>
                  <Send className="w-5 h-5 mr-2" />
                  Отправить видео
                </>
              )}
            </Button>
          </motion.div>
        </form>

        {isUploading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 bg-[#1A1A1A] border border-gray-800 rounded-xl p-4"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-300">Загрузка видео...</span>
              <span className="text-sm text-purple-400">{Math.round(uploadProgress)}%</span>
            </div>
            <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${uploadProgress}%` }}
                className="h-full bg-gradient-to-r from-purple-600 to-purple-400"
              />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
