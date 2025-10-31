import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, Text, View, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import DocumentCapture from './src/components/DocumentCapture';
import SelfieCapture from './src/components/SelfieCapture';
import Survey from './src/components/Survey';

export default function App() {
  const [step, setStep] = useState(1);
  const [ocrResult, setOcrResult] = useState(null);
  const [faceResult, setFaceResult] = useState(null);
  const [livenessResult, setLivenessResult] = useState(null);
  const [keyResult, setKeyResult] = useState(null);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{paddingBottom: 40}}>
      <Text style={styles.title}>Onboarding Biométrico (Expo)</Text>

      {step === 1 && (
        <DocumentCapture
          onSuccess={(res) => { setOcrResult(res); setStep(2); }}
        />
      )}

      {step === 2 && (
        <SelfieCapture
          onFaceSuccess={(res) => { setFaceResult(res); setStep(3); }}
          onLivenessSuccess={(res) => { setLivenessResult(res); }}
          onGenerateKey={(key) => { setKeyResult(key); setStep(4); }}
        />
      )}

      {step === 3 && (
        <View style={{padding:20}}>
          <Text style={{marginBottom:10}}>Resultado OCR:</Text>
          <Text>{JSON.stringify(ocrResult, null, 2)}</Text>
          <TouchableOpacity style={styles.button} onPress={() => setStep(2)}>
            <Text style={styles.buttonText}>Continuar</Text>
          </TouchableOpacity>
        </View>
      )}

      {step === 4 && (
        <View style={{padding:20}}>
          <Text style={{fontWeight:'bold', marginBottom:12}}>Llave generada:</Text>
          <Text>{keyResult ? JSON.stringify(keyResult, null, 2) : 'N/A'}</Text>
          <Survey onDone={() => { Alert.alert('Gracias', 'Encuesta enviada'); setStep(1); }} />
        </View>
      )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: '#fff' },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  button: { backgroundColor: '#007AFF', padding: 12, borderRadius: 8, marginTop: 12 },
  buttonText: { color: 'white', textAlign: 'center', fontWeight: '600' }
});
