// Balkan Vakfı — Scholarship (Burs) shared contract for the WEB app.
// Ported verbatim from the mobile app's src/constants/scholarship.ts so the
// two stay in lockstep. Declaration texts are the foundation's official legal
// texts — reproduce exactly, never paraphrase.

// ---------------------------------------------------------------------------
// Status
// ---------------------------------------------------------------------------
export type ScholarshipStatus =
  | 'pending'        // received — student can still review + update
  | 'under_review'   // council took it under review — student locked out
  | 'revision'
  | 'admin_review'
  | 'approved'
  | 'rejected';

export const STATUS_LABEL: Record<ScholarshipStatus, string> = {
  pending: 'Alındı',
  under_review: 'İncelemede',
  revision: 'Düzeltme Bekleniyor',
  admin_review: 'Yönetim Onayında',
  approved: 'Onaylandı',
  rejected: 'Reddedildi',
};

export const STATUS_COLOR: Record<ScholarshipStatus, string> = {
  pending: '#C09456',
  under_review: '#7C5CBF',
  revision: '#D98E2B',
  admin_review: '#2F6DB4',
  approved: '#2E8B57',
  rejected: '#C0392B',
};

/** Statuses that block a student from starting a new application. */
export const ACTIVE_STATUSES: ScholarshipStatus[] = [
  'pending',
  'under_review',
  'revision',
  'admin_review',
  'approved',
];

// ---------------------------------------------------------------------------
// Selection options
// ---------------------------------------------------------------------------
export const CLASS_YEAR_OPTIONS = [
  'Hazırlık', '1. Sınıf', '2. Sınıf', '3. Sınıf', '4. Sınıf', '5. Sınıf', '6. Sınıf',
  'Yüksek Lisans', 'Doktora',
];

export type FamilyResidence = 'kendi_evleri' | 'kiraci' | 'aile_ortak';
export const FAMILY_RESIDENCE_OPTIONS: { value: FamilyResidence; label: string }[] = [
  { value: 'kendi_evleri', label: 'Kendi Evleri' },
  { value: 'kiraci', label: 'Kiracı' },
  { value: 'aile_ortak', label: 'Ortak Aile' },
];

export const COUNTRY_OPTIONS = [
  'Türkiye', 'Kosova', 'Arnavutluk', 'Kuzey Makedonya', 'Bosna-Hersek',
  'Sırbistan', 'Karadağ', 'Bulgaristan', 'Yunanistan', 'Hırvatistan',
  'Romanya', 'Slovenya', 'Diğer',
];

// ---------------------------------------------------------------------------
// Uploads
// ---------------------------------------------------------------------------
export type UploadKey = 'passport_doc' | 'transcript' | 'ogrenci_belgesi' | 'photo';

export const UPLOADS: {
  key: UploadKey;
  label: string;
  note?: string;
  accept: string;
}[] = [
  {
    key: 'passport_doc',
    label: 'Pasaport',
    accept: 'image/*,application/pdf',
    note: 'Pasaportunuzun fotoğraflı sayfasının net bir görüntüsü.',
  },
  {
    key: 'transcript',
    label: 'Transkript',
    accept: 'image/*,application/pdf',
    note: 'Üniversite 1. sınıf öğrencisiyseniz ve henüz üniversite transkriptiniz yoksa lise transkriptinizi yükleyebilirsiniz.',
  },
  {
    key: 'ogrenci_belgesi',
    label: 'Öğrenci Belgesi',
    accept: 'image/*,application/pdf',
    note: 'Yeni kayıt olduysanız ve henüz öğrenci belgeniz yoksa üniversite kabul/kayıt mektubunuzu yükleyebilirsiniz. Öğrenci belgenizi aldığınızda başvurunuzu güncelleyip yüklemeniz gerekir; belge tamamlanana kadar başvurunuz incelemede kalır.',
  },
  {
    key: 'photo',
    label: 'Vesikalık Fotoğraf',
    accept: 'image/jpeg,image/png',
    note: 'Resmi vesikalık şart değil — yüzünüzün net göründüğü, beyaz/açık arka planlı bir fotoğraf yeterlidir.',
  },
];

// ---------------------------------------------------------------------------
// Consents (declarations) — verbatim official texts.
// ---------------------------------------------------------------------------
export type ConsentKey =
  | 'consent_taahhutname'
  | 'consent_adli'
  | 'consent_kvkk'
  | 'consent_sosyal_medya'
  | 'consent_karne_beyan';

