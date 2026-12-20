import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, I18nManager } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { times, METHODS, qibla } from './prayer';
import { AZ } from './adhkar';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowAlert: true, shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

const NAMES = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const AR = s => String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const fmt = t => { let h = t.getHours(), m = t.getMinutes(); const p = h >= 12 ? 'م' : 'ص'; h = h % 12 || 12; return AR(h + ':' + String(m).padStart(2, '0')) + ' ' + p; };
const tzOf = dt => -dt.getTimezoneOffset() / 60;

// iOS يسمح بـ 64 تنبيهاً مجدولاً كحد أقصى، فنجدول نحو 12 يوماً ونعيد الجدولة كلما فتحت التطبيق
async function schedule(lat, lng, method) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const now = new Date(); let n = 0;
  for (let i = 0; i < 14 && n < 60; i++) {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const T = times(dt.getFullYear(), dt.getMonth(), dt.getDate(), lat, lng, tzOf(dt), method);
    for (const k of PRAYERS) {
      if (T[k] > now && n < 60) {
        await Notifications.scheduleNotificationAsync({
          content: { title: 'حان الآن موعد أذان ' + NAMES[k], body: fmt(T[k]), sound: 'adhan.wav' },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: T[k] },
        });
        n++;
      }
    }
  }
}

