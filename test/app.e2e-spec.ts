import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('LaVaca (e2e)', () => {
    let app: INestApplication<App>;

    beforeAll(async () => {
        const moduleFixture = await Test.createTestingModule({ imports: [AppModule] }).compile();
        app = moduleFixture.createNestApplication();
        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    it('flujo completo: amigos, vaca, aporte y reporte', async () => {
        const http = () => request(app.getHttpServer());
        const as = (id: number) => ({ 'x-user-id': String(id) });
        const user = (name: string) => ({
            name,
            lastName: 'Test',
            identificationNumber: '123',
            email: `${name}@test.com`,
            password: 'password123',
        });

        // Se usan los ids devueltos: puede existir un administrador inicial
        const ana = (await http().post('/users/register').send(user('ana')).expect(201)).body.id;
        const beto = (await http().post('/users/register').send(user('beto')).expect(201)).body.id;
        await http().post('/friends/requests').set(as(ana)).send({ receiverId: beto }).expect(201);
        await http().patch('/friends/requests/1/accept').set(as(beto)).expect(200);

        const deadline = new Date(Date.now() + 86_400_000).toISOString();
        await http()
            .post('/metas')
            .set(as(ana))
            .send({ name: 'Paseo', description: 'Fin de curso', targetAmount: 50, currency: 'USD', deadline })
            .expect(201);
        await http().post('/metas/1/invite').set(as(ana)).send({ friendIds: [beto] }).expect(201);
        await http().post('/aportes').set(as(beto)).send({ metaId: 1, amount: 50, method: 'EFECTIVO' }).expect(201);
        await http().patch('/aportes/1/confirm').set(as(beto)).expect(403);
        await http().patch('/aportes/1/confirm').set(as(ana)).expect(200);

        const detail = await http().get('/metas/1').set(as(beto)).expect(200);
        expect(detail.body).toMatchObject({ collected: 50, remaining: 0 });
        await http().patch('/metas/1/close').set(as(ana)).expect(200);

        const top = await http().get('/reports/top-contributors').set(as(ana)).expect(200);
        expect(top.body).toEqual([{ userId: beto, currency: 'USD', total: 50, name: 'beto' }]);
    });
});
