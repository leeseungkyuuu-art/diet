'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { saveProfile, saveWeight } from '@/lib/storage';
import { UserProfile } from '@/types';
import { format } from 'date-fns';

interface Props {
  onComplete: () => void;
}

export default function SetupScreen({ onComplete }: Props) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    height: '174',
    startWeight: '85',
    targetWeightMin: '75',
    targetWeightMax: '79',
    dailyKcalTarget: '2200',
    dailyProteinTarget: '165',
  });

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleComplete = () => {
    const profile: UserProfile = {
      height: parseFloat(form.height),
      startWeight: parseFloat(form.startWeight),
      targetWeightMin: parseFloat(form.targetWeightMin),
      targetWeightMax: parseFloat(form.targetWeightMax),
      startDate: format(new Date(), 'yyyy-MM-dd'),
      targetDate: '2026-12-31',
      dailyKcalTarget: parseInt(form.dailyKcalTarget),
      dailyProteinTarget: parseInt(form.dailyProteinTarget),
    };
    saveProfile(profile);
    saveWeight({
      id: Date.now().toString(),
      date: format(new Date(), 'yyyy-MM-dd'),
      weight: parseFloat(form.startWeight),
    });
    onComplete();
  };

  return (
    <div className="min-h-screen flex flex-col justify-center px-4 py-8 gap-6">
      <div className="text-center">
        <div className="text-4xl mb-3">💪</div>
        <h1 className="text-2xl font-bold text-white">다이어트 트래커</h1>
        <p className="text-gray-400 text-sm mt-1">시작 정보를 입력해주세요</p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">키 (cm)</label>
              <Input value={form.height} onChange={(e) => update('height', e.target.value)} type="number" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">현재 체중 (kg)</label>
              <Input value={form.startWeight} onChange={(e) => update('startWeight', e.target.value)} type="number" step="0.1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">목표 체중 최솟값 (kg)</label>
              <Input value={form.targetWeightMin} onChange={(e) => update('targetWeightMin', e.target.value)} type="number" step="0.1" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">목표 체중 최댓값 (kg)</label>
              <Input value={form.targetWeightMax} onChange={(e) => update('targetWeightMax', e.target.value)} type="number" step="0.1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">일일 칼로리 목표 (kcal)</label>
              <Input value={form.dailyKcalTarget} onChange={(e) => update('dailyKcalTarget', e.target.value)} type="number" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">단백질 목표 (g)</label>
              <Input value={form.dailyProteinTarget} onChange={(e) => update('dailyProteinTarget', e.target.value)} type="number" />
            </div>
          </div>
          <Button size="lg" className="w-full mt-2" onClick={handleComplete}>
            시작하기
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
