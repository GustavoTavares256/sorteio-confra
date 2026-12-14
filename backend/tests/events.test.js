import { describe, it, expect } from 'vitest';
import { api, auth, createEvent } from './helpers.js';
import { prisma } from '../src/config/prisma.js';
import { hashToken } from '../src/utils/tokens.js';

describe('Eventos', () => {
  it('cria evento e devolve o link de administração uma única vez', async () => {
    const res = await api().post('/api/events').send({ name: '  Natal da firma ', description: '' });
    expect(res.status).toBe(201);
    expect(res.body.event).toMatchObject({ name: 'Natal da firma', description: null, status: 'OPEN' });
    expect(res.body.adminToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(res.body.adminUrl).toContain(`/organizar/${res.body.event.id}#${res.body.adminToken}`);

    // Só o hash é persistido.
    const row = await prisma.event.findUnique({ where: { id: res.body.event.id } });
    expect(row.adminTokenHash).toBe(hashToken(res.body.adminToken));
    expect(JSON.stringify(row)).not.toContain(res.body.adminToken);

    const show = await api().get(`/api/events/${res.body.event.id}`).set(auth(res.body.adminToken));
    expect(show.body.event).not.toHaveProperty('adminTokenHash');
  });

  it('valida dados de entrada', async () => {
    const res = await api().post('/api/events').send({ name: '   ' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('atualiza e exclui o evento com o token correto', async () => {
    const { id, token } = await createEvent();
    const up = await api().put(`/api/events/${id}`).set(auth(token)).send({ name: 'Novo nome' });
    expect(up.body.event.name).toBe('Novo nome');

    expect((await api().delete(`/api/events/${id}`).set(auth(token))).status).toBe(204);
    expect((await api().get(`/api/events/${id}`).set(auth(token))).status).toBe(401);
  });
});

describe('Controle de acesso do organizador', () => {
  it('saber o ID do evento não dá acesso', async () => {
    const { id } = await createEvent();
    expect((await api().get(`/api/events/${id}`)).status).toBe(401);
    expect((await api().get(`/api/events/${id}/participants`)).status).toBe(401);
    expect((await api().post(`/api/events/${id}/participants`).send({ name: 'X' })).status).toBe(401);
    expect((await api().delete(`/api/events/${id}`)).status).toBe(401);
  });

  it('rejeita token inválido ou de outro evento', async () => {
    const a = await createEvent('A');
    const b = await createEvent('B');
    expect((await api().get(`/api/events/${a.id}`).set(auth('x'.repeat(43)))).status).toBe(401);
    expect((await api().get(`/api/events/${a.id}`).set(auth('curto'))).status).toBe(401);
    expect((await api().get(`/api/events/${a.id}`).set(auth(b.token))).status).toBe(403);
    expect((await api().delete(`/api/events/${a.id}`).set(auth(b.token))).status).toBe(403);
  });

  it('não permite remover participante de outro evento', async () => {
    const a = await createEvent('A');
    const b = await createEvent('B');
    const p = await api().post(`/api/events/${a.id}/participants`).set(auth(a.token)).send({ name: 'Ana' });
    // Token de B tentando usar o caminho de B com participante de A
    const res = await api().delete(`/api/events/${b.id}/participants/${p.body.participant.id}`).set(auth(b.token));
    expect(res.status).toBe(404);
    expect(await prisma.participant.count({ where: { id: p.body.participant.id } })).toBe(1);
  });
});

describe('Participantes', () => {
  it('adiciona, lista e remove', async () => {
    const { id, token } = await createEvent();
    const add = await api().post(`/api/events/${id}/participants`).set(auth(token))
      .send({ name: 'Bruno', phone: '(11) 99999-0000' });
    expect(add.status).toBe(201);
    expect(add.body.participant).toMatchObject({ name: 'Bruno', revealed: false });
    expect(add.body.participant).not.toHaveProperty('tokenHash');
    expect(add.body.participant).not.toHaveProperty('assignedParticipantId');

    const list = await api().get(`/api/events/${id}/participants`).set(auth(token));
    expect(list.body.participants).toHaveLength(1);

    const del = await api().delete(`/api/events/${id}/participants/${add.body.participant.id}`).set(auth(token));
    expect(del.status).toBe(204);
  });

  it('não aceita nome duplicado no mesmo evento', async () => {
    const { id, token } = await createEvent();
    await api().post(`/api/events/${id}/participants`).set(auth(token)).send({ name: 'Carla' });
    const dup = await api().post(`/api/events/${id}/participants`).set(auth(token)).send({ name: 'Carla' });
    expect(dup.status).toBe(409);
  });

  it('valida telefone', async () => {
    const { id, token } = await createEvent();
    const res = await api().post(`/api/events/${id}/participants`).set(auth(token)).send({ name: 'D', phone: 'abc' });
    expect(res.status).toBe(400);
  });

  it('bloqueia alterações depois do sorteio', async () => {
    const { id, token } = await createEvent();
    const p = await api().post(`/api/events/${id}/participants`).set(auth(token)).send({ name: 'Eva' });
    await prisma.event.update({ where: { id }, data: { status: 'DRAWN' } });

    expect((await api().post(`/api/events/${id}/participants`).set(auth(token)).send({ name: 'Fred' })).status).toBe(409);
    expect((await api().delete(`/api/events/${id}/participants/${p.body.participant.id}`).set(auth(token))).status).toBe(409);
  });
});
