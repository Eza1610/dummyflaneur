from django.contrib.auth.models import User
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status, viewsets, permissions
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from .models import Trip
from .serializers import TripSerializer

# ================ AUTH VIEWS ================
@api_view(['POST'])
def signup(request):
    email = request.data.get('email')
    password = request.data.get('password')

    if not email or not password:
        return Response({'error': 'Missing fields'}, status=400)

    if User.objects.filter(username=email).exists():
        return Response({'error': 'User already exists'}, status=400)

    user = User.objects.create_user(
        username=email,
        email=email,
        password=password
    )

    return Response({'message': 'User created'}, status=201)


@api_view(['POST'])
def login(request):
    email = request.data.get('email')
    password = request.data.get('password')

    user = authenticate(username=email, password=password)

    if not user:
        return Response({'error': 'Invalid credentials'}, status=401)

    refresh = RefreshToken.for_user(user)

    return Response({
        'access': str(refresh.access_token),
        'refresh': str(refresh),
    })


# ================ TRIP VIEWS ================
class TripViewSet(viewsets.ModelViewSet):
    """
    API endpoint for trips.
    Users can only see and modify their own trips.
    """
    serializer_class = TripSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        # Return only trips belonging to the current user
        return Trip.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        # Automatically set the user to the current user
        serializer.save(user=self.request.user)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def my_trips(request):
    """
    Get all trips for the current user
    """
    trips = Trip.objects.filter(user=request.user)
    serializer = TripSerializer(trips, many=True)
    return Response(serializer.data)# ... (all your existing code above) ...

# ================ DEBUG VIEW ================
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def debug_create_trip(request):
    """
    Debug endpoint to test trip creation
    """
    print("=" * 50)
    print("DEBUG: Trip creation request received")
    print("Headers:", dict(request.headers))
    print("User:", request.user.username, "ID:", request.user.id)
    print("Data received:", request.data)
    print("=" * 50)
    
    # Try to create trip manually
    try:
        trip = Trip.objects.create(
            user=request.user,
            destination=request.data.get('destination', 'Test Destination'),
            start_date=request.data.get('start_date', '2024-01-01'),
            duration=request.data.get('duration', 3),
            travelers=request.data.get('travelers', 'solo'),
            budget=request.data.get('budget', 'midrange'),
            interests=request.data.get('interests', ''),
            travel_mode=request.data.get('travel_mode', ''),
            accommodation=request.data.get('accommodation', '')
        )
        serializer = TripSerializer(trip)
        print(f"DEBUG: Trip created successfully with ID: {trip.id}")
        return Response(serializer.data, status=201)
    except Exception as e:
        print(f"DEBUG ERROR: {str(e)}")
        return Response({'error': str(e)}, status=400)