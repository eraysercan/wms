import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const tr = {
  appTitle: 'Depo Yönetim Sistemi',
  common: {
    save: 'Kaydet', cancel: 'İptal', delete: 'Sil', edit: 'Düzenle', close: 'Kapat',
    loading: 'Yükleniyor...', yes: 'Evet', no: 'Hayır', actions: 'İşlemler',
    error: 'Hata', ok: 'Tamam', print: 'Yazdır', add: 'Ekle', confirm: 'Onayla',
  },
  login: {
    title: 'Giriş Yap', email: 'E-posta', password: 'Şifre', signIn: 'Giriş',
    signingIn: 'Giriş yapılıyor...', invalid: 'E-posta veya şifre hatalı.',
    inactive: 'Hesabınız dondurulmuş veya henüz onaylanmamış. Patronla iletişime geçin.',
    noProfile: 'Profil bulunamadı.',
  },
  nav: {
    inventory: 'Stok', scan: 'QR Tara', labels: 'Etiketler', movements: 'Hareketler',
    employees: 'Çalışanlar', logout: 'Çıkış',
  },
  cols: {
    no: 'No.', partCode: 'Part Code', govCode: 'Government Code', partDesc: 'Part Description',
    whQty: 'Warehouse Qty', govQty: 'Government Qty', variance: 'Variance',
    unitPrice: 'Unit Price', totalPrice: 'Total Price', notes: 'Notes',
  },
  inv: {
    searchPlaceholder: 'Part Code, Government Code veya açıklama ara...',
    addProduct: 'Yeni Ürün', editProduct: 'Ürünü Düzenle', export: 'Excel İndir',
    noResults: 'Kayıt bulunamadı.', totalItems: 'Ürün sayısı', totalValue: 'Toplam değer',
    fillCode: 'Part Code zorunludur.', duplicate: 'Bu Part Code zaten kayıtlı.',
    deleteConfirm: 'Bu ürün silinsin mi?', saved: 'Kaydedildi.', deleted: 'Silindi.',
    qrBtn: 'QR', shown: 'Gösterilen',
  },
  scan: {
    title: 'QR Kod Tara', start: 'Kamerayı Başlat', stop: 'Kamerayı Durdur',
    hint: 'Kamerayı ürünün QR koduna doğrultun.', manual: 'Veya Part Code yazın',
    find: 'Bul', notFound: 'Ürün bulunamadı.', addStock: 'STOK EKLE (+)',
    removeStock: 'STOK ÇIKAR (-)', quantity: 'Miktar', confirm: 'Onayla', note: 'Not (isteğe bağlı)',
    done: 'İşlem kaydedildi. Yeni stok:', noPermission: 'Bu işlem için yetkiniz yok.',
    cameraError: 'Kamera açılamadı. Tarayıcıda kamera iznini verin (HTTPS gerekir).',
    scanAgain: 'Yeni tarama', current: 'Mevcut stok',
  },
  labels: {
    title: 'QR Etiketleri', selectAll: 'Tümünü seç', clear: 'Temizle', selected: 'seçili',
    printBtn: 'Seçilenleri Yazdır', format: 'Format', a4: 'A4 (ızgara)',
    thermal: 'Termal etiket (50x30 mm)', none: 'Yazdırmak için ürün seçin.',
  },
  mov: {
    title: 'İşlem Geçmişi', date: 'Tarih / Saat', employee: 'Çalışan', product: 'Ürün',
    type: 'Tür', qty: 'Adet', before: 'Önce', after: 'Sonra', note: 'Not',
    IN: 'Giriş (+)', OUT: 'Çıkış (-)', ADJUST: 'Düzeltme', CREATE: 'Ürün eklendi',
    DELETE: 'Ürün silindi', live: 'Canlı', empty: 'Henüz işlem yok.',
  },
  emp: {
    title: 'Çalışan Yönetimi', add: 'Yeni Çalışan', fullName: 'Ad Soyad', email: 'E-posta',
    password: 'Şifre (en az 8 karakter)', active: 'Aktif', frozen: 'Donduruldu',
    resetPw: 'Şifre Sıfırla', newPassword: 'Yeni şifre (en az 8 karakter)', freeze: 'Dondur',
    unfreeze: 'Aktifleştir', deleteUser: 'Sil', perms: 'Yetkiler',
    perm_prices: 'Fiyatları görebilir', perm_add: 'Stok ekleyebilir (+)',
    perm_remove: 'Stok çıkarabilir (-)', perm_products: 'Ürün ekleyebilir/silebilir',
    perm_excel: 'Excel çıktısı alabilir', boss: 'Patron', employee: 'Çalışan',
    pwMin: 'Şifre en az 8 karakter olmalı.', deleteConfirm: 'Bu çalışan kalıcı olarak silinsin mi?',
    created: 'Çalışan oluşturuldu.', updated: 'Güncellendi.', status: 'Durum',
  },
  excel: { sheet: 'Stok', file: 'stok' },
};

