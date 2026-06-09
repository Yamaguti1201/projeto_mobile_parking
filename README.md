# ParkSystem UGB
### Sistema Inteligente de Gestão de Estacionamento com Visão Computacional

---

## 📋 Sobre o Projeto

O **ParkSystem UGB** é um aplicativo mobile desenvolvido em React Native que controla a entrada e saída de veículos em um estacionamento utilizando **Visão Computacional (OCR)** para leitura automática de placas via câmera do celular.

---

## Stack Tecnológica

### Mobile
- React Native + Expo SDK 54
- Expo Router (navegação)
- Axios (requisições HTTP)
- AsyncStorage (sessão/token)
- React Hook Form (formulários)
- Expo Camera (câmera)
- Styled Components (estilização)
- Ionicons (ícones)

### Backend
- Python 3.10+
- Django 6.x + Django Rest Framework
- JWT Authentication (SimpleJWT)
- SQLite
- Swagger (drf-yasg)

### OCR
- Plate Recognizer API

---

## Estrutura do Projeto

```
parking-system/
├── backend/
│   ├── core/
│   │   ├── settings.py
│   │   └── urls.py
│   ├── parking/
│   │   ├── models.py
│   │   ├── views.py
│   │   ├── serializers.py
│   │   ├── urls.py
│   │   └── admin.py
│   ├── manage.py
│   └── requirements.txt
└── mobile/
    ├── app/
    │   ├── (auth)/
    │   │   └── index.jsx        # Tela de Login
    │   ├── (tabs)/
    │   │   ├── _layout.jsx      # Layout das abas
    │   │   ├── index.jsx        # Dashboard
    │   │   ├── records.jsx      # Histórico
    │   │   └── spots.jsx        # Vagas
    │   ├── camera.jsx           # Câmera + OCR
    │   └── _layout.jsx          # Layout raiz
    ├── src/
    │   ├── components/
    │   │   ├── RecordCard.jsx
    │   │   └── StatusBadge.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── store/
    │   │   └── auth.js
    │   └── theme/
    │       └── index.js
    └── package.json
```

---

## Como Executar

### Pré-requisitos
- Python 3.10+
- Node.js 18+
- Expo Go instalado no celular (SDK 54)

---

### 1. Backend

```bash
# Navegue até a pasta do backend
cd parking-system/backend

# Crie e ative o ambiente virtual
python -m venv venv --without-pip
source venv/Scripts/activate   # Windows Git Bash
# ou
source venv/bin/activate       # Linux/Mac

# Instale o pip e as dependências
curl https://bootstrap.pypa.io/get-pip.py -o get-pip.py
python get-pip.py
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers pillow drf-yasg

# Rode as migrações
python manage.py makemigrations
python manage.py migrate

# Crie o superusuário
python manage.py createsuperuser

# Crie as vagas iniciais
python manage.py shell
```

```python
from parking.models import ParkingSpot
for i in range(1, 21):
    ParkingSpot.objects.get_or_create(number=str(i).zfill(2))
exit()
```

```bash
# Crie o operador para o admin
python manage.py shell
```

```python
from django.contrib.auth.models import User
from parking.models import Operador
user = User.objects.get(username='admin')
Operador.objects.create(user=user, matricula='001')
exit()
```

```bash
# Inicie o servidor
python manage.py runserver 0.0.0.0:8000 
```
<!-- lembre de trocar o ip em \mobile\src\services\api.js-->
---

### 2. Mobile

```bash
# Navegue até a pasta mobile
cd parking-system/mobile

# Instale as dependências
npm install --legacy-peer-deps

# Configure o IP da API
# Edite src/services/api.js e altere:
# const API_URL = 'http://SEU_IP_LOCAL:8000/api';

# Inicie o app
npx expo start
```

Escaneie o QR Code com o **Expo Go** no celular.

> Para descobrir seu IP local no Windows: `ipconfig` → IPv4 da rede Wi-Fi

---

## Endpoints da API

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/token/` | Login (retorna JWT) |
| POST | `/api/entrada/` | Registrar entrada de veículo |
| POST | `/api/saida/` | Registrar saída de veículo |
| GET | `/api/historico/` | Histórico de registros |
| GET | `/api/dashboard/` | Dados do dashboard |
| GET | `/api/spots/` | Lista de vagas |

### Exemplos

**POST /api/token/**
```json
{
  "username": "admin",
  "password": "sua_senha"
}
```

**POST /api/entrada/**
```json
{
  "foto": "base64_ou_uri",
  "placa": "ABC1234",
  "entrada": "2026-06-09T10:00:00"
}
```

**POST /api/saida/**
```json
{
  "placa": "ABC1234",
  "saida": "2026-06-09T12:00:00"
}
```

**GET /api/historico/**
```json
[{
  "id": 1,
  "plate": "ABC1234",
  "entry_time": "2026-06-09T10:00:00",
  "exit_time": "2026-06-09T12:00:00",
  "permanencia": "2h 0min",
  "colaborador": "Admin"
}]
```

> Filtros disponíveis: `?entrada=2026-06-09` e `?saida=2026-06-09`

---

## 📖 Documentação da API

Acesse o Swagger em: `http://localhost:8000/swagger/`

---

## Funcionalidades

- [x] Autenticação com JWT
- [x] Logout
- [x] Dashboard com vagas livres/ocupadas e últimos registros
- [x] Câmera para fotografar placa
- [x] OCR automático via Plate Recognizer API
- [x] Registro de entrada (com ou sem placa identificada)
- [x] Registro de saída por placa
- [x] Cálculo de permanência
- [x] Histórico completo com detalhes
- [x] Mapa visual de vagas
- [x] Colaborador UGB vinculado ao registro
- [x] Documentação Swagger

---

## Autores

Desenvolvido para a disciplina de **Desenvolvimento Mobile — UGB** Joao Pedro Yamaguti da Silva
