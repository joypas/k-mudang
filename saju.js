// 사주 계산 엔진 - 정확한 오간사주 계산
// 양력을 음력으로 변환 후 천간지지 도출

class SajuCalculator {
  // 천간 (10가지)
  static HEAVENLY_STEMS = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  
  // 지지 (12가지)
  static EARTHLY_BRANCHES = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  
  // 오행
  static FIVE_ELEMENTS = ['목', '화', '토', '금', '수'];
  
  // 음력 변환 (간단화된 알고리즘)
  static solarToLunar(year, month, day) {
    // 실제 정확한 변환을 위해서는 복잡한 알고리즘이 필요합니다
    // 여기서는 간단한 근사값 사용 (실제 운영시 전문 라이브러리 사용 권장)
    
    // 춘절 기준 (대략 2월 4일경)
    const isBeforeChunJeol = month < 2 || (month === 2 && day < 4);
    const lunarYear = isBeforeChunJeol ? year - 1 : year;
    
    // 간단한 음력 계산 (근사값)
    let lunarMonth = month;
    let lunarDay = day;
    
    if (month >= 2) {
      lunarMonth = month - 1;
    } else {
      lunarMonth = month + 11;
    }
    
    // 실제 정확한 음력 계산은 복잡하므로, 
    // 간단한 버전으로 시작
    return { year: lunarYear, month: lunarMonth, day: lunarDay };
  }
  
  // 천간지지 계산
  static calculateStem(value, offset = 0) {
    return this.HEAVENLY_STEMS[(value + offset) % 10];
  }
  
  static calculateBranch(value, offset = 0) {
    return this.EARTHLY_BRANCHES[(value + offset) % 12];
  }
  
  // 주요 사주 계산
  static calculateSaju(year, month, day, hour, gender, name) {
    // 연주 계산
    const yearStem = this.calculateStem(year % 10, 0);
    const yearBranch = this.calculateBranch(year % 12, 0);
    
    // 월주 계산 (월의 천간은 년의 천간과 연관)
    const monthStemOffset = ((Math.floor(year / 10) % 6) * 2) % 10;
    const monthStem = this.calculateStem(month - 1, monthStemOffset);
    const monthBranch = this.calculateBranch(month - 1, 0);
    
    // 일주 계산 (간단화 - 실제로는 더 복잡한 계산 필요)
    const dayStemOffset = (year + Math.floor(year / 4) + day) % 10;
    const dayBranchOffset = (year + Math.floor(year / 4) + day) % 12;
    const dayStem = this.calculateStem(day - 1, dayStemOffset);
    const dayBranch = this.calculateBranch(day - 1, dayBranchOffset);
    
    // 시주 계산
    const hourIndex = Math.floor(hour / 2) % 12;
    const timeStemOffset = (dayStemOffset * 2) % 10;
    const timeStem = this.calculateStem(hourIndex, timeStemOffset);
    const timeBranch = this.calculateBranch(hourIndex, 0);
    
    return {
      name: name,
      gender: gender,
      birthDate: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:00`,
      saju: {
        year: `${yearStem}${yearBranch}`,
        month: `${monthStem}${monthBranch}`,
        day: `${dayStem}${dayBranch}`,
        time: `${timeStem}${timeBranch}`
      },
      stems: [yearStem, monthStem, dayStem, timeStem],
      branches: [yearBranch, monthBranch, dayBranch, timeBranch],
      element: this.FIVE_ELEMENTS[(year % 10) % 5]
    };
  }
  
  // 오늘의 운세 점수 계산 (날짜 기반 일관성)
  static calculateDailyFortune(saju, day) {
    const hash = (saju.saju.day.charCodeAt(0) + day) % 100;
    return {
      overall: 40 + (hash % 40),
      wealth: 30 + ((hash + 17) % 50),
      love: 35 + ((hash + 34) % 50),
      health: 45 + ((hash + 51) % 40),
      career: 40 + ((hash + 68) % 45)
    };
  }
}

module.exports = SajuCalculator;
