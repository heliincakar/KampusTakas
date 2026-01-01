import { Redirect } from 'expo-router';

export default function Index() {
  // Uygulama açılınca direkt Giriş ekranına yönlendir
  return <Redirect href="/giris" />;
}