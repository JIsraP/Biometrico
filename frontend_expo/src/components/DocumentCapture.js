import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { uploadImage } from '../api';

export default function DocumentCapture({ onSuccess }) {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);

  async function pickImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) { Alert.alert('Permiso requerido', 'Necesitamos acceso a la galería'); return; }

    const res = await ImagePicker.launchImageLibraryAsync({ quality: 0.7, base64: false });
    if (!res.cancelled) {
      setImage(res.uri);
      const r = await uploadImage('/ocr', res.uri);
      setResult(r);
      if (r.is_valid) {
        onSuccess(r);
      } else {
        Alert.alert('OCR inválido', 'No se detectaron campos necesarios. Reintenta');
      }
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>1) Captura del documento</Text>
      {image && <Image source={{ uri: image }} style={{ width: 240, height: 160, marginBottom: 8 }} />}
      <TouchableOpacity style={styles.button} onPress={pickImage}><Text style={styles.btnText}>Seleccionar foto del documento</Text></TouchableOpacity>
      {result && <Text style={{marginTop:8}}>OCR: {JSON.stringify(result, null, 2)}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12 },
  header: { fontWeight: 'bold', marginBottom: 8 },
  button: { backgroundColor: '#0a84ff', padding: 10, borderRadius: 8 },
  btnText: { color: 'white', textAlign: 'center' }
});
