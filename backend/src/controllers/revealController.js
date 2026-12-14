import * as revealService from '../services/revealService.js';

// Resultados pessoais: nunca guardar em cache intermediário.
const noStore = (res) => res.set('Cache-Control', 'no-store');

export async function show(req, res) {
  noStore(res);
  res.json(await revealService.getParticipantView(req.params.token));
}

export async function reveal(req, res) {
  noStore(res);
  res.json(await revealService.reveal(req.params.token));
}
