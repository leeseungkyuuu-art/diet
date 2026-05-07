export const WORKOUT_ROUTINES = {
  monday: {
    title: '가슴 / 어깨 / 삼두',
    dayType: 'push' as const,
    durationMin: 30,
    exercises: [
      { name: '푸쉬업', targetSets: 4, targetReps: '최대반복 (3초 다운)' },
      { name: '케틀벨 밀리터리 프레스', targetSets: 4, targetReps: '좌우 8회' },
      { name: '파이크 푸쉬업', targetSets: 3, targetReps: '10회' },
      { name: '케틀벨 트라이셉스 익스텐션', targetSets: 3, targetReps: '12회' },
    ],
  },
  tuesday: {
    title: 'HIIT + 코어',
    dayType: 'hiit' as const,
    durationMin: 30,
    exercises: [
      { name: '케틀벨 스윙 (40초/20초 휴식)', targetSets: 1, targetReps: '4라운드 중 1' },
      { name: '인치웜 (40초/20초 휴식)', targetSets: 1, targetReps: '4라운드 중 2' },
      { name: '슬로우 마운틴 클라이머 (40초/20초 휴식)', targetSets: 1, targetReps: '4라운드 중 3' },
      { name: '사이드 런지 (40초/20초 휴식)', targetSets: 1, targetReps: '4라운드 중 4' },
      { name: '플랭크', targetSets: 3, targetReps: '1분' },
      { name: '데드버그', targetSets: 3, targetReps: '좌우 12회' },
    ],
  },
  wednesday: {
    title: '등 / 이두',
    dayType: 'pull' as const,
    durationMin: 35,
    exercises: [
      { name: '데드행 (또는 네거티브 풀업)', targetSets: 5, targetReps: '30초' },
      { name: '호주 풀업 (낮은 철봉)', targetSets: 4, targetReps: '12회' },
      { name: '케틀벨 한 팔 로우', targetSets: 4, targetReps: '좌우 12회' },
      { name: '케틀벨 양손 컬', targetSets: 3, targetReps: '12회' },
      { name: '슈퍼맨 홀드', targetSets: 3, targetReps: '30초' },
    ],
  },
  thursday: {
    title: '야외 걷기',
    dayType: 'walk' as const,
    durationMin: 45,
    exercises: [
      { name: '빠른 걸음 걷기 (오르막 포함)', targetSets: 1, targetReps: '45분 이상' },
    ],
  },
  friday: {
    title: '하체',
    dayType: 'legs' as const,
    durationMin: 40,
    exercises: [
      { name: '케틀벨 스윙', targetSets: 5, targetReps: '15회' },
      { name: '케틀벨 고블릿 스쿼트', targetSets: 4, targetReps: '12회' },
      { name: '템포 스쿼트 (3초 다운)', targetSets: 3, targetReps: '15회' },
      { name: '케틀벨 들고 리버스 런지', targetSets: 3, targetReps: '좌우 12회' },
      { name: '케틀벨 루마니안 데드리프트', targetSets: 3, targetReps: '12회' },
      { name: '월싯', targetSets: 3, targetReps: '1분' },
    ],
  },
  saturday: {
    title: '야외 유산소 + 서킷',
    dayType: 'circuit' as const,
    durationMin: 50,
    exercises: [
      { name: '빠른 걷기 또는 조깅', targetSets: 1, targetReps: '30분' },
      { name: '서킷: 푸쉬업', targetSets: 1, targetReps: '15회' },
      { name: '서킷: 케틀벨 한 팔 로우', targetSets: 1, targetReps: '좌우 10회' },
      { name: '서킷: 케틀벨 고블릿 스쿼트', targetSets: 1, targetReps: '15회' },
      { name: '서킷: 플랭크', targetSets: 1, targetReps: '45초' },
    ],
  },
  sunday: {
    title: '휴식',
    dayType: 'rest' as const,
    durationMin: 0,
    exercises: [],
  },
};

export const MEAL_TEMPLATES = {
  breakfast: {
    targetKcal: 500,
    targetProtein: 35,
    options: [
      '그릭요거트(무가당) 200g + 블루베리 + 그래놀라 30g + 단백질셰이크 1스쿱',
      '계란 3개 스크램블 + 통밀식빵 2장 + 바나나 1개',
    ],
  },
  lunch: {
    targetKcal: 700,
    targetProtein: 50,
    options: [
      '현미밥 200g + 닭가슴살 200g + 채소 무한대',
      '백반집: 생선구이 정식',
      '비빔밥 (고추장 절반만)',
    ],
  },
  snack: {
    targetKcal: 200,
    targetProtein: 25,
    options: [
      '단백질바 1개 + 아메리카노',
      '삶은 계란 2개 + 견과류 20g',
    ],
  },
  dinner: {
    targetKcal: 700,
    targetProtein: 50,
    options: [
      '고구마 200g + 연어구이 200g + 샐러드(올리브유 1스푼)',
      '두부 1모 + 닭가슴살 150g + 채소',
      '회·초밥 8피스',
      '샤브샤브',
    ],
  },
};

export const DAY_NAMES: Record<string, string> = {
  monday: '월요일',
  tuesday: '화요일',
  wednesday: '수요일',
  thursday: '목요일',
  friday: '금요일',
  saturday: '토요일',
  sunday: '일요일',
};

export const JS_DAY_TO_ROUTINE: Record<number, keyof typeof WORKOUT_ROUTINES> = {
  0: 'sunday',
  1: 'monday',
  2: 'tuesday',
  3: 'wednesday',
  4: 'thursday',
  5: 'friday',
  6: 'saturday',
};

// 운동일 (streak 계산용): 월·화·수·금·토
export const WORKOUT_DAYS = new Set([1, 2, 3, 5, 6]);
