from django.contrib import admin
from .models import ParkingSpot, ParkingRecord, Operador, Veiculo


@admin.register(Operador)
class OperadorAdmin(admin.ModelAdmin):
    list_display = ['user', 'matricula', 'created_at']
    search_fields = ['user__username', 'matricula']


@admin.register(Veiculo)
class VeiculoAdmin(admin.ModelAdmin):
    list_display = ['placa', 'nome_dono', 'matricula', 'created_at']
    search_fields = ['placa', 'nome_dono', 'matricula']


@admin.register(ParkingSpot)
class ParkingSpotAdmin(admin.ModelAdmin):
    list_display = ['number', 'status', 'updated_at']
    list_filter = ['status']
    search_fields = ['number']


@admin.register(ParkingRecord)
class ParkingRecordAdmin(admin.ModelAdmin):
    list_display = ['plate', 'spot', 'operador', 'veiculo', 'entry_time', 'exit_time', 'is_active']
    list_filter = ['is_active']
    search_fields = ['plate']