export default function App() {
  const [loc, setLoc] = useState(null);
  const [method, setMethod] = useState('eg');
  const [msg, setMsg] = useState('');
  const [tick, setTick] = useState(0);
  const [hd, setHd] = useState(null);
  const [tab, setTab] = useState(new Date().getHours() < 15 ? 0 : 1);
  const [cnt, setCnt] = useState(AZ.map(a => a[2]));

  const refreshLocation = useCallback(async () => {
    setMsg('جارٍ تحديد الموقع…');
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') { setMsg('يلزم السماح بالموقع لحساب المواقيت.'); return; }
    const p = await Location.getCurrentPositionAsync({});
    const l = { lat: p.coords.latitude, lng: p.coords.longitude };
    setLoc(l); await AsyncStorage.setItem('loc', JSON.stringify(l)); setMsg('');
  }, []);

  useEffect(() => {
    (async () => {
      await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true } });
      const m = await AsyncStorage.getItem('method'); if (m) setMethod(m);
      const l = await AsyncStorage.getItem('loc');
      if (l) setLoc(JSON.parse(l)); else refreshLocation();
    })();
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => { if (loc) schedule(loc.lat, loc.lng, method).catch(e => setMsg(String(e))); }, [loc, method]);

  // البوصلة: تتبّع اتجاه الهاتف
  useEffect(() => {
    let sub;
    if (!loc) return;
    Location.watchHeadingAsync(h => setHd(h.trueHeading >= 0 ? h.trueHeading : h.magHeading)).then(x => { sub = x; }).catch(() => {});
    return () => { sub && sub.remove(); };
  }, [loc]);

  const cycle = async () => {
    const ks = Object.keys(METHODS), nx = ks[(ks.indexOf(method) + 1) % ks.length];
    setMethod(nx); await AsyncStorage.setItem('method', nx);
  };

  const now = new Date();
  let list = [], next = null, count = '';
  if (loc) {
    const T = times(now.getFullYear(), now.getMonth(), now.getDate(), loc.lat, loc.lng, tzOf(now), method);
    list = Object.keys(NAMES).map(k => [k, T[k]]);
    let nk = PRAYERS.find(k => T[k] > now), nt;
    if (nk) nt = T[nk]; else {
      const tm = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      nk = 'fajr'; nt = times(tm.getFullYear(), tm.getMonth(), tm.getDate(), loc.lat, loc.lng, tzOf(tm), method).fajr;
    }
    next = nk;
    const s = Math.max(0, Math.round((nt - now) / 1000));
    count = AR([Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60].map(v => String(v).padStart(2, '0')).join(':'));
  }

  return (
    <ScrollView style={st.root} contentContainerStyle={st.wrap}>
      <Text style={st.mute}>الصلاة القادمة</Text>
      <Text style={st.name}>{next ? NAMES[next] : '—'}</Text>
      <Text style={st.count}>{count}</Text>
      <View style={st.card}>
        {list.map(([k, t]) => (
          <View key={k} style={[st.row, k === next && st.on]}>
            <Text style={[st.n, k === 'sunrise' && st.mute, k === next && st.gold]}>{NAMES[k]}</Text>
            <Text style={[st.t, k === 'sunrise' && st.mute]}>{fmt(t)}</Text>
          </View>
        ))}
      </View>
      {loc && (() => {
        const b = qibla(loc.lat, loc.lng);
        const ok = hd != null && Math.abs(((b - hd + 540) % 360) - 180) < 4;
        return (
          <View style={st.qb}>
            <Text style={[st.mute, ok && st.gold]}>{ok ? 'أنت باتجاه القبلة ✓' : 'اتجاه القبلة: ' + AR(Math.round(b)) + '° من الشمال'}</Text>
            <View style={st.dial}>
              <Text style={[st.arrow, ok && st.gold, { transform: [{ rotate: (b - (hd || 0)) + 'deg' }] }]}>▲</Text>
            </View>
            <Text style={st.msg}>{hd == null ? 'حرّك الهاتف قليلاً لمعايرة البوصلة' : 'ضع الهاتف أفقياً وأدِره حتى يشير السهم للأعلى'}</Text>
          </View>
        );
      })()}
      <View style={st.az}>
        <View style={st.tabs}>
          {['أذكار الصباح', 'أذكار المساء'].map((n, i) => (
            <Pressable key={i} style={[st.btn, { flex: 1, alignItems: 'center' }, tab === i && st.tabOn]} onPress={() => { setTab(i); setCnt(AZ.map(a => a[2])); }}>
              <Text style={[st.bt, tab === i && st.gold]}>{n}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={[st.msg, { marginTop: 10, textAlign: 'right' }]}>المس الذكر ليُنقص العدّاد بعد كل مرة.</Text>
        {AZ.map((a, i) => (
          <Pressable key={i} style={[st.zk, cnt[i] === 0 && { opacity: 0.45 }]} onPress={() => setCnt(c => c.map((v, j) => (j === i && v > 0 ? v - 1 : v)))}>
            <Text style={st.zc}>{cnt[i] === 0 ? '✓' : AR(cnt[i]) + '×'}</Text>
            <Text style={st.zt}>{tab === 1 && a[1] ? a[1] : a[0]}</Text>
          </Pressable>
        ))}
      </View>
      <View style={st.btns}>
        <Pressable style={st.btn} onPress={refreshLocation}><Text style={st.bt}>تحديث الموقع</Text></Pressable>
        <Pressable style={st.btn} onPress={cycle}><Text style={st.bt}>{METHODS[method].label}</Text></Pressable>
      </View>
      <Text style={st.msg}>{msg || 'التنبيهات مجدولة تلقائياً وتعمل والتطبيق مغلق.'}</Text>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0e1f2b' },
  wrap: { padding: 20, paddingTop: 70, alignItems: 'center' },
  mute: { color: '#8fa8b3', fontSize: 15 },
  name: { color: '#d9b25f', fontSize: 64, fontWeight: '700', marginTop: 4 },
  count: { color: '#f1ece0', fontSize: 34, marginBottom: 24, fontVariant: ['tabular-nums'] },
  card: { width: '100%', backgroundColor: '#16303f', borderRadius: 16, borderWidth: 1, borderColor: '#27495a' },
  row: { flexDirection: 'row-reverse', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: '#27495a' },
  on: { backgroundColor: 'rgba(217,178,95,0.16)' },
  n: { color: '#f1ece0', fontSize: 20 }, t: { color: '#f1ece0', fontSize: 18 }, gold: { color: '#d9b25f', fontWeight: '700' },
  qb: { width: '100%', alignItems: 'center', marginTop: 18, backgroundColor: '#16303f', borderRadius: 16, borderWidth: 1, borderColor: '#27495a', padding: 16 },
  dial: { width: 170, height: 170, borderRadius: 85, borderWidth: 3, borderColor: '#27495a', alignItems: 'center', justifyContent: 'center', marginVertical: 12 },
  arrow: { color: '#f1ece0', fontSize: 90 },
  az: { width: '100%', marginTop: 18, backgroundColor: '#16303f', borderRadius: 16, borderWidth: 1, borderColor: '#27495a', padding: 16 },
  tabs: { flexDirection: 'row-reverse', gap: 8 },
  tabOn: { borderColor: '#d9b25f' },
  zk: { flexDirection: 'row', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#27495a', alignItems: 'flex-start' },
  zt: { flex: 1, color: '#f1ece0', fontSize: 20, lineHeight: 34, textAlign: 'right' },
  zc: { minWidth: 46, textAlign: 'center', color: '#d9b25f', fontWeight: '600', paddingTop: 6 },
  btns: { flexDirection: 'row-reverse', gap: 10, marginTop: 18 },
  btn: { backgroundColor: '#16303f', borderColor: '#27495a', borderWidth: 1, borderRadius: 10, padding: 12 },
  bt: { color: '#f1ece0' },
  msg: { color: '#8fa8b3', marginTop: 16, textAlign: 'center', fontSize: 13 },
});
