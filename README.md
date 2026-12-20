# مواقيت الصلاة — تطبيق آيفون

## التجهيز (على جهاز كمبيوتر، مرة واحدة)
1. ثبّت Node.js من nodejs.org
2. أنشئ مشروعاً فارغاً:
   npx create-expo-app@latest mawaqit --template blank
   cd mawaqit
3. ثبّت المكتبات:
   npx expo install expo-notifications expo-location @react-native-async-storage/async-storage expo-dev-client
4. انسخ الملفات App.js و prayer.js و app.json ومجلد assets من هذا المجلد فوق ملفات المشروع (استبدل الموجود).
   غيّر "com.yourname.mawaqit" في app.json إلى اسم فريد لك.

## تغيير صوت الأذان
استبدل assets/adhan.wav بتسجيل الأذان الذي تريده. يلزم أن يكون الملف **30 ثانية أو أقل** (حد iOS للتنبيهات).
الصيغ المقبولة: wav أو caf أو aiff.

## التشغيل على آيفونك
يحتاج الأذان المخصص "نسخة تطوير" وليس Expo Go.

الطريقة أ — حساب Apple Developer (99$ سنوياً)، من أي جهاز:
   npm i -g eas-cli
   eas login
   eas build --profile development --platform ios
   ثم ثبّت التطبيق على الهاتف من الرابط الذي يعطيه EAS، وشغّل: npx expo start --dev-client

الطريقة ب — مجانية، تحتاج ماك وXcode (التطبيق يصلح 7 أيام ثم يُعاد تثبيته):
   npx expo run:ios --device
   اختر فريقك الشخصي (Personal Team) في Xcode عند الطلب.

## ملاحظات
- التنبيهات تُجدول 12 يوماً تقريباً، وتتجدد كلما فتحت التطبيق. افتحه مرة كل أسبوع على الأقل.
- iOS يقطع صوت التنبيه عند 30 ثانية، فلا يمكن تشغيل أذان كامل أطول من ذلك.
- لو كان الهاتف في وضع الصامت أو التركيز (Focus) فقد لا يُسمع الصوت.
