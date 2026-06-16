# Matriz de Pruebas - AirGuard

| ID | Escenario | Entrada | Resultado esperado | Estado |
|----|-----------|---------|-------------------|--------|
| TC-01 | API disponible | HTTP GET OpenAQ | JSON con codigo 200 | PASO |
| TC-02 | API caida | Sin red | Timeout controlado en consola | PASO |
| TC-03 | Datos incompletos | JSON sin 'value' | Registro descartado | PASO |
| TC-04 | Coord. faltantes | coordinates: null | Registro omitido | PASO |
| TC-05 | Valor critico | PM2.5 = 150 | Marcador rojo #e74c3c | PASO |
| TC-06 | Filtros | Selector PM2.5 | Grafica oculta PM10 | PASO |