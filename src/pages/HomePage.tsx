import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, LogIn, TriangleAlert as AlertTriangle, Smile, Video, Shield, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Rules } from '../components/Rules';

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export const HomePage = () => {
  const [showRules, setShowRules] = useState(false);

  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 via-transparent to-transparent" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-3xl" />

        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="relative max-w-4xl mx-auto px-4 py-12 sm:py-20 text-center"
        >
          <motion.div
            variants={fadeInUp}
            className="mb-6 sm:mb-8"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl shadow-lg shadow-purple-500/25">
              <Smile className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
            </div>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-3xl sm:text-5xl md:text-6xl font-bold text-white mb-4 sm:mb-6"
          >
            Засмеялся —{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-purple-600">
              Заплатил
            </span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-lg sm:text-xl text-gray-400 mb-8 sm:mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Отправь смешное видео. Если стример засмеётся — ты получишь денежный приз!
          </motion.p>

          <motion.div
            variants={fadeInUp}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 sm:mb-16"
          >
            <Link to="/submit">
              <Button size="lg" className="w-full sm:w-auto">
                <Send className="w-5 h-5 mr-2" />
                Отправить видео
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                <LogIn className="w-5 h-5 mr-2" />
                Войти
              </Button>
            </Link>
          </motion.div>

          <motion.div
            variants={fadeInUp}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-12"
          >
            <div className="bg-[#1A1A1A]/80 backdrop-blur-sm border border-gray-800 rounded-xl p-6 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-500/20 rounded-lg mb-4">
                <Video className="w-6 h-6 text-purple-400" />
              </div>
              <h3 className="text-white font-semibold mb-2">Отправь видео</h3>
              <p className="text-gray-400 text-sm">Загрузи свой ролик через форму</p>
            </div>

            <div className="bg-[#1A1A1A]/80 backdrop-blur-sm border border-gray-800 rounded-xl p-6 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-green-500/20 rounded-lg mb-4">
                <Shield className="w-6 h-6 text-green-400" />
              </div>
              <h3 className="text-white font-semibold mb-2">Модерация</h3>
              <p className="text-gray-400 text-sm">Видео проверит модератор</p>
            </div>

            <div className="bg-[#1A1A1A]/80 backdrop-blur-sm border border-gray-800 rounded-xl p-6 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-yellow-500/20 rounded-lg mb-4">
                <Trophy className="w-6 h-6 text-yellow-400" />
              </div>
              <h3 className="text-white font-semibold mb-2">Выиграй приз</h3>
              <p className="text-gray-400 text-sm">Если стример засмеётся</p>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <div className="max-w-4xl mx-auto px-4 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-[#1A1A1A] border border-gray-800 rounded-xl p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row items-start gap-4 mb-6">
            <div className="flex-shrink-0 w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-yellow-400" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">Правила шоу</h2>
              <p className="text-gray-400 text-sm">Ознакомься с правилами перед отправкой видео</p>
            </div>
            <Button
              variant="ghost"
              onClick={() => setShowRules(true)}
              className="flex-shrink-0"
            >
              Подробнее
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h3 className="text-white font-medium mb-3">Запрещено:</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>• Порнография и эротика</li>
                <li>• Кровь и насилие</li>
                <li>• Наркотики</li>
                <li>• Экстремизм и расизм</li>
                <li>• Нарушение авторских прав</li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-medium mb-3">Ограничения:</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>• Максимум 60 секунд</li>
                <li>• Размер до 100 МБ</li>
                <li>• Форматы: MP4, MOV, WebM</li>
                <li>• Без громких скримеров</li>
                <li>• Соответствие правилам Twitch</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>

      <Rules isOpen={showRules} onClose={() => setShowRules(false)} />
    </div>
  );
};
