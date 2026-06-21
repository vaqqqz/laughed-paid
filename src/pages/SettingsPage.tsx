import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Settings as SettingsIcon, DollarSign, Save } from 'lucide-react';
import { Layout } from '../components/layout/Header';
import { getShowSettings, updateShowSettings } from '../services/firebase';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';

const presetAmounts = [10, 20, 50, 100, 200, 500];

export const SettingsPage = () => {
  const [rewardAmount, setRewardAmount] = useState(10);
  const [customAmount, setCustomAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const settings = await getShowSettings();
      if (settings) {
        setRewardAmount(settings.rewardAmount);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      toast.error('Ошибка загрузки настроек');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    const amount = customAmount ? parseInt(customAmount, 10) : rewardAmount;

    if (isNaN(amount) || amount <= 0) {
      toast.error('Введите корректную сумму');
      return;
    }

    setSaving(true);
    try {
      await updateShowSettings({ rewardAmount: amount });
      setRewardAmount(amount);
      setCustomAmount('');
      toast.success('Настройки сохранены');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const selectPreset = (amount: number) => {
    setRewardAmount(amount);
    setCustomAmount('');
  };

  const handleCustomChange = (value: string) => {
    setCustomAmount(value);
    const num = parseInt(value, 10);
    if (!isNaN(num) && num > 0) {
      setRewardAmount(num);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400">Загрузка настроек...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6 max-w-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <SettingsIcon className="w-5 h-5 text-purple-400" />
              </div>
              Настройки шоу
            </h1>
            <p className="text-gray-400 text-sm mt-1">Конфигурация параметров шоу</p>
          </div>
        </div>

        <Card>
          <div className="space-y-6">
            <div>
              <label className="block text-lg font-medium text-white mb-2">
                Сумма награды
              </label>
              <p className="text-gray-400 text-sm mb-6">
                Эта сумма будет выплачиваться каждому победителю, если стример засмеётся
              </p>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-6">
                {presetAmounts.map((amount) => (
                  <motion.button
                    key={amount}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => selectPreset(amount)}
                    className={`py-3 px-4 rounded-lg font-medium transition-colors ${
                      rewardAmount === amount && !customAmount
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    ${amount}
                  </motion.button>
                ))}
              </div>

              <Input
                label="Произвольная сумма"
                type="number"
                min="1"
                placeholder="Введите сумму"
                value={customAmount}
                onChange={(e) => handleCustomChange(e.target.value)}
                className="max-w-xs"
              />

              <div className="mt-4 p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-purple-400" />
                  <span className="text-gray-400">Текущая награда:</span>
                  <span className="text-2xl font-bold text-white">${rewardAmount}</span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-800">
              <Button size="lg" onClick={handleSave} loading={saving}>
                <Save className="w-5 h-5 mr-2" />
                Сохранить настройки
              </Button>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-medium text-white mb-4">Инструкция</h3>
          <div className="space-y-4 text-gray-400">
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <span className="text-purple-400 font-bold">1</span>
              </div>
              <p className="text-sm">Настройте сумму награды для победителей</p>
            </div>
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <span className="text-purple-400 font-bold">2</span>
              </div>
              <p className="text-sm">Перейдите в режим эфира</p>
            </div>
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <span className="text-purple-400 font-bold">3</span>
              </div>
              <p className="text-sm">Нажмите кнопку "Засмеялся" когда стример не выдержит</p>
            </div>
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <span className="text-purple-400 font-bold">4</span>
              </div>
              <p className="text-sm">На странице "Победители" отметьте выплаты</p>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
};
