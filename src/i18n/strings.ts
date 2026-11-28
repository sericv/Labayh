/** Minimal EN/AR string table with device-locale selection and RTL flag. */

import { getLocales } from 'expo-localization';

import type { TimeUnit } from '@/models/reminder';

type Lang = 'en' | 'ar';

const resources = {
  en: {
    appName: 'Labayh',
    tagline: 'Smart & gentle local reminders',
    homeTab: 'Home',
    settingsTab: 'Settings',
    activeReminders: 'Upcoming Reminders',
    newReminder: 'Create Reminder',
    newReminderSubtitle: 'Schedule a local notification right on your device',
    title: 'Title',
    titlePlaceholder: 'What should we remind you about?',
    note: 'Note',
    notePlaceholder: 'Optional details...',
    remindIn: 'Remind me in',
    quickPresets: 'Quick presets',
    amount: 'Amount',
    schedule: 'Schedule Reminder',
    empty: 'All caught up',
    emptyHint: 'No active reminders yet. Create your first one below.',
    delete: 'Delete',
    firesIn: 'in',
    due: 'Due now',
    permissionDenied: 'Notifications are turned off',
    permissionDeniedHint: 'Enable notifications in iOS Settings to receive your reminders on time.',
    openSettings: 'Open Settings',
    enable: 'Enable Notifications',
    enableHint: 'Allow alerts so Labayh can notify you even when closed.',
    notificationsReady: 'Notifications Active',
    notificationsOff: 'Notifications Off',
    notificationsPending: 'Permission Needed',
    seconds: 'Seconds',
    minutes: 'Minutes',
    hours: 'Hours',
    second: 'second',
    minute: 'minute',
    hour: 'hour',
    day: 'day',
    days: 'days',
    preset1m: '1m',
    preset5m: '5m',
    preset15m: '15m',
    preset1h: '1h',
    settingsTitle: 'Settings',
    settingsSubtitle: 'Customize your Labayh experience',
    appIcon: 'App Icon',
    appIconSubtitle: 'Choose how Labayh appears on your Home Screen',
    alRajhi: 'Al Rajhi',
    labayh: 'Labayh',
    active: 'Active',
    primaryIconBadge: 'Primary Icon',
    alternateIconBadge: 'Alternate Icon',
    switchingIcon: 'Switching...',
    notificationsSection: 'Notifications',
    notificationsSectionHint: 'Manage system alert permissions for local reminders',
    aboutSection: 'About Labayh',
    versionLabel: 'Version',
    localPrivacyNote: '100% private — all reminders are stored and scheduled locally on your device.',
    ok: 'OK',
    iconExpoGoTitle: 'Not supported in Expo Go',
    iconExpoGoBody:
      'Changing the app icon requires a Native Development Build and does not work inside Expo Go.',
    iconUnsupportedTitle: 'Not supported',
    iconUnsupportedBody: 'Changing the app icon is currently supported on iOS only.',
    iconModuleMissingTitle: 'Native module unavailable',
    iconModuleMissingBody:
      'ExpoAlternateAppIcons was not found. Make sure you are running a Native Development Build.',
    iconChangeErrorTitle: 'Could not change icon',
    iconChangeErrorBody: 'An error occurred while changing the app icon. Please try again.',
    expoGoIconNote: 'Changing the icon requires a Native Build and does not work inside Expo Go.',
    iconNotificationNote:
      'Note: On iOS, notifications display the primary app icon (Labayh) per Apple system rules.',
  },
  ar: {
    appName: 'لبيه',
    tagline: 'تذكيرات محلية ذكية ولطيفة',
    homeTab: 'الرئيسية',
    settingsTab: 'الإعدادات',
    activeReminders: 'التذكيرات القادمة',
    newReminder: 'تذكير جديد',
    newReminderSubtitle: 'جدول إشعاراً محلياً يصلك في وقته بدقة',
    title: 'العنوان',
    titlePlaceholder: 'بماذا تريد أن نذكّرك؟',
    note: 'ملاحظة',
    notePlaceholder: 'تفاصيل اختيارية...',
    remindIn: 'ذكّرني بعد',
    quickPresets: 'اختيار سريع',
    amount: 'المدة',
    schedule: 'جدولة التذكير',
    empty: 'لا توجد تذكيرات حالياً',
    emptyHint: 'أضف تذكيرك الأول من البطاقة بالأسفل للبدء.',
    delete: 'حذف',
    firesIn: 'خلال',
    due: 'حان الآن',
    permissionDenied: 'الإشعارات معطّلة',
    permissionDeniedHint: 'فعّل الإشعارات من إعدادات الجهاز لتصلك تذكيراتك في وقتها.',
    openSettings: 'فتح الإعدادات',
    enable: 'تفعيل الإشعارات',
    enableHint: 'اسمح بالإشعارات ليتمكن تطبيق لبيه من تنبيهك حتى عند إغلاقه.',
    notificationsReady: 'الإشعارات مفعّلة',
    notificationsOff: 'الإشعارات معطّلة',
    notificationsPending: 'تفعيل مطلوب',
    seconds: 'ثوانٍ',
    minutes: 'دقائق',
    hours: 'ساعات',
    second: 'ثانية',
    minute: 'دقيقة',
    hour: 'ساعة',
    day: 'يوم',
    days: 'أيام',
    preset1m: '١ د',
    preset5m: '٥ د',
    preset15m: '١٥ د',
    preset1h: '١ س',
    settingsTitle: 'الإعدادات',
    settingsSubtitle: 'خصّص تجربة تطبيق لبيه كما تحب',
    appIcon: 'أيقونة التطبيق',
    appIconSubtitle: 'اختر الشكل الذي يظهر به تطبيق لبيه على شاشتك الرئيسية',
    alRajhi: 'الراجحي',
    labayh: 'لبيه',
    active: 'مفعّلة',
    primaryIconBadge: 'الأيقونة الأساسية',
    alternateIconBadge: 'الأيقونة البديلة',
    switchingIcon: 'جارٍ التبديل...',
    notificationsSection: 'الإشعارات',
    notificationsSectionHint: 'إدارة صلاحيات التنبيهات المحلية على جهازك',
    aboutSection: 'عن تطبيق لبيه',
    versionLabel: 'الإصدار',
    localPrivacyNote: 'خصوصية تامة — جميع التذكيرات تُحفظ وتُجدول محلياً على جهازك فقط.',
    ok: 'حسناً',
    iconExpoGoTitle: 'غير مدعوم في Expo Go',
    iconExpoGoBody:
      'تغيير أيقونة التطبيق يتطلب نسخة أصلية (Native Development Build) ولا يعمل داخل تطبيق Expo Go.',
    iconUnsupportedTitle: 'غير مدعوم',
    iconUnsupportedBody: 'تغيير أيقونة التطبيق مدعوم حالياً على نظام iOS فقط.',
    iconModuleMissingTitle: 'الوحدة الأصلية غير متوفرة',
    iconModuleMissingBody:
      'لم يتم العثور على وحدة ExpoAlternateAppIcons. تأكد من تشغيل التطبيق عبر Native Development Build.',
    iconChangeErrorTitle: 'تعذر تغيير الأيقونة',
    iconChangeErrorBody: 'حدث خطأ أثناء محاولة تغيير أيقونة التطبيق. يرجى المحاولة مرة أخرى.',
    expoGoIconNote: 'تغيير الأيقونة يتطلب بناء نسخة أصلية (Native Build) ولا يعمل داخل Expo Go.',
    iconNotificationNote:
      'ملاحظة: في نظام iOS، تعرض الإشعارات الأيقونة الأساسية للتطبيق (لبيه) بحسب قيود نظام Apple.',
  },
} as const;

export type StringKey = keyof (typeof resources)['en'];

function resolveLang(): Lang {
  const code = getLocales()[0]?.languageCode?.toLowerCase();
  return code === 'ar' ? 'ar' : 'en';
}

export const lang: Lang = resolveLang();
export const isRTL: boolean = lang === 'ar';

/** Translate a key for the active device language. */
export function t(key: StringKey): string {
  return resources[lang][key];
}

/** Localized label for a time unit (plural). */
export function unitLabel(unit: TimeUnit): string {
  return t(unit);
}
