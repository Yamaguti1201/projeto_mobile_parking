from django.urls import path
from . import views

urlpatterns = [
    path('spots/', views.ParkingSpotListView.as_view(), name='spots-list'),
    path('spots/<int:pk>/', views.ParkingSpotDetailView.as_view(), name='spot-detail'),
    path('entrada/', views.RegisterEntryView.as_view(), name='register-entry'),
    path('saida/', views.RegisterExitView.as_view(), name='register-exit'),
    path('historico/', views.HistoricoView.as_view(), name='historico'),
    path('dashboard/', views.DashboardView.as_view(), name='dashboard'),
    path('veiculos/', views.VeiculoListCreateView.as_view(), name='veiculos'),
    path('veiculos/<int:pk>/', views.VeiculoDetailView.as_view(), name='veiculo-detail'),
]