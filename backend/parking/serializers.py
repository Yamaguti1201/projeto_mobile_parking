from rest_framework import serializers
from .models import ParkingSpot, ParkingRecord, Operador, Veiculo


class OperadorSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    full_name = serializers.CharField(source='user.get_full_name', read_only=True)

    class Meta:
        model = Operador
        fields = ['id', 'username', 'full_name', 'matricula']


class VeiculoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Veiculo
        fields = ['id', 'placa', 'nome_dono', 'matricula', 'observacoes', 'created_at']


class ParkingSpotSerializer(serializers.ModelSerializer):
    class Meta:
        model = ParkingSpot
        fields = '__all__'


class ParkingRecordSerializer(serializers.ModelSerializer):
    spot_number = serializers.CharField(source='spot.number', read_only=True)
    operador_nome = serializers.SerializerMethodField()
    veiculo_info = VeiculoSerializer(source='veiculo', read_only=True)

    class Meta:
        model = ParkingRecord
        fields = [
            'id', 'spot', 'spot_number', 'plate', 'foto',
            'entry_time', 'exit_time', 'total_amount',
            'hourly_rate', 'is_active', 'operador', 'operador_nome',
            'veiculo', 'veiculo_info'
        ]

    def get_operador_nome(self, obj):
        if obj.operador:
            return obj.operador.user.get_full_name() or obj.operador.user.username
        return None


class HistoricoSerializer(serializers.ModelSerializer):
    colaborador = serializers.SerializerMethodField()
    permanencia = serializers.SerializerMethodField()
    veiculo_info = VeiculoSerializer(source='veiculo', read_only=True)

    class Meta:
        model = ParkingRecord
        fields = [
            'id', 'plate', 'foto',
            'entry_time', 'exit_time',
            'permanencia', 'total_amount',
            'is_active', 'colaborador', 'veiculo_info'
        ]

    def get_colaborador(self, obj):
        if obj.operador:
            return obj.operador.user.get_full_name() or obj.operador.user.username
        return None

    def get_permanencia(self, obj):
        if obj.entry_time and obj.exit_time:
            delta = obj.exit_time - obj.entry_time
            total = int(delta.total_seconds())
            horas = total // 3600
            minutos = (total % 3600) // 60
            return f'{horas}h {minutos}min'
        return None