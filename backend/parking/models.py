from django.db import models
from django.contrib.auth.models import User


class Operador(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='operador')
    matricula = models.CharField(max_length=20, unique=True, verbose_name='Matrícula')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Operador'
        verbose_name_plural = 'Operadores'

    def __str__(self):
        return f'{self.user.get_full_name() or self.user.username} - {self.matricula}'


class Veiculo(models.Model):
    placa = models.CharField(max_length=20, unique=True, verbose_name='Placa')
    nome_dono = models.CharField(max_length=100, verbose_name='Nome do Dono')
    matricula = models.CharField(max_length=20, blank=True, null=True, verbose_name='Matrícula UGB')
    observacoes = models.TextField(blank=True, null=True, verbose_name='Observações')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Veículo'
        verbose_name_plural = 'Veículos'
        ordering = ['placa']

    def __str__(self):
        return f'{self.placa} - {self.nome_dono}'


class ParkingSpot(models.Model):
    STATUS_CHOICES = [
        ('free', 'Livre'),
        ('occupied', 'Ocupado'),
    ]

    number = models.CharField(max_length=10, unique=True, verbose_name='Número')
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='free',
        verbose_name='Status'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Vaga'
        verbose_name_plural = 'Vagas'
        ordering = ['number']

    def __str__(self):
        return f'Vaga {self.number} - {self.get_status_display()}'


class ParkingRecord(models.Model):
    spot = models.ForeignKey(
        ParkingSpot,
        on_delete=models.CASCADE,
        related_name='records',
        verbose_name='Vaga',
        null=True,
        blank=True,
    )
    operador = models.ForeignKey(
        Operador,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='records',
        verbose_name='Operador'
    )
    veiculo = models.ForeignKey(
        Veiculo,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='records',
        verbose_name='Veículo'
    )
    plate = models.CharField(max_length=20, verbose_name='Placa', null=True, blank=True)
    foto = models.TextField(null=True, blank=True, verbose_name='Foto (Base64)')
    entry_time = models.DateTimeField(auto_now_add=True, verbose_name='Entrada')
    exit_time = models.DateTimeField(null=True, blank=True, verbose_name='Saída')
    total_amount = models.DecimalField(
        max_digits=8, decimal_places=2,
        null=True, blank=True, verbose_name='Total (R$)'
    )
    hourly_rate = models.DecimalField(
        max_digits=6, decimal_places=2,
        default=10.00, verbose_name='Tarifa por hora (R$)'
    )
    is_active = models.BooleanField(default=True, verbose_name='Ativo')

    class Meta:
        verbose_name = 'Registro de Estacionamento'
        verbose_name_plural = 'Registros de Estacionamento'
        ordering = ['-entry_time']

    def __str__(self):
        return f'{self.plate or "Sem placa"} - {self.entry_time}'