'use client';

import { useState, useEffect } from 'react';
import { Download, Upload, Trash2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';
import { getProfile, saveProfile, exportData, importData } from '@/lib/storage';
import { UserProfile } from '@/types';

export default function SettingsPage() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [form, setForm] = useState({
    height: '',
    startWeight: '',
    targetWeightMin: '',
    targetWeightMax: '',
    dailyKcalTarget: '',
    dailyProteinTarget: '',
    targetDate: '',
  });
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importJson, setImportJson] = useState('');
  const [showResetDialog, setShowResetDialog] = useState(false);

  useEffect(() => {
    const p = getProfile();
    setProfile(p);
    if (p) {
      setForm({
        height: String(p.height),
        startWeight: String(p.startWeight),
        targetWeightMin: String(p.targetWeightMin),
        targetWeightMax: String(p.targetWeightMax),
        dailyKcalTarget: String(p.dailyKcalTarget),
        dailyProteinTarget: String(p.dailyProteinTarget),
        targetDate: p.targetDate,
      });
    }
  }, []);

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = () => {
    if (!profile) return;
    const updated: UserProfile = {
      ...profile,
      height: parseFloat(form.height),
      startWeight: parseFloat(form.startWeight),
      targetWeightMin: parseFloat(form.targetWeightMin),
      targetWeightMax: parseFloat(form.targetWeightMax),
      dailyKcalTarget: parseInt(form.dailyKcalTarget),
      dailyProteinTarget: parseInt(form.dailyProteinTarget),
      targetDate: form.targetDate,
    };
    saveProfile(updated);
    setProfile(updated);
    showToast('설정이 저장됐어요!');
  };

  const handleExport = () => {
    const json = exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diet-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('데이터 내보내기 완료!');
  };

  const handleImport = () => {
    try {
      importData(importJson);
      showToast('데이터 가져오기 완료! 새로고침해주세요.', 'info');
      setShowImportDialog(false);
      setImportJson('');
      setTimeout(() => window.location.reload(), 1500);
    } catch {
      showToast('올바른 JSON 형식이 아니에요', 'error');
    }
  };

  const handleReset = () => {
    localStorage.clear();
    showToast('데이터가 초기화됐어요.', 'info');
    setShowResetDialog(false);
    setTimeout(() => window.location.reload(), 1000);
  };

  return (
    <div className="px-4 py-5 flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold text-white">설정</h1>
        <p className="text-xs text-gray-500 mt-0.5">프로필 & 데이터 관리</p>
      </div>

      {/* 프로필 설정 */}
      <Card>
        <CardHeader>
          <CardTitle>프로필</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">키 (cm)</label>
              <Input value={form.height} onChange={(e) => update('height', e.target.value)} type="number" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">시작 체중 (kg)</label>
              <Input value={form.startWeight} onChange={(e) => update('startWeight', e.target.value)} type="number" step="0.1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">목표 최솟값 (kg)</label>
              <Input value={form.targetWeightMin} onChange={(e) => update('targetWeightMin', e.target.value)} type="number" step="0.1" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">목표 최댓값 (kg)</label>
              <Input value={form.targetWeightMax} onChange={(e) => update('targetWeightMax', e.target.value)} type="number" step="0.1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">일일 칼로리 목표</label>
              <Input value={form.dailyKcalTarget} onChange={(e) => update('dailyKcalTarget', e.target.value)} type="number" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">단백질 목표 (g)</label>
              <Input value={form.dailyProteinTarget} onChange={(e) => update('dailyProteinTarget', e.target.value)} type="number" />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">목표 달성일</label>
            <Input value={form.targetDate} onChange={(e) => update('targetDate', e.target.value)} type="date" />
          </div>
          <Button className="w-full mt-1" onClick={handleSave}>저장</Button>
        </CardContent>
      </Card>

      {/* 데이터 관리 */}
      <Card>
        <CardHeader>
          <CardTitle>데이터 관리</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-xs text-gray-500">
            브라우저 데이터가 초기화되기 전에 정기적으로 백업하세요.
          </p>
          <Button variant="secondary" className="w-full flex gap-2 items-center justify-center" onClick={handleExport}>
            <Download size={16} />
            JSON으로 내보내기
          </Button>
          <Button variant="outline" className="w-full flex gap-2 items-center justify-center" onClick={() => setShowImportDialog(true)}>
            <Upload size={16} />
            JSON에서 가져오기
          </Button>
          <Button variant="danger" className="w-full flex gap-2 items-center justify-center" onClick={() => setShowResetDialog(true)}>
            <Trash2 size={16} />
            모든 데이터 초기화
          </Button>
        </CardContent>
      </Card>

      {/* 앱 정보 */}
      <Card>
        <CardContent className="text-center text-xs text-gray-600 py-3">
          다이어트 트래커 · 개인용 · LocalStorage
        </CardContent>
      </Card>

      {/* Import Dialog */}
      <Dialog open={showImportDialog} onClose={() => setShowImportDialog(false)} title="데이터 가져오기">
        <div className="flex flex-col gap-3">
          <p className="text-xs text-gray-400">기존 백업 JSON을 붙여넣으면 현재 데이터를 덮어씁니다.</p>
          <textarea
            className="w-full h-32 rounded-xl border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
            placeholder='{"profile": {...}, "weights": [...], ...}'
            value={importJson}
            onChange={(e) => setImportJson(e.target.value)}
          />
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowImportDialog(false)}>취소</Button>
            <Button className="flex-1" onClick={handleImport}>가져오기</Button>
          </div>
        </div>
      </Dialog>

      {/* Reset Dialog */}
      <Dialog open={showResetDialog} onClose={() => setShowResetDialog(false)} title="데이터 초기화">
        <div className="flex flex-col gap-3">
          <p className="text-sm text-gray-300">모든 데이터(체중, 운동, 식단, 프로필)가 삭제됩니다. 되돌릴 수 없어요.</p>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowResetDialog(false)}>취소</Button>
            <Button variant="danger" className="flex-1" onClick={handleReset}>초기화</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
