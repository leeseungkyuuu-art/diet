'use client';

import { useState } from 'react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { saveWeight } from '@/lib/storage';
import { useToast } from '@/components/ui/toast';
import { format } from 'date-fns';

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export default function WeightInputDialog({ open, onClose, onSaved }: Props) {
  const [weight, setWeight] = useState('');
  const [notes, setNotes] = useState('');
  const { showToast } = useToast();

  const handleSave = () => {
    const w = parseFloat(weight);
    if (isNaN(w) || w < 30 || w > 300) {
      showToast('올바른 체중을 입력해주세요', 'error');
      return;
    }
    saveWeight({
      id: Date.now().toString(),
      date: format(new Date(), 'yyyy-MM-dd'),
      weight: w,
      notes: notes || undefined,
    });
    showToast(`${w}kg 저장됐어요!`);
    setWeight('');
    setNotes('');
    onSaved();
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} title="체중 입력">
      <div className="flex flex-col gap-3">
        <div>
          <label className="text-xs text-gray-400 mb-1.5 block">오늘 체중 (kg)</label>
          <Input
            type="number"
            step="0.1"
            placeholder="예: 84.5"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            autoFocus
          />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1.5 block">메모 (선택)</label>
          <Input
            placeholder="예: 아침 공복 측정"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
        <div className="flex gap-2 mt-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>취소</Button>
          <Button className="flex-1" onClick={handleSave}>저장</Button>
        </div>
      </div>
    </Dialog>
  );
}
