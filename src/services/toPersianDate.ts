/* eslint-disable prettier/prettier */
// تابع تبدیل تاریخ میلادی به شمسی
const gregorianToJalaali = (gy: number, gm: number, gd: number) => {
    const g_d_n = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    let jy = (gy <= 1600) ? 0 : 979;
    gy -= (gy <= 1600) ? 621 : 1600;
    let gy2 = (gm > 2) ? (gy + 1) : gy;
    let days = (365 * gy) + (Math.floor((gy2 + 3) / 4)) - (Math.floor((gy2 + 99) / 100)) +
        (Math.floor((gy2 + 399) / 400)) - 80 + gd + g_d_n[gm - 1];
    jy += 33 * Math.floor(days / 12053);
    days %= 12053;
    jy += 4 * Math.floor(days / 1461);
    days %= 1461;
    if (days > 365) {
        jy += Math.floor((days - 1) / 365);
        days = (days - 1) % 365;
    }
    let jm = (days < 186) ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
    let jd = 1 + ((days < 186) ? (days % 31) : ((days - 186) % 30));
    return { jy, jm, jd };
};

// فرمت تاریخ به شمسی
const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const gYear = date.getFullYear();
    const gMonth = date.getMonth() + 1;
    const gDay = date.getDate();

    // تبدیل میلادی به شمسی
    const jalaaliDate = gregorianToJalaali(gYear, gMonth, gDay);
    const monthNames = [
        'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
        'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
    ];

    return `${jalaaliDate.jd} ${monthNames[jalaaliDate.jm - 1]} ${jalaaliDate.jy}`;
};

export default formatDate;