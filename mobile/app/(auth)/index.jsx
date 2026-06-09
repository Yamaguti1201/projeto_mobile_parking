import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import styled from 'styled-components/native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { login } from '../../src/store/auth';
import { theme } from '../../src/theme';

export default function LoginScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await login(data.username.trim(), data.password);
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('Erro', 'Usuário ou senha inválidos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Container>

        <LogoContainer>
          <LogoIcon>
            <Ionicons name="car" size={40} color={theme.colors.primary} />
          </LogoIcon>
          <LogoTitle>ParkSystem UGB</LogoTitle>
          <LogoSubtitle>Gestão Inteligente de Estacionamento</LogoSubtitle>
        </LogoContainer>

        <FormCard>
          <FormTitle>Entrar</FormTitle>

          <InputGroup>
            <Label>Usuário</Label>
            <Controller
              control={control}
              name="username"
              rules={{
                required: 'Usuário é obrigatório',
                minLength: { value: 3, message: 'Mínimo 3 caracteres' },
              }}
              render={({ field: { onChange, value } }) => (
                <InputWrapper error={!!errors.username}>
                  <Ionicons
                    name="person-outline"
                    size={18}
                    color={theme.colors.textSecondary}
                    style={{ marginRight: 8 }}
                  />
                  <StyledInput
                    placeholder="Digite seu usuário"
                    placeholderTextColor={theme.colors.textSecondary}
                    value={value}
                    onChangeText={onChange}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </InputWrapper>
              )}
            />
            {errors.username && (
              <ErrorText>{errors.username.message}</ErrorText>
            )}
          </InputGroup>

          <InputGroup>
            <Label>Senha</Label>
            <Controller
              control={control}
              name="password"
              rules={{
                required: 'Senha é obrigatória',
                minLength: { value: 4, message: 'Mínimo 4 caracteres' },
              }}
              render={({ field: { onChange, value } }) => (
                <InputWrapper error={!!errors.password}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={18}
                    color={theme.colors.textSecondary}
                    style={{ marginRight: 8 }}
                  />
                  <StyledInput
                    placeholder="Digite sua senha"
                    placeholderTextColor={theme.colors.textSecondary}
                    value={value}
                    onChangeText={onChange}
                    secureTextEntry={!showPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color={theme.colors.textSecondary}
                    />
                  </TouchableOpacity>
                </InputWrapper>
              )}
            />
            {errors.password && (
              <ErrorText>{errors.password.message}</ErrorText>
            )}
          </InputGroup>

          <SubmitButton
            onPress={handleSubmit(onSubmit)}
            disabled={loading}
            style={{ opacity: loading ? 0.6 : 1 }}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <SubmitButtonText>Entrar</SubmitButtonText>
            }
          </SubmitButton>

        </FormCard>
      </Container>
    </KeyboardAvoidingView>
  );
}

const Container = styled.View`
  flex: 1;
  justify-content: center;
  padding-horizontal: 24px;
`;

const LogoContainer = styled.View`
  align-items: center;
  margin-bottom: 48px;
`;

const LogoIcon = styled.View`
  width: 80px;
  height: 80px;
  border-radius: 20px;
  background-color: ${theme.colors.surface};
  justify-content: center;
  align-items: center;
  margin-bottom: 16px;
  border-width: 1px;
  border-color: ${theme.colors.border};
`;

const LogoTitle = styled.Text`
  font-size: 28px;
  font-weight: bold;
  color: ${theme.colors.text};
  letter-spacing: 1px;
`;

const LogoSubtitle = styled.Text`
  font-size: 13px;
  color: ${theme.colors.textSecondary};
  margin-top: 4px;
  text-align: center;
`;

const FormCard = styled.View`
  background-color: ${theme.colors.surface};
  border-radius: 16px;
  padding: 24px;
  border-width: 1px;
  border-color: ${theme.colors.border};
`;

const FormTitle = styled.Text`
  font-size: 20px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 24px;
`;

const InputGroup = styled.View`
  margin-bottom: 16px;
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
  border-radius: 10px;
  height: 50px;
  justify-content: center;
  align-items: center;
  margin-top: 8px;
`;

const SubmitButtonText = styled.Text`
  color: #fff;
  font-size: 16px;
  font-weight: bold;
`;