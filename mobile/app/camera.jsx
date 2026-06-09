import { useState, useRef, useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import api from '../src/services/api';
import { theme } from '../src/theme';

const PLATE_RECOGNIZER_TOKEN = 'c40cffa5cc19a093a4917991319f777425049637';

export default function CameraScreen() {
  const { mode } = useLocalSearchParams();
  const [permission, requestPermission] = useCameraPermissions();
  const [processing, setProcessing] = useState(false);
  const [step, setStep] = useState('camera');
  const [plateDetected, setPlateDetected] = useState('');
  const [photoUri, setPhotoUri] = useState(null);
  const [veiculoInfo, setVeiculoInfo] = useState(null);
  const [verificando, setVerificando] = useState(false);
  const [vagas, setVagas] = useState([]);
  const [vagaSelecionada, setVagaSelecionada] = useState(null);
  const cameraRef = useRef(null);

  useEffect(() => {
    if (permission && !permission.granted) {
      requestPermission();
    }
  }, [permission]);

  const recognizePlate = async (uri) => {
    const formData = new FormData();
    formData.append('upload', { uri, type: 'image/jpeg', name: 'plate.jpg' });
    formData.append('regions', 'br');

    const response = await fetch('https://api.platerecognizer.com/v1/plate-reader/', {
      method: 'POST',
      headers: { Authorization: `Token ${PLATE_RECOGNIZER_TOKEN}` },
      body: formData,
    });

    const data = await response.json();
    if (data.results && data.results.length > 0) {
      return data.results[0].plate.toUpperCase();
    }
    return '';
  };

  const verificarPlaca = async (plate) => {
    if (!plate) return null;
    try {
      const res = await api.get(`/veiculos/?placa=${plate}`);
      return res.data;
    } catch {
      return null;
    }
  };

  const carregarVagas = async () => {
    try {
      const res = await api.get('/spots/');
      const livres = res.data.filter(v => v.status === 'free');
      setVagas(livres);
    } catch {
      setVagas([]);
    }
  };

  const processarFoto = async (uri) => {
    setPhotoUri(uri);
    setStep('processing');
    setProcessing(true);
    try {
      const plate = await recognizePlate(uri);
      setPlateDetected(plate);

      if (plate) {
        setVerificando(true);
        const veiculo = await verificarPlaca(plate);
        setVeiculoInfo(veiculo);
        setVerificando(false);
      }

      setStep('confirm');
      carregarVagas();
    } catch (error) {
      Alert.alert('Erro', 'Falha ao processar a foto.');
      setStep('camera');
    } finally {
      setProcessing(false);
    }
  };

  const handleCapture = async () => {
    if (!cameraRef.current || processing) return;
    const photo = await cameraRef.current.takePictureAsync({ quality: 0.7, base64: true });
    await processarFoto(photo.uri);
  };

  const handlePickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });
    if (!result.canceled) {
      await processarFoto(result.assets[0].uri);
    }
  };

  const handleConfirmEntrada = async () => {
    setProcessing(true);
    try {
      const now = new Date().toISOString();
      await api.post('/entrada/', {
        foto: photoUri,
        placa: plateDetected || null,
        entrada: now,
        vaga: vagaSelecionada || null,
      });
      Alert.alert(
        'Sucesso! ✅',
        `Entrada registrada!\nPlaca: ${plateDetected || 'Não identificada'}${vagaSelecionada ? `\nVaga: ${vagaSelecionada}` : ''}`,
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível registrar a entrada.');
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirmSaida = async () => {
    if (!plateDetected) {
      Alert.alert('Atenção', 'Placa não identificada. Não é possível registrar saída sem placa.');
      return;
    }
    setProcessing(true);
    try {
      const now = new Date().toISOString();
      await api.post('/saida/', { placa: plateDetected, saida: now });
      Alert.alert(
        'Sucesso! ✅',
        `Saída registrada!\nPlaca: ${plateDetected}`,
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      const msg = error.response?.data?.error || 'Não foi possível registrar a saída.';
      Alert.alert('Erro', msg);
    } finally {
      setProcessing(false);
    }
  };

  const handleNegarEntrada = () => {
    Alert.alert(
      'Entrada Negada',
      `A entrada do veículo ${plateDetected} foi negada.`,
      [{ text: 'OK', onPress: () => router.back() }]
    );
  };

  const handleCadastrarVeiculo = () => {
    router.push({
      pathname: '/veiculo-cadastro',
      params: { placa: plateDetected, foto: photoUri, mode },
    });
  };

  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.primary} size="large" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.permText}>Permissão de câmera necessária</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Permitir</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (step === 'processing') {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.primary} size="large" />
        <Text style={styles.processingText}>
          {verificando ? 'Verificando placa...' : 'Analisando imagem...'}
        </Text>
      </View>
    );
  }

  if (step === 'confirm') {
    const ehNovaPlaca = plateDetected && !veiculoInfo;

    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: theme.colors.background }}
        contentContainerStyle={{ padding: 20 }}
      >
        <View style={styles.confirmHeader}>
          <TouchableOpacity onPress={() => setStep('camera')} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.confirmTitle}>
            {mode === 'entrada' ? 'Confirmar Entrada' : 'Confirmar Saída'}
          </Text>
        </View>

        <View style={styles.plateCard}>
          <Text style={styles.plateLabel}>Placa Identificada</Text>
          <Text style={styles.plateValue}>{plateDetected || 'Não identificada'}</Text>

          {veiculoInfo && veiculoInfo.nome_dono && (
            <View style={styles.veiculoInfoBox}>
              <Ionicons name="checkmark-circle" size={18} color={theme.colors.primary} />
              <Text style={styles.veiculoNome}>{veiculoInfo.nome_dono}</Text>
              {veiculoInfo.matricula && (
                <Text style={styles.veiculoMatricula}>Matrícula: {veiculoInfo.matricula}</Text>
              )}
            </View>
          )}

          {ehNovaPlaca && mode === 'entrada' && (
            <View style={styles.novaPlacaBox}>
              <Ionicons name="warning-outline" size={18} color={theme.colors.warning} />
              <Text style={styles.novaPlacaText}>Placa não cadastrada</Text>
            </View>
          )}

          {!plateDetected && (
            <Text style={styles.plateWarning}>
              Placa não identificada.{mode === 'entrada' ? ' A entrada será registrada sem placa.' : ''}
            </Text>
          )}
        </View>

        <View style={styles.modeCard}>
          <Ionicons
            name={mode === 'entrada' ? 'enter-outline' : 'exit-outline'}
            size={28}
            color={mode === 'entrada' ? theme.colors.primary : theme.colors.error}
          />
          <Text style={styles.modeText}>
            {mode === 'entrada' ? 'Registrar Entrada' : 'Registrar Saída'}
          </Text>
          <Text style={styles.modeTime}>{new Date().toLocaleString('pt-BR')}</Text>
        </View>

        {mode === 'entrada' && (
          <View style={styles.vagaContainer}>
            <Text style={styles.vagaLabel}>Selecionar Vaga (opcional)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity
                  style={[styles.vagaBtn, !vagaSelecionada && styles.vagaBtnSelected]}
                  onPress={() => setVagaSelecionada(null)}
                >
                  <Text style={[styles.vagaBtnText, !vagaSelecionada && styles.vagaBtnTextSelected]}>
                    Nenhuma
                  </Text>
                </TouchableOpacity>
                {vagas.map(v => (
                  <TouchableOpacity
                    key={v.id}
                    style={[styles.vagaBtn, vagaSelecionada === v.number && styles.vagaBtnSelected]}
                    onPress={() => setVagaSelecionada(v.number)}
                  >
                    <Text style={[styles.vagaBtnText, vagaSelecionada === v.number && styles.vagaBtnTextSelected]}>
                      {v.number}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {mode === 'entrada' && ehNovaPlaca ? (
          <View style={styles.novaPlacaActions}>
            <Text style={styles.novaPlacaQuestion}>O que deseja fazer?</Text>
            <TouchableOpacity style={styles.cadastrarBtn} onPress={handleCadastrarVeiculo}>
              <Ionicons name="person-add-outline" size={20} color="#fff" />
              <Text style={styles.cadastrarBtnText}>Cadastrar e Registrar Entrada</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.entrarSemCadastroBtn} onPress={handleConfirmEntrada}>
              <Ionicons name="enter-outline" size={20} color={theme.colors.primary} />
              <Text style={styles.entrarSemCadastroText}>Entrar sem cadastrar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.negarBtn} onPress={handleNegarEntrada}>
              <Ionicons name="close-circle-outline" size={20} color={theme.colors.error} />
              <Text style={styles.negarBtnText}>Negar Entrada</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.confirmActions}>
            <TouchableOpacity style={styles.retakeBtn} onPress={() => setStep('camera')}>
              <Ionicons name="camera-outline" size={20} color={theme.colors.text} />
              <Text style={styles.retakeBtnText}>Refazer</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.confirmBtn, mode === 'saida' && styles.confirmBtnExit, processing && styles.confirmBtnDisabled]}
              onPress={mode === 'entrada' ? handleConfirmEntrada : handleConfirmSaida}
              disabled={processing}
            >
              {processing
                ? <ActivityIndicator color="#fff" />
                : <>
                    <Ionicons name="checkmark-outline" size={20} color="#fff" />
                    <Text style={styles.confirmBtnText}>Confirmar</Text>
                  </>
              }
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} ref={cameraRef} facing="back">
        <View style={styles.overlay}>
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
              <Ionicons name="close" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.modeLabel}>
              {mode === 'entrada' ? '📥 Registrar Entrada' : '📤 Registrar Saída'}
            </Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.frameContainer}>
            <View style={styles.frame}>
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />
            </View>
            <Text style={styles.frameHint}>Aponte para a placa do veículo</Text>
          </View>

          <View style={styles.bottomBar}>
            <TouchableOpacity style={styles.galleryBtn} onPress={handlePickFromGallery}>
              <Ionicons name="images-outline" size={26} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.captureBtn, processing && styles.captureBtnDisabled]}
              onPress={handleCapture}
              disabled={processing}
            >
              {processing
                ? <ActivityIndicator color="#fff" size="small" />
                : <View style={styles.captureBtnInner} />
              }
            </TouchableOpacity>
            <View style={{ width: 50 }} />
          </View>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  overlay: { flex: 1, justifyContent: 'space-between' },
  center: { flex: 1, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 50, paddingHorizontal: 20, backgroundColor: 'rgba(0,0,0,0.4)' },
  closeBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  modeLabel: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  frameContainer: { alignItems: 'center', justifyContent: 'center' },
  frame: { width: 300, height: 100, position: 'relative' },
  corner: { position: 'absolute', width: 24, height: 24, borderColor: theme.colors.primary },
  cornerTL: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3 },
  cornerTR: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3 },
  frameHint: { color: '#fff', fontSize: 13, marginTop: 12, opacity: 0.8 },
  bottomBar: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingBottom: 40, paddingHorizontal: 20, backgroundColor: 'rgba(0,0,0,0.4)' },
  galleryBtn: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  captureBtn: { width: 72, height: 72, borderRadius: 36, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', borderWidth: 4, borderColor: '#fff' },
  captureBtnDisabled: { opacity: 0.6 },
  captureBtnInner: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#fff' },
  processingText: { color: theme.colors.text, fontSize: 16, marginTop: 16 },
  permText: { color: theme.colors.text, fontSize: 16, marginBottom: 16 },
  permBtn: { backgroundColor: theme.colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10 },
  permBtnText: { color: '#fff', fontWeight: 'bold' },
  confirmHeader: { flexDirection: 'row', alignItems: 'center', marginTop: 40, marginBottom: 20 },
  backBtn: { marginRight: 12 },
  confirmTitle: { fontSize: 20, fontWeight: 'bold', color: theme.colors.text },
  plateCard: { backgroundColor: theme.colors.surface, borderRadius: 16, padding: 20, alignItems: 'center', marginBottom: 12, borderWidth: 1, borderColor: theme.colors.border },
  plateLabel: { fontSize: 13, color: theme.colors.textSecondary, marginBottom: 6 },
  plateValue: { fontSize: 34, fontWeight: 'bold', color: theme.colors.text, letterSpacing: 4 },
  veiculoInfoBox: { alignItems: 'center', marginTop: 12, padding: 10, backgroundColor: 'rgba(0,102,204,0.1)', borderRadius: 10, width: '100%' },
  veiculoNome: { fontSize: 15, fontWeight: 'bold', color: theme.colors.text, marginTop: 4 },
  veiculoMatricula: { fontSize: 13, color: theme.colors.textSecondary, marginTop: 2 },
  novaPlacaBox: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, padding: 8, backgroundColor: 'rgba(255,184,48,0.1)', borderRadius: 8 },
  novaPlacaText: { fontSize: 13, color: theme.colors.warning, fontWeight: 'bold' },
  plateWarning: { fontSize: 12, color: theme.colors.warning, textAlign: 'center', marginTop: 8 },
  modeCard: { backgroundColor: theme.colors.surface, borderRadius: 16, padding: 16, alignItems: 'center', marginBottom: 12, borderWidth: 1, borderColor: theme.colors.border },
  modeText: { fontSize: 15, fontWeight: 'bold', color: theme.colors.text, marginTop: 6 },
  modeTime: { fontSize: 13, color: theme.colors.textSecondary, marginTop: 2 },
  vagaContainer: { marginBottom: 14 },
  vagaLabel: { fontSize: 13, color: theme.colors.textSecondary },
  vagaBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface },
  vagaBtnSelected: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  vagaBtnText: { fontSize: 13, color: theme.colors.textSecondary, fontWeight: 'bold' },
  vagaBtnTextSelected: { color: '#fff' },
  novaPlacaActions: { gap: 10 },
  novaPlacaQuestion: { fontSize: 14, color: theme.colors.textSecondary, textAlign: 'center', marginBottom: 4 },
  cadastrarBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.primary, borderRadius: 12, height: 52, gap: 8 },
  cadastrarBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  entrarSemCadastroBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.surface, borderRadius: 12, height: 48, gap: 8, borderWidth: 1, borderColor: theme.colors.primary },
  entrarSemCadastroText: { color: theme.colors.primary, fontWeight: 'bold', fontSize: 14 },
  negarBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,77,77,0.1)', borderRadius: 12, height: 48, gap: 8, borderWidth: 1, borderColor: theme.colors.error },
  negarBtnText: { color: theme.colors.error, fontWeight: 'bold', fontSize: 14 },
  confirmActions: { flexDirection: 'row', gap: 12 },
  retakeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.surface, borderRadius: 12, height: 52, gap: 8, borderWidth: 1, borderColor: theme.colors.border },
  retakeBtnText: { color: theme.colors.text, fontWeight: 'bold', fontSize: 15 },
  confirmBtn: { flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.primary, borderRadius: 12, height: 52, gap: 8 },
  confirmBtnExit: { backgroundColor: theme.colors.error },
  confirmBtnDisabled: { opacity: 0.6 },
  confirmBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});