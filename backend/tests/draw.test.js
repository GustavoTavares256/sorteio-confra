import { describe, it, expect } from 'vitest';
import { api, auth, createEvent } from './helpers.js';
import { prisma } from '../src/config/prisma.js';
import { hashToken } from '../src/utils/tokens.js';

async function eventWith(names) {
  const ev = await createEvent();
  for (const name of names) {
    await api().post(`/api/events/${ev.id}/participants`).set(auth(ev.token)).send({ name });
  }
  return ev;
}
const tokenFromUrl = (url) => url.split('/sorteio/')[1];

describe('Sorteio', () => {
  it('exige pelo menos 3 participantes e não altera o evento se falhar', async () => {
    const ev = await eventWith(['Ana', 'Bia']);
    const res = await api().post(`/api/events/${ev.id}/draw`).set(auth(ev.token));
    expect(res.status).toBe(400);
    const status = await api().get(`/api/events/${ev.id}/status`).set(auth(ev.token));
    expect(status.body.status).toBe('OPEN');
  });

  it('sorteia, gera um link por pessoa e salva só o hash', async () => {
    const names = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu'];
    const ev = await eventWith(names);
    const res = await api().post(`/api/events/${ev.id}/draw`).set(auth(ev.token));
    expect(res.status).toBe(201);
    expect(res.body.links).toHaveLength(5);
    expect(res.body.links[0]).not.toHaveProperty('secretFriend');

    const rows = await prisma.participant.findMany({ where: { eventId: ev.id } });
    const assigned = rows.map((r) => r.assignedParticipantId);
    expect(new Set(assigned).size).toBe(5);
    rows.forEach((r) => expect(r.assignedParticipantId).not.toBe(r.id));

    for (const link of res.body.links) {
      const token = tokenFromUrl(link.url);
      const row = rows.find((r) => r.id === link.participantId);
      expect(row.tokenHash).toBe(hashToken(token));
    }
    expect(new Set(rows.map((r) => r.tokenHash)).size).toBe(5);
  });

  it('não permite sortear duas vezes (nem em paralelo)', async () => {
    const ev = await eventWith(['A', 'B', 'C', 'D']);
    const results = await Promise.all(
      Array.from({ length: 5 }, () => api().post(`/api/events/${ev.id}/draw`).set(auth(ev.token))),
    );
    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    expect(results.filter((r) => r.status === 409)).toHaveLength(4);

    const again = await api().post(`/api/events/${ev.id}/draw`).set(auth(ev.token));
    expect(again.status).toBe(409);
  });

  it('só o organizador pode sortear', async () => {
    const ev = await eventWith(['A', 'B', 'C']);
    const other = await createEvent();
    expect((await api().post(`/api/events/${ev.id}/draw`)).status).toBe(401);
    expect((await api().post(`/api/events/${ev.id}/draw`).set(auth(other.token))).status).toBe(403);
  });
});

describe('Área do participante', () => {
  it('mostra só os dados do próprio participante e revela de forma idempotente', async () => {
    const ev = await eventWith(['Ana', 'Bia', 'Caio']);
    const { body } = await api().post(`/api/events/${ev.id}/draw`).set(auth(ev.token));
    const link = body.links[0];
    const token = tokenFromUrl(link.url);

    const view = await api().get(`/api/sorteio/${token}`);
    expect(view.status).toBe(200);
    expect(view.headers['cache-control']).toBe('no-store');
    expect(view.body).toMatchObject({ participant: { name: link.name }, revealed: false });
    expect(view.body).not.toHaveProperty('secretFriend'); // nada antes de revelar
    expect(JSON.stringify(view.body)).not.toMatch(/participantId|tokenHash|assigned/);

    const r1 = await api().post(`/api/sorteio/${token}/reveal`);
    const r2 = await api().post(`/api/sorteio/${token}/reveal`);
    expect(r1.body.secretFriend.name).toBeTruthy();
    expect(r1.body.secretFriend.name).not.toBe(link.name);
    expect(r2.body.secretFriend.name).toBe(r1.body.secretFriend.name);
    expect(r2.body.revealedAt).toBe(r1.body.revealedAt);

    const again = await api().get(`/api/sorteio/${token}`);
    expect(again.body.secretFriend.name).toBe(r1.body.secretFriend.name);

    // Os outros resultados continuam ocultos.
    const other = await api().get(`/api/sorteio/${tokenFromUrl(body.links[1].url)}`);
    expect(other.body.revealed).toBe(false);
    expect(other.body).not.toHaveProperty('secretFriend');
  });

  it('o organizador vê quem revelou, mas não os pares', async () => {
    const ev = await eventWith(['Ana', 'Bia', 'Caio']);
    const { body } = await api().post(`/api/events/${ev.id}/draw`).set(auth(ev.token));
    await api().post(`/api/sorteio/${tokenFromUrl(body.links[0].url)}/reveal`);

    const list = await api().get(`/api/events/${ev.id}/participants`).set(auth(ev.token));
    expect(list.body.participants.filter((p) => p.revealed)).toHaveLength(1);
    expect(JSON.stringify(list.body)).not.toMatch(/assigned|secretFriend|tokenHash/);

    const status = await api().get(`/api/events/${ev.id}/status`).set(auth(ev.token));
    expect(status.body).toMatchObject({ status: 'DRAWN', total: 3, revealed: 1 });
  });

  it('rejeita tokens inválidos', async () => {
    expect((await api().get('/api/sorteio/abc')).status).toBe(404);
    expect((await api().get(`/api/sorteio/${'a'.repeat(43)}`)).status).toBe(404);
    expect((await api().post(`/api/sorteio/${'a'.repeat(43)}/reveal`)).status).toBe(404);
  });

  it('o token de admin não funciona como link de participante', async () => {
    const ev = await eventWith(['Ana', 'Bia', 'Caio']);
    await api().post(`/api/events/${ev.id}/draw`).set(auth(ev.token));
    expect((await api().get(`/api/sorteio/${ev.token}`)).status).toBe(404);
  });

  it('regenerar link invalida o anterior e mantém o resultado', async () => {
    const ev = await eventWith(['Ana', 'Bia', 'Caio']);
    const { body } = await api().post(`/api/events/${ev.id}/draw`).set(auth(ev.token));
    const old = tokenFromUrl(body.links[0].url);
    const before = await api().post(`/api/sorteio/${old}/reveal`);

    const regen = await api().post(`/api/events/${ev.id}/participants/${body.links[0].participantId}/link`).set(auth(ev.token));
    expect(regen.status).toBe(200);
    const fresh = tokenFromUrl(regen.body.link.url);

    expect((await api().get(`/api/sorteio/${old}`)).status).toBe(404);
    const after = await api().get(`/api/sorteio/${fresh}`);
    expect(after.body.secretFriend.name).toBe(before.body.secretFriend.name);
  });

  it('não regenera link antes do sorteio', async () => {
    const ev = await eventWith(['Ana', 'Bia', 'Caio']);
    const list = await api().get(`/api/events/${ev.id}/participants`).set(auth(ev.token));
    const res = await api().post(`/api/events/${ev.id}/participants/${list.body.participants[0].id}/link`).set(auth(ev.token));
    expect(res.status).toBe(409);
  });
});