const en = {
  appTitle: 'Warehouse Management System',
  common: {
    save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', close: 'Close',
    loading: 'Loading...', yes: 'Yes', no: 'No', actions: 'Actions',
    error: 'Error', ok: 'OK', print: 'Print', add: 'Add', confirm: 'Confirm',
  },
  login: {
    title: 'Sign In', email: 'Email', password: 'Password', signIn: 'Sign in',
    signingIn: 'Signing in...', invalid: 'Wrong email or password.',
    inactive: 'Your account is frozen or not approved yet. Contact the boss.',
    noProfile: 'Profile not found.',
  },
  nav: {
    inventory: 'Inventory', scan: 'Scan QR', labels: 'Labels', movements: 'Movements',
    employees: 'Employees', logout: 'Log out',
  },
  cols: {
    no: 'No.', partCode: 'Part Code', govCode: 'Government Code', partDesc: 'Part Description',
    whQty: 'Warehouse Qty', govQty: 'Government Qty', variance: 'Variance',
    unitPrice: 'Unit Price', totalPrice: 'Total Price', notes: 'Notes',
  },
  inv: {
    searchPlaceholder: 'Search Part Code, Government Code or description...',
    addProduct: 'New Product', editProduct: 'Edit Product', export: 'Download Excel',
    noResults: 'No records found.', totalItems: 'Products', totalValue: 'Total value',
    fillCode: 'Part Code is required.', duplicate: 'This Part Code already exists.',
    deleteConfirm: 'Delete this product?', saved: 'Saved.', deleted: 'Deleted.',
    qrBtn: 'QR', shown: 'Shown',
  },
  scan: {
    title: 'Scan QR Code', start: 'Start Camera', stop: 'Stop Camera',
    hint: 'Point the camera at the product QR code.', manual: 'Or type the Part Code',
    find: 'Find', notFound: 'Product not found.', addStock: 'ADD STOCK (+)',
    removeStock: 'REMOVE STOCK (-)', quantity: 'Quantity', confirm: 'Confirm', note: 'Note (optional)',
    done: 'Saved. New stock:', noPermission: 'You do not have permission for this action.',
    cameraError: 'Could not open the camera. Allow camera access in the browser (HTTPS required).',
    scanAgain: 'Scan again', current: 'Current stock',
  },
  labels: {
    title: 'QR Labels', selectAll: 'Select all', clear: 'Clear', selected: 'selected',
    printBtn: 'Print Selected', format: 'Format', a4: 'A4 (grid)',
    thermal: 'Thermal label (50x30 mm)', none: 'Select products to print.',
  },
  mov: {
    title: 'Activity Log', date: 'Date / Time', employee: 'Employee', product: 'Product',
    type: 'Type', qty: 'Qty', before: 'Before', after: 'After', note: 'Note',
    IN: 'In (+)', OUT: 'Out (-)', ADJUST: 'Adjustment', CREATE: 'Product added',
    DELETE: 'Product deleted', live: 'Live', empty: 'No activity yet.',
  },
  emp: {
    title: 'Employee Management', add: 'New Employee', fullName: 'Full name', email: 'Email',
    password: 'Password (min 8 characters)', active: 'Active', frozen: 'Frozen',
    resetPw: 'Reset Password', newPassword: 'New password (min 8 characters)', freeze: 'Freeze',
    unfreeze: 'Activate', deleteUser: 'Delete', perms: 'Permissions',
    perm_prices: 'Can see prices', perm_add: 'Can add stock (+)',
    perm_remove: 'Can remove stock (-)', perm_products: 'Can add/delete products',
    perm_excel: 'Can export Excel', boss: 'Boss', employee: 'Employee',
    pwMin: 'Password must be at least 8 characters.', deleteConfirm: 'Permanently delete this employee?',
    created: 'Employee created.', updated: 'Updated.', status: 'Status',
  },
  excel: { sheet: 'Inventory', file: 'inventory' },
};