export const TAAHHUTNAME_INTRO =
  'Balkan Ülkeleri Kültürel Araştırmalar ve Eğitim Vakfı burs programına başvuru yapmış olduğum başvuru kapsamında aşağıdaki hususları kabul, beyan ve taahhüt ederim.';

export const TAAHHUTNAME_MADDELER = [
  'Başvuru formunda ve ekinde sunmuş olduğum bilgi ve belgelerin eksiksiz, doğru ve güncel olduğunu beyan ederim.',
  'Tarafımdan verilen bilgi ve belgelerin gerçeğe aykırı, eksik, yanıltıcı veya sahte olduğunun tespit edilmesi halinde burs hakkımın iptal edilebileceğini kabul ederim.',
  'Eğitim gördüğüm kurumdan disiplin cezası almam, hakkımda disiplin soruşturması açılması, adli veya idari bir soruşturma ya da kovuşturma yürütülmesi halinde durumu gecikmeksizin Vakfa bildireceğimi kabul ederim.',
  'Üniversite kaydımın silinmesi, okul ile ilişiğimin kesilmesi, kayıt dondurmam, yatay veya dikey geçiş yapmam, eğitimime ara vermem ya da öğrencilik statümü etkileyen herhangi bir durumun ortaya çıkması halinde Vakfa derhal bilgi vereceğimi kabul ederim.',
  'Başvuru sırasında bildirdiğim adres, telefon, elektronik posta ve diğer iletişim bilgilerinde meydana gelecek değişiklikleri en geç 15 gün içinde Vakfa bildireceğimi kabul ederim.',
  'Balkan Ülkeleri Kültürel Araştırmalar ve Eğitim Vakfı mobil uygulamasını cep telefonuma yükleyeceğimi, uygulama üzerinden yapılacak duyuru ve bilgilendirmeleri düzenli olarak takip edeceğimi kabul ederim.',
  'Vakıf tarafından bursiyerlere yönelik oluşturulacak WhatsApp gruplarına dahil edilmeyi ve bu gruplar üzerinden yapılacak duyuru ve bilgilendirmeleri takip etmeyi kabul ederim.',
  'Vakıf tarafından düzenlenen eğitim, seminer, konferans, sosyal sorumluluk çalışmaları ve benzeri faaliyetlere imkanlarım ölçüsünde katılım sağlamaya gayret edeceğimi beyan ederim.',
  'Yukarıda belirtilen hususları Vakfa bildirmemem, gerçeğe aykırı beyanda bulunduğumun veya burs almaya engel bir durumu gizlediğimin tespit edilmesi halinde bursumun kesilebileceğini, tarafıma yapılan burs ödemelerinin iadesinin talep edilebileceğini ve Vakfın yasal haklarını kullanabileceğini kabul ederim.',
];

export const TAAHHUTNAME_CLOSING =
  'İşbu taahhütnameyi okuyarak, özgür iradem ile kabul ettiğimi beyan ederim.';

export const ADLI_DURUM_TEXT = [
  'Balkan Ülkeleri Kültürel Araştırmalar ve Eğitim Vakfı burs başvurum kapsamında, kasten işlenmiş bir suçtan dolayı kesinleşmiş mahkumiyet kararım bulunmadığını, terör, uyuşturucu ticareti, insan kaçakçılığı, cinsel dokunulmazlığa karşı suçlar, dolandırıcılık, zimmet, rüşvet, hırsızlık, sahtecilik, kara para aklama ve benzeri yüz kızartıcı suçlardan dolayı kesinleşmiş bir mahkumiyetimin olmadığını beyan ederim.',
  'Hakkımda devam eden bir adli soruşturma, kovuşturma veya mahkeme süreci bulunması halinde bunu başvuru sırasında Vakfa bildireceğimi kabul ederim.',
  'Bu beyanın gerçeğe aykırı olduğunun sonradan tespit edilmesi halinde bursumun iptal edilebileceğini, tarafıma yapılan burs ödemelerinin iadesinin talep edilebileceğini ve Vakfın yasal haklarını kullanabileceğini kabul ederim.',
];

