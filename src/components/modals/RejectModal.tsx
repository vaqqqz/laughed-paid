import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Textarea';

const rejectSchema = z.object({
  reason: z.string().min(5, 'Минимум 5 символов').max(500, 'Максимум 500 символов'),
});

type RejectForm = z.infer<typeof rejectSchema>;

interface RejectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReject: (reason: string) => void;
}

export const RejectModal = ({ isOpen, onClose, onReject }: RejectModalProps) => {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RejectForm>({
    resolver: zodResolver(rejectSchema),
  });

  const onSubmit = async (data: RejectForm) => {
    setLoading(true);
    try {
      await onReject(data.reason);
      reset();
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Отклонить видео">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Textarea
          label="Причина отклонения"
          placeholder="Укажите причину отклонения..."
          rows={4}
          {...register('reason')}
          error={errors.reason?.message}
        />

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={handleClose} className="flex-1">
            Отмена
          </Button>
          <Button type="submit" variant="danger" loading={loading} className="flex-1">
            Отклонить
          </Button>
        </div>
      </form>
    </Modal>
  );
};
