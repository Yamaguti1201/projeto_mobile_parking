import { useState } from 'react';
import {
  ScrollView,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { router, useLocalSearchParams } from 'expo-router';
import styled from 'styled-components/native';
import { Ionicons } from '@expo/vector-icons';
import api from '../src/services/api';
import { theme } from '../src/theme';

export default function VeiculoCadastroScreen() {
  const { placa, foto, mode } = useLocalSearchParams();
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      placa: placa || '',
      nome_dono: '',
      matricula: '',
      observacoes: '',
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await api.post('/veiculos/', {
        placa: data.placa.toUpperCase(),
        nome_dono: data.nome_dono,
        matricula: data.matricula || null,
        observacoes: data.observacoes || null,
      });

      if (mode === 'entrada') {
        const now = new Date().toISOString();
        await api.post('/entrada/', {
          foto: foto || null,
          placa: data.placa.toUpperCase(),
          entrada: now,
        });
        Alert.alert(
          'Sucesso! ✅',
          `Veículo cadastrado e entrada registrada!\nPlaca: ${data.placa.toUpperCase()}`,
          [{ text: 'OK', onPress: () => router.replace('/(tabs)') }]
        );
      } else {
        Alert.alert(
          'Cadastrado! ✅',
          `Veículo ${data.placa.toUpperCase()} cadastrado com sucesso!`,
          [{ text: 'OK', onPress: () => router.back() }]
        );
      }
    } catch (error) {
      const msg = error.response?.data?.error || 'Erro ao cadastrar veículo.';
      Alert.alert('Erro', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={{ padding: 20 }}
      keyboardShouldPersistTaps="handled"
    >
      <Header>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <HeaderTitle>Cadastrar Veículo</HeaderTitle>
        <View style={{ width: 24 }} />
      </Header>

      <PlacaDestaque>
        <Ionicons name="car" size={32} color={theme.colors.primary} />
        <PlacaTexto>{placa || 'Nova Placa'}</PlacaTexto>
        <PlacaLabel>Novo veículo detectado</PlacaLabel>
      </PlacaDestaque>

      <FormCard>
        <FormTitle>Dados do Veículo</FormTitle>

        <InputGroup>
          <Label>Placa *</Label>
          <Controller
            control={control}
            name="placa"
            rules={{ required: 'Placa é obrigatória' }}
            render={({ field: { onChange, value } }) => (
              <InputWrapper error={!!errors.placa}>
                <Ionicons name="card-outline" size={18} color={theme.colors.textSecondary} style={{ marginRight: 8 }} />
                <StyledInput
                  placeholder="Ex: ABC1234"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={value}
                  onChangeText={(v) => onChange(v.toUpperCase())}
                  autoCapitalize="characters"
                />
              </InputWrapper>
            )}
          />
          {errors.placa && <ErrorText>{errors.placa.message}</ErrorText>}
        </InputGroup>

        <InputGroup>
          <Label>Nome do Dono *</Label>
          <Controller
            control={control}
            name="nome_dono"
            rules={{ required: 'Nome é obrigatório', minLength: { value: 3, message: 'Mínimo 3 caracteres' } }}
            render={({ field: { onChange, value } }) => (
              <InputWrapper error={!!errors.nome_dono}>
                <Ionicons name="person-outline" size={18} color={theme.colors.textSecondary} style={{ marginRight: 8 }} />
                <StyledInput
                  placeholder="Ex: João da Silva"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={value}
                  onChangeText={onChange}
                />
              </InputWrapper>
            )}
          />
          {errors.nome_dono && <ErrorText>{errors.nome_dono.message}</ErrorText>}
        </InputGroup>

        <InputGroup>
          <Label>Matrícula UGB</Label>
          <Controller
            control={control}
            name="matricula"
            render={({ field: { onChange, value } }) => (
              <InputWrapper>
                <Ionicons name="id-card-outline" size={18} color={theme.colors.textSecondary} style={{ marginRight: 8 }} />
                <StyledInput
                  placeholder="Ex: 12341 (opcional)"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={value}
                  onChangeText={onChange}
                  keyboardType="default"
                />
              </InputWrapper>
            )}
          />
        </InputGroup>

        <InputGroup>
          <Label>Observações</Label>
          <Controller
            control={control}
            name="observacoes"
            render={({ field: { onChange, value } }) => (
              <InputWrapper style={{ height: 80, alignItems: 'flex-start', paddingTop: 10 }}>
                <StyledInput
                  placeholder="Ex: Carro preto, professor de TI... (opcional)"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={value}
                  onChangeText={onChange}
                  multiline
                  numberOfLines={3}
                  style={{ flex: 1, textAlignVertical: 'top' }}
                />
              </InputWrapper>
            )}
          />
        </InputGroup>

        <SubmitButton onPress={handleSubmit(onSubmit)} disabled={loading}>
          {loading
            ? <ActivityIndicator color="#fff" />
            : <>
                <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                <SubmitButtonText>
                  {mode === 'entrada' ? 'Cadastrar e Registrar Entrada' : 'Cadastrar Veículo'}
                </SubmitButtonText>
              </>
          }
        </SubmitButton>
      </FormCard>
    </ScrollView>
  );
}

import { View } from 'react-native';

const Header = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-top: 30px;
  margin-bottom: 24px;
`;

const HeaderTitle = styled.Text`
  font-size: 18px;
  font-weight: bold;
  color: ${theme.colors.text};
`;

const PlacaDestaque = styled.View`
  background-color: ${theme.colors.surface};
  border-radius: 16px;
  padding: 24px;
  align-items: center;
  margin-bottom: 20px;
  border-width: 1px;
  border-color: ${theme.colors.border};
`;

const PlacaTexto = styled.Text`
  font-size: 32px;
  font-weight: bold;
  color: ${theme.colors.text};
  letter-spacing: 4px;
  margin-top: 10px;
`;

const PlacaLabel = styled.Text`
  font-size: 13px;
  color: ${theme.colors.warning};
  margin-top: 6px;
`;

const FormCard = styled.View`
  background-color: ${theme.colors.surface};
  border-radius: 16px;
  padding: 20px;
  border-width: 1px;
  border-color: ${theme.colors.border};
`;

const FormTitle = styled.Text`
  font-size: 16px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 16px;
`;

const InputGroup = styled.View`
  margin-bottom: 14px;
`;

const Label = styled.Text`
  font-size: 13px;
  color: ${theme.colors.textSecondary};
  margin-bottom: 6px;
`;

const InputWrapper = styled.View`
  flex-direction: row;
  align-items: center;
  background-color: ${theme.colors.surfaceLight};
  border-radius: 10px;
  border-width: 1px;
  border-color: ${({ error }) => error ? theme.colors.error : theme.colors.border};
  padding-horizontal: 12px;
  height: 48px;
`;

const StyledInput = styled.TextInput`
  flex: 1;
  color: ${theme.colors.text};
  font-size: 15px;
`;

const ErrorText = styled.Text`
  font-size: 12px;
  color: ${theme.colors.error};
  margin-top: 4px;
  margin-left: 4px;
`;

const SubmitButton = styled.TouchableOpacity`
  background-color: ${theme.colors.primary};
  border-radius: 12px;
  height: 52px;
  justify-content: center;
  align-items: center;
  flex-direction: row;
  gap: 8px;
  margin-top: 8px;
  opacity: ${({ disabled }) => disabled ? 0.6 : 1};
`;

const SubmitButtonText = styled.Text`
  color: #fff;
  font-size: 15px;
  font-weight: bold;
`;