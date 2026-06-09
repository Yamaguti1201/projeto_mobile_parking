from django.utils import timezone
from django.utils.dateparse import parse_datetime
from decimal import Decimal
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import ParkingSpot, ParkingRecord, Operador, Veiculo
from .serializers import (
    ParkingSpotSerializer, ParkingRecordSerializer,
    HistoricoSerializer, VeiculoSerializer
)


class ParkingSpotListView(generics.ListAPIView):
    queryset = ParkingSpot.objects.all()
    serializer_class = ParkingSpotSerializer


class ParkingSpotDetailView(generics.RetrieveAPIView):
    queryset = ParkingSpot.objects.all()
    serializer_class = ParkingSpotSerializer


class VeiculoListCreateView(APIView):
    def get(self, request):
        placa = request.query_params.get('placa')
        if placa:
            try:
                veiculo = Veiculo.objects.get(placa=placa.upper())
                return Response(VeiculoSerializer(veiculo).data)
            except Veiculo.DoesNotExist:
                return Response(
                    {'encontrado': False, 'mensagem': 'Veículo não cadastrado.'},
                    status=status.HTTP_404_NOT_FOUND
                )
        veiculos = Veiculo.objects.all()
        return Response(VeiculoSerializer(veiculos, many=True).data)

    def post(self, request):
        placa = request.data.get('placa')
        if not placa:
            return Response(
                {'error': 'Placa é obrigatória.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if Veiculo.objects.filter(placa=placa.upper()).exists():
            return Response(
                {'error': 'Veículo já cadastrado.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        serializer = VeiculoSerializer(data={
            **request.data,
            'placa': placa.upper()
        })
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class VeiculoDetailView(APIView):
    def get(self, request, pk):
        try:
            veiculo = Veiculo.objects.get(pk=pk)
            return Response(VeiculoSerializer(veiculo).data)
        except Veiculo.DoesNotExist:
            return Response({'error': 'Não encontrado.'}, status=status.HTTP_404_NOT_FOUND)

    def put(self, request, pk):
        try:
            veiculo = Veiculo.objects.get(pk=pk)
        except Veiculo.DoesNotExist:
            return Response({'error': 'Não encontrado.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = VeiculoSerializer(veiculo, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        try:
            veiculo = Veiculo.objects.get(pk=pk)
            veiculo.delete()
            return Response({'mensagem': 'Veículo removido.'}, status=status.HTTP_204_NO_CONTENT)
        except Veiculo.DoesNotExist:
            return Response({'error': 'Não encontrado.'}, status=status.HTTP_404_NOT_FOUND)


class RegisterEntryView(APIView):
    def post(self, request):
        foto = request.data.get('foto')
        entrada = request.data.get('entrada')
        plate = request.data.get('placa')
        spot_number = request.data.get('vaga')

        if not foto:
            return Response(
                {'error': 'Foto é obrigatória.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        operador = None
        try:
            operador = Operador.objects.get(user=request.user)
        except Operador.DoesNotExist:
            pass

        veiculo = None
        if plate:
            try:
                veiculo = Veiculo.objects.get(placa=plate.upper())
            except Veiculo.DoesNotExist:
                pass

        spot = None
        if spot_number:
            try:
                spot = ParkingSpot.objects.get(number=spot_number)
                if spot.status == 'occupied':
                    return Response(
                        {'error': 'Vaga já está ocupada.'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                spot.status = 'occupied'
                spot.save()
            except ParkingSpot.DoesNotExist:
                pass

        entry_time = timezone.now()
        if entrada:
            parsed = parse_datetime(entrada)
            if parsed:
                entry_time = parsed

        record = ParkingRecord.objects.create(
            plate=plate.upper() if plate else None,
            foto=foto,
            entry_time=entry_time,
            operador=operador,
            veiculo=veiculo,
            spot=spot,
        )

        return Response(
            ParkingRecordSerializer(record).data,
            status=status.HTTP_201_CREATED
        )


class RegisterExitView(APIView):
    def post(self, request):
        plate = request.data.get('placa')
        saida = request.data.get('saida')

        if not plate:
            return Response(
                {'error': 'Placa é obrigatória.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            record = ParkingRecord.objects.filter(
                plate=plate.upper(),
                is_active=True,
                exit_time__isnull=True
            ).latest('entry_time')
        except ParkingRecord.DoesNotExist:
            return Response(
                {'error': 'Nenhum registro ativo encontrado para esta placa.'},
                status=status.HTTP_404_NOT_FOUND
            )

        exit_time = timezone.now()
        if saida:
            parsed = parse_datetime(saida)
            if parsed:
                exit_time = parsed

        record.exit_time = exit_time
        duration = record.exit_time - record.entry_time
        hours = Decimal(str(duration.total_seconds() / 3600))
        record.total_amount = (hours * record.hourly_rate).quantize(Decimal('0.01'))
        record.is_active = False
        record.save()

        if record.spot:
            record.spot.status = 'free'
            record.spot.save()

        return Response(ParkingRecordSerializer(record).data)


class HistoricoView(APIView):
    def get(self, request):
        queryset = ParkingRecord.objects.all()
        plate = request.query_params.get('placa')
        entry_date = request.query_params.get('entrada')
        exit_date = request.query_params.get('saida')

        if plate:
            queryset = queryset.filter(plate__icontains=plate)
        if entry_date:
            queryset = queryset.filter(entry_time__date=entry_date)
        if exit_date:
            queryset = queryset.filter(exit_time__date=exit_date)

        return Response(HistoricoSerializer(queryset, many=True).data)


class DashboardView(APIView):
    def get(self, request):
        total_spots = ParkingSpot.objects.count()
        free_spots = ParkingSpot.objects.filter(status='free').count()
        occupied_spots = ParkingSpot.objects.filter(status='occupied').count()
        active_records = ParkingRecord.objects.filter(is_active=True).count()
        today = timezone.now().date()
        today_records = ParkingRecord.objects.filter(entry_time__date=today)
        today_revenue = sum(
            r.total_amount for r in today_records if r.total_amount is not None
        )
        last_records = ParkingRecord.objects.order_by('-entry_time')[:5]

        return Response({
            'total_spots': total_spots,
            'free_spots': free_spots,
            'occupied_spots': occupied_spots,
            'active_records': active_records,
            'today_records': today_records.count(),
            'today_revenue': float(today_revenue),
            'last_records': ParkingRecordSerializer(last_records, many=True).data,
        })