-- DATOS DE PRUEBA, SOLO PARA DESARROLLO LOCAL. No aplicar en el proyecto remoto.
--
-- El seed de utn-dataset-final carga las operaciones, el MEP y la grilla SL/TP, pero no las tablas
-- que llena el pipeline. Este archivo las completa con los valores del informe para poder ver el
-- dashboard contra un Supabase local:
--   psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f dev/datos_prueba.sql
--
-- Valores aproximados, marcados con (aprox.): exactitud_balanceada de los modelos y las filas de
-- registro_limpieza (pasos del pipeline, con las cantidades de la hoja Limpieza del Excel).
-- Todo lo demás coincide con lo que calcula el pipeline.

begin;

delete from tif.indicadores;
delete from tif.resultados_modelos;
delete from tif.registro_limpieza;
delete from tif.ejecuciones;

insert into tif.ejecuciones (iniciada_en, finalizada_en, estado, operaciones_procesadas, origen, version_codigo, mensaje)
values ('2026-12-10 21:40:00-03', '2026-12-10 21:41:12-03', 'ok', 42, 'local', 'dev', 'Datos de prueba (mensaje privado)');

insert into tif.resultados_modelos (modelo, casos, exactitud_ingenua, exactitud, exactitud_balanceada) values
  ('Entrada - Regresión logística',       42, 26.0 / 42, 29.0 / 42, 0.66),  -- balanceada (aprox.)
  ('Entrada - Árbol de decisión',         42, 26.0 / 42, 32.0 / 42, 0.74),  -- balanceada (aprox.)
  ('Alerta 5 días - Regresión logística', 31, 20.0 / 31, 26.0 / 31, 0.82),  -- balanceada (aprox.)
  ('Alerta 5 días - Árbol de decisión',   31, 20.0 / 31, 22.0 / 31, 0.68);  -- balanceada (aprox.)

-- Pasos del pipeline (tif_pipeline/transform.py); filas (aprox.) salvo "Operaciones con cambio de moneda"
insert into tif.registro_limpieza (paso, orden, filas_afectadas) values
  ('Órdenes canceladas',                   1,  4),
  ('Dividendos en el listado de órdenes',  2,  8),
  ('Movimientos que no son operaciones',   3, 27),
  ('Órdenes con fila espejo',              4, 51),
  ('Órdenes por monto con cantidad 0',     5, 37),
  ('Tickers unificados',                   6, 18),
  ('Órdenes de dólar MEP',                 7,  4),
  ('Posiciones abiertas',                  8,  4),
  ('Ventas que cierran varias compras',    9, 10),
  ('Operaciones con cambio de moneda',    10, 17);

insert into tif.indicadores (clave, valor, descripcion) values
  ('tasa_acierto',                    26.0 / 42, 'Proporción de operaciones ganadoras'),
  ('resultado_neto',                  -0.002055, 'Resultado neto, fracción del capital operado'),
  ('ganancia_promedio',                0.002015, 'Aporte promedio de las ganadoras'),
  ('perdida_promedio',                -0.003403, 'Aporte promedio de las perdedoras'),
  ('comisiones',                       0.012601, 'Comisiones, fracción del capital operado'),
  ('mae_mediana_perdedoras',          -0.098857, 'Caída máxima mediana de las perdedoras'),
  ('mae_mediana_ganadoras',           -0.020052, 'Caída máxima mediana de las ganadoras'),
  ('mfe_mediana_ganadoras',            0.132,    'Suba máxima mediana de las ganadoras'),
  ('captura_mediana',                  0.76,     'Parte de la suba máxima que capturaron las ganadoras (mediana)'),
  ('validacion_sl',                    0.05,     'Stop Loss elegido con los primeros dos tercios de las operaciones (null = sin SL)'),
  ('validacion_tp',                    null,     'Take Profit elegido con los primeros dos tercios de las operaciones (null = sin TP)'),
  ('validacion_n_entrenamiento',      28,        'Operaciones usadas para elegir la regla (dos tercios)'),
  ('validacion_n_prueba',             14,        'Operaciones posteriores usadas para probarla'),
  ('validacion_real_prueba',          -0.0231,   'Resultado real de las operaciones de prueba'),
  ('validacion_regla_prueba',         -0.0026,   'Resultado de las operaciones de prueba con la regla'),
  ('alerta_caida_mayor_4_perdedoras',  8,        'Caída > 4 % en 5 días: terminaron perdiendo'),
  ('alerta_caida_mayor_4_total',      10,        'Caída > 4 % en 5 días: operaciones'),
  ('alerta_caida_menor_4_perdedoras',  3,        'Caída < 4 % en 5 días: terminaron perdiendo'),
  ('alerta_caida_menor_4_total',      21,        'Caída < 4 % en 5 días: operaciones');

commit;
