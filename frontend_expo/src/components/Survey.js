import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { submitSurvey } from '../api';

export default function Survey({ onDone }) {
  const [rating, setRating] = useState('5');
  const [feedback, setFeedback] = useState('');

  async function send() {
    const r = await submitSurvey('Usuario Demo', parseInt(rating, 10), feedback);
    if (r) {
      Alert.alert('Gracias', 'Encuesta enviada');
      onDone && onDone();
    }
  }

  return (
    <View style={styles.container}>
      <Text style={{fontWeight:'bold'}}>Encuesta post-prueba</Text>
      <Text>Calificación (1-5)</Text>
      <TextInput value={rating} onChangeText={setRating} keyboardType="numeric" style={styles.input} />
      <Text>Comentarios</Text>
      <TextInput value={feedback} onChangeText={setFeedback} multiline style={[styles.input, {height:80}]} />
      <TouchableOpacity style={styles.button} onPress={send}><Text style={{color:'white',textAlign:'center'}}>Enviar encuesta</Text></TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12 },
  input: { borderWidth:1, borderColor:'#ddd', borderRadius:8, padding:8, marginVertical:8 },
  button: { backgroundColor:'#ff6b6b', padding:12, borderRadius:8 }
});