export const KVKK_TEXT = [
  '6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında tarafıma sunulan Aydınlatma Metni\'ni okuduğumu ve anladığımı beyan ederim.',
  'Balkan Ülkeleri Kültürel Araştırmalar ve Eğitim Vakfı tarafından burs başvuru ve değerlendirme süreçlerinin yürütülmesi, burs ödemelerinin gerçekleştirilmesi, bursiyer kayıtlarının tutulması, vakıf faaliyetleri hakkında bilgilendirme yapılması, eğitim ve sosyal sorumluluk faaliyetlerinin planlanması ve yürütülmesi amacıyla, kimlik bilgilerimin, iletişim bilgilerimin, eğitim bilgilerimin, akademik başarı bilgilerimin, banka hesap bilgilerimin, sosyal medya bilgilerimin ve başvuru kapsamında sunmuş olduğum diğer bilgi ve belgelerin işlenmesine açık rıza veriyorum.',
  'Ayrıca vakıf tarafından düzenlenen eğitim, kültür, burs, gezi, seminer, toplantı ve benzeri faaliyetlerde çekilen fotoğraf ve video kayıtlarının; vakfın internet sitesi, mobil uygulaması, sosyal medya hesapları, tanıtım materyalleri, faaliyet raporları ve kurumsal yayınlarında kullanılmasına açık rıza veriyorum.',
  'Dilediğim zaman yürürlükteki mevzuat çerçevesinde sahip olduğum hakları kullanabileceğim konusunda bilgilendirildiğimi kabul ederim.',
];

export const SOSYAL_MEDYA_BEYAN =
  'Yukarıda bildirmiş olduğum sosyal medya hesaplarının tarafıma ait olduğunu beyan ederim. Bu bilgilerde meydana gelecek değişiklikleri makul süre içerisinde Balkan Ülkeleri Kültürel Araştırmalar ve Eğitim Vakfı\'na bildireceğimi kabul ederim.';

export const KARNE_BEYAN =
  'Bu başvuru formunda ve ekinde sunmuş olduğum tüm bilgi ve belgelerin eksiksiz, doğru ve güncel olduğunu beyan ederim. Başvuru sürecinde veya burs almaya hak kazandıktan sonra vermiş olduğum bilgi ve belgelerin gerçeğe aykırı, eksik, yanıltıcı veya sahte olduğunun tespit edilmesi halinde, tarafıma sağlanan bursun kesilmesini, yapılan ödemelerin iadesini talep edilebileceğini ve bursiyerlik hakkımın sona erdirilebileceğini kabul ederim. Balkan Ülkeleri Kültürel Araştırmalar ve Eğitim Vakfı tarafından bursiyerlere yönelik duyuru, bilgilendirme ve iletişim faaliyetlerinin yürütülebilmesi amacıyla Vakfa ait mobil uygulamayı cep telefonuma yükleyeceğimi ve uygulama üzerinden yapılacak duyuru, bilgilendirme ve bildirimleri düzenli olarak takip edeceğimi kabul ve taahhüt ederim. Vakıf tarafından bursiyerlere yönelik iletişim, koordinasyon ve bilgilendirme faaliyetlerinin yürütülmesi amacıyla oluşturulacak WhatsApp gruplarına dahil edilmeyi, grup üzerinden yapılacak duyuru ve bilgilendirmeleri takip etmeyi ve iletişim bilgilerimin bu amaçla kullanılmasını kabul ederim. İletişim bilgilerimde meydana gelecek değişiklikleri en geç 15 gün içerisinde Vakfa bildireceğimi kabul ederim. Vakıf tarafından bursiyerlere yönelik olarak gerçekleştirilecek eğitim, seminer, toplantı, sosyal sorumluluk ve benzeri faaliyetlere imkanlarım ölçüsünde katılım sağlamaya gayret edeceğimi beyan ederim. İşbu beyan ve taahhüdü okuyarak kabul ettiğimi beyan ederim.';

export interface ConsentDef {
  key: ConsentKey;
  title: string;
  paragraphs: string[];
  items?: string[];
  checkboxLabel: string;
}

export const CONSENTS: ConsentDef[] = [
  {
    key: 'consent_taahhutname',
    title: 'Bursiyer Adayı Beyan ve Taahhütname',
    paragraphs: [TAAHHUTNAME_INTRO, TAAHHUTNAME_CLOSING],
    items: TAAHHUTNAME_MADDELER,
    checkboxLabel: 'Taahhütnameyi okudum, kabul ediyorum.',
  },
  {
    key: 'consent_adli',
    title: 'Adli Durum Beyanı',
    paragraphs: ADLI_DURUM_TEXT,
    checkboxLabel: 'Adli durum beyanını okudum, kabul ediyorum.',
  },
  {
    key: 'consent_kvkk',
    title: 'KVKK Açık Rıza Beyanı',
    paragraphs: KVKK_TEXT,
    checkboxLabel: 'KVKK açık rıza beyanını okudum, kabul ediyorum.',
  },
  {
    key: 'consent_sosyal_medya',
    title: 'Sosyal Medya Beyanı',
    paragraphs: [SOSYAL_MEDYA_BEYAN],
    checkboxLabel: 'Sosyal medya beyanını okudum, kabul ediyorum.',
  },
  {
    key: 'consent_karne_beyan',
    title: 'Bursiyer Karnesi Beyan ve Taahhüt',
    paragraphs: [KARNE_BEYAN],
    checkboxLabel: 'Karne beyan ve taahhüdünü okudum, kabul ediyorum.',
  },
];

