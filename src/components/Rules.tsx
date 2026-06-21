import { motion, AnimatePresence } from 'framer-motion';
import { X, TriangleAlert as AlertTriangle, Clock, FileVideoCamera as FileVideo, Shield } from 'lucide-react';
import { Button } from './ui/Button';

interface RulesProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Rules = ({ isOpen, onClose }: RulesProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="absolute inset-4 sm:inset-8 md:inset-16 bg-[#1A1A1A] border border-gray-800 rounded-xl overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-800">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
                <h2 className="text-lg sm:text-xl font-semibold text-white">Правила шоу</h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
              <div className="max-w-2xl mx-auto space-y-6 sm:space-y-8">
                <section>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Shield className="w-5 h-5 text-red-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Запрещённый контент</h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      'Порнография',
                      'Эротический контент',
                      'Кровь',
                      'Расчленение',
                      'Сцены смерти',
                      'Наркотики',
                      'Экстремизм',
                      'Расизм',
                      'Дискриминация',
                      'Запрещённые символы',
                      'Нарушение правил Twitch',
                      'Нарушение авторских прав',
                    ].map((rule) => (
                      <div
                        key={rule}
                        className="flex items-center gap-2 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-lg"
                      >
                        <X className="w-4 h-4 text-red-400 flex-shrink-0" />
                        <span className="text-sm text-red-300">{rule}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <AlertTriangle className="w-5 h-5 text-yellow-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Дополнительные ограничения</h3>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 px-3 py-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                      <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                      <span className="text-sm text-yellow-300">Чрезмерно громкие скримеры</span>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                      <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                      <span className="text-sm text-yellow-300">Контент, оскорбляющий участников</span>
                    </div>
                  </div>
                </section>

                <section>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileVideo className="w-5 h-5 text-purple-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Требования к видео</h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="flex items-center gap-3 px-4 py-3 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                      <Clock className="w-5 h-5 text-purple-400" />
                      <div>
                        <p className="text-sm text-white font-medium">Длительность</p>
                        <p className="text-sm text-purple-300">до 60 сек</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 px-4 py-3 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                      <FileVideo className="w-5 h-5 text-purple-400" />
                      <div>
                        <p className="text-sm text-white font-medium">Размер</p>
                        <p className="text-sm text-purple-300">до 100 МБ</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 px-4 py-3 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                      <FileVideo className="w-5 h-5 text-purple-400" />
                      <div>
                        <p className="text-sm text-white font-medium">Форматы</p>
                        <p className="text-sm text-purple-300">MP4, MOV, WebM</p>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </div>

            <div className="px-4 sm:px-6 py-4 border-t border-gray-800 flex justify-end">
              <Button onClick={onClose}>
                Я понял
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
