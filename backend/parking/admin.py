from django.contrib import admin
from .models import ParkingSpot, ParkingRecord, Operador


@admin.register(Operador)
class OperadorAdmin(admin.ModelAdmin):
    list_display = ['user', 'matricula', 'created_at']
    search_fields = ['user__username', 'matricula']


@admin.register(ParkingSpot)
class ParkingSpotAdmin(admin.ModelAdmin):
    list_display = ['number', 'status', 'updated_at']
    list_filter = ['status']
    search_fields = ['number']


@admin.register(ParkingRecord)
class ParkingRecordAdmin(admin.ModelAdmin):
    list_display = ['plate', 'spot', 'operador', 'entry_time', 'exit_time', 'total_amount', 'is_active']
    list_filter = ['is_active']
    search_fields = ['plate']