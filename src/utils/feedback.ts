import { Alert, Platform, ToastAndroid } from 'react-native';

export function mostrarToast(mensagem: string): void {
  if (Platform.OS === 'android') {
    ToastAndroid.show(mensagem, ToastAndroid.SHORT);
  } else {
    Alert.alert('Aviso', mensagem);
  }
}

export function mostrarErro(titulo: string, erro: unknown): void {
  const detalhe = erro instanceof Error ? erro.message : 'Ocorreu um erro inesperado.';
  Alert.alert(titulo, detalhe);
}
