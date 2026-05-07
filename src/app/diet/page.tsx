'use client';

import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { Coffee, Sun, Cookie, Moon, ChevronDown, ChevronUp } from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/components/ui/toast';
import { getMealByDate, saveMeal, getProfile, todayStr } from '@/lib/storage';
import { MEAL_TEMPLATES } from '@/data/routines';
import { MealLog, UserProfile } from '@/types';

type MealKey = 'breakfast' | 'lunch' | 'snack' | 'dinner';

const MEAL_META: { key: MealKey; label: string; icon: React.ElementType; color: string }[] = [
  { key: 'breakfast', label: '아침', icon: Coffee, color: 'text-orange-400' },
  { key: 'lunch', label: '점심', icon: Sun, color: 'text-yellow-400' },
  { key: 'snack', label: '간식', icon: Cookie, color: 'text-pink-400' },
  { key: 'dinner', label: '저녁', icon: Moon, color: 'text-blue-400' },
];

function buildDefault(): MealLog {
  return {
    date: todayStr(),
    meals: {
      breakfast: { completed: false, kcal: MEAL_TEMPLATES.breakfast.targetKcal, protein: MEAL_TEMPLATES.breakfast.targetProtein },
      lunch: { completed: false, kcal: MEAL_TEMPLATES.lunch.targetKcal, protein: MEAL_TEMPLATES.lunch.targetProtein },
      snack: { completed: false, kcal: MEAL_TEMPLATES.snack.targetKcal, protein: MEAL_TEMPLATES.snack.targetProtein },
      dinner: { completed: false, kcal: MEAL_TEMPLATES.dinner.targetKcal, protein: MEAL_TEMPLATES.dinner.targetProtein },
    },
    isCheatMeal: false,
  };
}

export default function DietPage() {
  const { showToast } = useToast();
  const [log, setLog] = useState<MealLog>(buildDefault());
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [expandedMeal, setExpandedMeal] = useState<MealKey | null>(null);

  useEffect(() => {
    setProfile(getProfile());
    const existing = getMealByDate(todayStr());
    if (existing) setLog(existing);
  }, []);

  const save = useCallback((updated: MealLog) => {
    setLog(updated);
    saveMeal(updated);
  }, []);

  const toggleMeal = (key: MealKey) => {
    const updated: MealLog = {
      ...log,
      meals: {
        ...log.meals,
        [key]: { ...log.meals[key], completed: !log.meals[key].completed },
      },
    };
    save(updated);
    if (!log.meals[key].completed) showToast(`${MEAL_META.find((m) => m.key === key)?.label} 완료!`);
  };

  const toggleCheat = () => {
    save({ ...log, isCheatMeal: !log.isCheatMeal });
    if (!log.isCheatMeal) showToast('치팅데이 사용!', 'info');
  };

  const kcalTarget = profile?.dailyKcalTarget ?? 2200;
  const proteinTarget = profile?.dailyProteinTarget ?? 165;

  const totalKcal = Object.values(log.meals).reduce(
    (s, m) => s + (m.completed ? m.kcal : 0), 0
  );
  const totalProtein = Object.values(log.meals).reduce(
    (s, m) => s + (m.completed ? m.protein : 0), 0
  );

  const plannedKcal = Object.values(log.meals).reduce((s, m) => s + m.kcal, 0);
  const plannedProtein = Object.values(log.meals).reduce((s, m) => s + m.protein, 0);

  return (
    <div className="px-4 py-5 flex flex-col gap-4">
      {/* 헤더 */}
      <div>
        <h1 className="text-xl font-bold text-white">식단 트래킹</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          {format(new Date(), 'M월 d일 (EEEE)', { locale: ko })}
        </p>
      </div>

      {/* 요약 카드 */}
      <Card>
        <CardHeader>
          <CardTitle>오늘 합계</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-gray-400">칼로리</span>
              <span className="text-white font-medium">{totalKcal} / {kcalTarget} kcal</span>
            </div>
            <Progress value={totalKcal} max={kcalTarget} />
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-gray-400">단백질</span>
              <span className="text-white font-medium">{totalProtein} / {proteinTarget}g</span>
            </div>
            <Progress
              value={totalProtein}
              max={proteinTarget}
              indicatorClassName="bg-blue-500"
            />
          </div>
          <div className="flex justify-between text-xs text-gray-500 pt-1">
            <span>계획: {plannedKcal}kcal / {plannedProtein}g</span>
            <span>{Object.values(log.meals).filter((m) => m.completed).length}/4 끼니 완료</span>
          </div>
        </CardContent>
      </Card>

      {/* 끼니 목록 */}
      {MEAL_META.map(({ key, label, icon: Icon, color }) => {
        const meal = log.meals[key];
        const template = MEAL_TEMPLATES[key];
        const isExpanded = expandedMeal === key;
        return (
          <Card key={key} className={meal.completed ? 'border-green-800' : ''}>
            <CardContent className="flex flex-col gap-0">
              <button
                className="flex items-center gap-3 w-full text-left py-1"
                onClick={() => setExpandedMeal(isExpanded ? null : key)}
              >
                <div className={`w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center flex-shrink-0 ${color}`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white">{label}</span>
                    {meal.completed && <span className="text-green-400 text-xs">✓</span>}
                  </div>
                  <div className="text-xs text-gray-500">
                    {meal.kcal}kcal · 단백질 {meal.protein}g
                  </div>
                </div>
                {isExpanded ? (
                  <ChevronUp size={16} className="text-gray-500" />
                ) : (
                  <ChevronDown size={16} className="text-gray-500" />
                )}
              </button>

              {isExpanded && (
                <div className="mt-3 pt-3 border-t border-gray-800 flex flex-col gap-2">
                  <div className="text-xs text-gray-400 font-medium">추천 메뉴</div>
                  {template.options.map((opt, i) => (
                    <div key={i} className="text-xs text-gray-300 bg-gray-800/50 rounded-lg px-3 py-2">
                      {opt}
                    </div>
                  ))}
                  <div className="text-xs text-gray-500 mt-1">
                    목표: {template.targetKcal}kcal · 단백질 {template.targetProtein}g
                  </div>
                </div>
              )}

              <Button
                className="mt-3"
                variant={meal.completed ? 'outline' : 'default'}
                size="sm"
                onClick={() => toggleMeal(key)}
              >
                {meal.completed ? '완료 취소' : `${label} 완료`}
              </Button>
            </CardContent>
          </Card>
        );
      })}

      {/* 치팅 카운터 */}
      <Card className={log.isCheatMeal ? 'border-yellow-700' : ''}>
        <CardContent className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-white">치팅데이</div>
            <div className="text-xs text-gray-500">주 1회 한도</div>
          </div>
          <Button
            size="sm"
            variant={log.isCheatMeal ? 'warning' : 'outline'}
            onClick={toggleCheat}
          >
            {log.isCheatMeal ? '🍕 사용 중' : '사용'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
