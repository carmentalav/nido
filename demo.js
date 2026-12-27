// Datos inventados. Aqui no va nunca nada real: esta carpeta puede ser publica.
// Los numeros son dias desde hoy, para que el ejemplo no caduque. Lo ultimo de
// cada linea es el ultimo cambio: que, quien, hace cuantas horas y fecha de antes.
const DEMO = {
  due: 60, yo: 'Ana', pareja: 'Leo',
  tasks: [
    ['papeles', 'Renovar el carné de la biblioteca', -1, 'yo', 'Llevar el carné antiguo.'],
    ['casa', 'Regar las plantas', 3, 'pareja', '', 0, ['date', 'pareja', 5, 1]],
    ['casa', 'Comprar pintura', 4, 'dos'],
    ['casa', 'Arreglar la lámpara', 20, 'pareja'],
    ['casa', 'Comprar bombillas', -2, 'pareja', '', 1, ['done', 'pareja', 3]],
    ['viajes', 'Mirar trenes', 24, 'dos'],
    ['viajes', 'Reservar el hotel', 40, 'yo'],
    ['otras', 'Devolver el libro', 41, 'dos'],
    ['', 'Llamar al fontanero', null, 'dos'],
    ['', 'Buscar las llaves de repuesto', null, 'yo'],
  ],
  appts: [
    ['Peluquería', 6, '09:00', 'Sitio de ejemplo', '', 'yo', ['add', 'yo', 30]],
    ['Taller', 27, '14:30', '', 'Llevar los papeles', 'pareja'],
  ],
};