// ---------------------------------------------------------------------------
// Application shape (camelCase). DB columns are snake_case; lib/scholarship.ts maps.
// ---------------------------------------------------------------------------
export interface ScholarshipApplication {
  id: string;
  applicantId: string;
  status: ScholarshipStatus;

  fullName: string;
  passportNo: string;
  nationalId: string;
  email: string;
  phone: string;
  trAddress: string;
  /** Student doesn't have a Türkiye address yet; must update once known. */
  noTrAddress: boolean;
  country: string;

  university: string;
  faculty: string;
  department: string;
  classYear: string;
  repeatedClass: boolean | null;
  primarySchool: string;
  middleSchool: string;
  highSchool: string;

  fatherAlive: boolean | null;
  fatherJob: string;
  fatherAge: string;
  motherAlive: boolean | null;
  motherJob: string;
  motherAge: string;
  familyResidence: FamilyResidence | '';

  noBankAccount: boolean;
  bankName: string;
  iban: string;

  instagram: string;
  xTwitter: string;
  facebook: string;
  linkedin: string;
  tiktok: string;
  otherSocial: string;

  /** Optional reference person (name, relation, contact). Not every student has one. */
  referencePerson: string;

  consentTaahhutname: boolean;
  consentAdli: boolean;
  consentKvkk: boolean;
  consentSosyalMedya: boolean;
  consentKarneBeyan: boolean;

  signatureUrl: string | null;
  passportDocUrl: string | null;
  transcriptUrl: string | null;
  ogrenciBelgesiUrl: string | null;
  photoUrl: string | null;

  studentPdfUrl: string | null;
  councilPdfUrl: string | null;

  feedbackNote: string | null;
  rejectReason: string | null;
  councilReviewedBy: string | null;
  councilReviewedAt: string | null;
  adminReviewedBy: string | null;
  adminReviewedAt: string | null;

  createdAt: string;
  updatedAt: string;
  submittedAt: string | null;
}

export type ScholarshipFormDraft = Omit<
  ScholarshipApplication,
  | 'id' | 'applicantId' | 'status'
  | 'signatureUrl' | 'passportDocUrl' | 'transcriptUrl' | 'ogrenciBelgesiUrl' | 'photoUrl'
  | 'studentPdfUrl' | 'councilPdfUrl'
  | 'feedbackNote' | 'rejectReason'
  | 'councilReviewedBy' | 'councilReviewedAt' | 'adminReviewedBy' | 'adminReviewedAt'
  | 'createdAt' | 'updatedAt' | 'submittedAt'
>;

export const EMPTY_DRAFT: ScholarshipFormDraft = {
  fullName: '', passportNo: '', nationalId: '', email: '', phone: '', trAddress: '', noTrAddress: false, country: '',
  university: '', faculty: '', department: '', classYear: '', repeatedClass: null,
  primarySchool: '', middleSchool: '', highSchool: '',
  fatherAlive: null, fatherJob: '', fatherAge: '',
  motherAlive: null, motherJob: '', motherAge: '', familyResidence: '',
  noBankAccount: false, bankName: '', iban: '',
  instagram: '', xTwitter: '', facebook: '', linkedin: '', tiktok: '', otherSocial: '',
  referencePerson: '',
  consentTaahhutname: false, consentAdli: false, consentKvkk: false,
  consentSosyalMedya: false, consentKarneBeyan: false,
};

// Field label maps for the review/detail views.
export const PERSONAL_LABELS: Record<string, string> = {
  fullName: 'Ad Soyad', passportNo: 'Pasaport No', nationalId: 'Kimlik No',
  email: 'E-posta', phone: 'Telefon', trAddress: 'Türkiye Adresi', country: 'Ülke',
};
export const ACADEMIC_LABELS: Record<string, string> = {
  university: 'Üniversite', faculty: 'Fakülte', department: 'Bölüm',
  classYear: 'Sınıf', primarySchool: 'İlkokul', middleSchool: 'Ortaokul', highSchool: 'Lise',
};
