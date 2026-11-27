from django.test import TestCase
from .models import cartas


class CartasEndpointTests(TestCase):
    def setUp(self):
        cartas.objects.create(
            nombre='Pikachu',
            rareza='Rara',
            precio='1500.00',
        )

    def test_listado_de_cartas_devuelve_registros(self):
        response = self.client.get('/cartas/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()), 1)
        self.assertEqual(response.json()[0]['nombre'], 'Pikachu')
