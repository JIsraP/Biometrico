import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, Alert, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { uploadImage, generateKey } from '../api';

export default function SelfieCapture({ onFaceSuccess, onLivenessSuccess, onGenerateKey }) {
  const [image, setImage] = useState(null);
  const [faceRes, setFaceRes] = useState(null);
  const [livenessRes, setLivenessRes] = useState(null);

  async function takeSelfie() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) { Alert.alert('Permiso requerido', 'Necesitamos acceso a la cámara'); return; }

    const res = await ImagePicker.launchCameraAsync({ quality: 0.7, base64: false });
    if (!res.cancelled) {
      setImage(res.uri);
      const f = await uploadImage('/face-recognition', res.uri);
      setFaceRes(f);
      if (f.detected) {
        onFaceSuccess(f);
      } else {
        Alert.alert('Rostro no detectado', 'Intenta otra vez con buena iluminación');
      }

      const l = await uploadImage('/liveness', res.uri);
      setLivenessRes(l);
      if (l.liveness) onLivenessSuccess(l);
    }
  }

  async function handleGenerateKey() {
    const key = await generateKey('Usuario Demo', 'A101', 30);
    onGenerateKey(key);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>2) Captura selfie y verificación</Text>
      {image && <Image source={{ uri: image }} style={{ width: 200, height: 200, borderRadius: 8 }} />}
      <TouchableOpacity style={styles.button} onPress={takeSelfie}><Text style={styles.btnText}>Tomar selfie</Text></TouchableOpacity>
      {faceRes && <Text style={{marginTop:8}}>Face: {JSON.stringify(faceRes)}</Text>}
      {livenessRes && <Text style={{marginTop:8}}>Liveness: {JSON.stringify(livenessRes)}</Text>}

      <TouchableOpacity style={[styles.button, {backgroundColor:'#34c759'}]} onPress={handleGenerateKey}><Text style={styles.btnText}>Generar llave temporal</Text></TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12 },
  header: { fontWeight: 'bold', marginBottom: 8 },
  button: { backgroundColor: '#0a84ff', padding: 10, borderRadius: 8, marginTop: 8 },
  btnText: { color: 'white', textAlign: 'center' }
});
