// Datos inventados. Aqui no va nunca nada real: esta carpeta puede ser publica.
// Los numeros son dias desde hoy, para que el ejemplo no caduque. Lo ultimo de
// cada linea es el ultimo cambio: que, quien, hace cuantas horas y fecha de antes.
const DEMO = {
  due: 60, yo: 'Ana', pareja: 'Leo',
  tasks: [
    ['papeles', 'Bibliotheksausweis verlängern', -1, 'yo', 'Alten Ausweis mitnehmen.'],
    ['casa', 'Pflanzen gießen', 3, 'pareja', '', 0, ['date', 'pareja', 5, 1]],
    ['casa', 'Welche Farbe für das Regal?', 2, 'dos'],
    ['casa', 'Farbe kaufen', 4, 'dos'],
    ['casa', 'Lampe reparieren', 20, 'pareja'],
    ['casa', 'Glühbirnen kaufen', -2, 'pareja', '', 1, ['done', 'pareja', 3]],
    ['viajes', 'Züge heraussuchen', 24, 'dos'],
    ['viajes', 'Hotel buchen', 40, 'yo'],
    ['otras', 'Buch zurückgeben', 41, 'dos'],
    ['', 'Klempner anrufen', null, 'dos'],
    ['', 'Ersatzschlüssel suchen', null, 'yo'],
  ],
  appts: [
    ['Friseur', 6, '09:00', 'Beispielort', '', 'yo', ['add', 'yo', 30]],
    ['Werkstatt', 27, '14:30', '', 'Papiere mitnehmen', 'pareja'],
  ],
};