const ka = {
  appTitle: 'საწყობის მართვის სისტემა',
  common: {
    save: 'შენახვა', cancel: 'გაუქმება', delete: 'წაშლა', edit: 'რედაქტირება', close: 'დახურვა',
    loading: 'იტვირთება...', yes: 'დიახ', no: 'არა', actions: 'მოქმედებები',
    error: 'შეცდომა', ok: 'კარგი', print: 'ბეჭდვა', add: 'დამატება', confirm: 'დადასტურება',
  },
  login: {
    title: 'შესვლა', email: 'ელფოსტა', password: 'პაროლი', signIn: 'შესვლა',
    signingIn: 'შედის...', invalid: 'ელფოსტა ან პაროლი არასწორია.',
    inactive: 'თქვენი ანგარიში გაყინულია ან ჯერ არ არის დადასტურებული. დაუკავშირდით მფლობელს.',
    noProfile: 'პროფილი ვერ მოიძებნა.',
  },
  nav: {
    inventory: 'მარაგი', scan: 'QR სკანირება', labels: 'ეტიკეტები', movements: 'მოძრაობა',
    employees: 'თანამშრომლები', logout: 'გასვლა',
  },
  cols: {
    no: 'No.', partCode: 'Part Code', govCode: 'Government Code', partDesc: 'Part Description',
    whQty: 'Warehouse Qty', govQty: 'Government Qty', variance: 'Variance',
    unitPrice: 'Unit Price', totalPrice: 'Total Price', notes: 'Notes',
  },
  inv: {
    searchPlaceholder: 'ძიება: Part Code, Government Code ან აღწერა...',
    addProduct: 'ახალი პროდუქტი', editProduct: 'პროდუქტის რედაქტირება', export: 'Excel-ის ჩამოტვირთვა',
    noResults: 'ჩანაწერი ვერ მოიძებნა.', totalItems: 'პროდუქტები', totalValue: 'ჯამური ღირებულება',
    fillCode: 'Part Code სავალდებულოა.', duplicate: 'ეს Part Code უკვე არსებობს.',
    deleteConfirm: 'წაიშალოს ეს პროდუქტი?', saved: 'შენახულია.', deleted: 'წაშლილია.',
    qrBtn: 'QR', shown: 'ნაჩვენებია',
  },
  scan: {
    title: 'QR კოდის სკანირება', start: 'კამერის ჩართვა', stop: 'კამერის გამორთვა',
    hint: 'მიმართეთ კამერა პროდუქტის QR კოდისკენ.', manual: 'ან ჩაწერეთ Part Code',
    find: 'ძებნა', notFound: 'პროდუქტი ვერ მოიძებნა.', addStock: 'მარაგის დამატება (+)',
    removeStock: 'მარაგის გამოკლება (-)', quantity: 'რაოდენობა', confirm: 'დადასტურება', note: 'შენიშვნა (არასავალდებულო)',
    done: 'შენახულია. ახალი მარაგი:', noPermission: 'ამ მოქმედების უფლება არ გაქვთ.',
    cameraError: 'კამერა ვერ ჩაირთო. ბრაუზერში დაუშვით კამერაზე წვდომა (საჭიროა HTTPS).',
    scanAgain: 'ახალი სკანირება', current: 'მიმდინარე მარაგი',
  },
  labels: {
    title: 'QR ეტიკეტები', selectAll: 'ყველას არჩევა', clear: 'გასუფთავება', selected: 'არჩეულია',
    printBtn: 'არჩეულის ბეჭდვა', format: 'ფორმატი', a4: 'A4 (ბადე)',
    thermal: 'თერმული ეტიკეტი (50x30 მმ)', none: 'საბეჭდად აირჩიეთ პროდუქტები.',
  },
  mov: {
    title: 'მოქმედებების ისტორია', date: 'თარიღი / დრო', employee: 'თანამშრომელი', product: 'პროდუქტი',
    type: 'ტიპი', qty: 'რაოდ.', before: 'მანამდე', after: 'შემდეგ', note: 'შენიშვნა',
    IN: 'შემოტანა (+)', OUT: 'გატანა (-)', ADJUST: 'კორექტირება', CREATE: 'პროდუქტი დაემატა',
    DELETE: 'პროდუქტი წაიშალა', live: 'პირდაპირი', empty: 'მოქმედებები ჯერ არ არის.',
  },
  emp: {
    title: 'თანამშრომლების მართვა', add: 'ახალი თანამშრომელი', fullName: 'სახელი და გვარი', email: 'ელფოსტა',
    password: 'პაროლი (მინიმუმ 8 სიმბოლო)', active: 'აქტიური', frozen: 'გაყინული',
    resetPw: 'პაროლის შეცვლა', newPassword: 'ახალი პაროლი (მინიმუმ 8 სიმბოლო)', freeze: 'გაყინვა',
    unfreeze: 'გააქტიურება', deleteUser: 'წაშლა', perms: 'უფლებები',
    perm_prices: 'შეუძლია ფასების ნახვა', perm_add: 'შეუძლია მარაგის დამატება (+)',
    perm_remove: 'შეუძლია მარაგის გამოკლება (-)', perm_products: 'შეუძლია პროდუქტის დამატება/წაშლა',
    perm_excel: 'შეუძლია Excel-ის ექსპორტი', boss: 'მფლობელი', employee: 'თანამშრომელი',
    pwMin: 'პაროლი უნდა შეიცავდეს მინიმუმ 8 სიმბოლოს.', deleteConfirm: 'სამუდამოდ წაიშალოს ეს თანამშრომელი?',
    created: 'თანამშრომელი შეიქმნა.', updated: 'განახლებულია.', status: 'სტატუსი',
  },
  excel: { sheet: 'მარაგი', file: 'inventory' },
};

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      tr: { translation: tr },
      en: { translation: en },
      ka: { translation: ka },
    },
    lng: 'tr',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });
}

export default i18n;
