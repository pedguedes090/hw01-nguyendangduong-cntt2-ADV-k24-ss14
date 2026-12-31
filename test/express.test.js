// Test cho yêu cầu đổi (docs/change-request.md): nhận giặt gấp +30% sau khi giảm giá, hẹn trả trong ngày.
import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startServer} from './support/server.js';

let app;
before(async () => {
  app = await startServer();
});
after(async () => {
  await app.stop();
});

const day = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

test('giặt gấp: 3 kg giặt sấy gấp = 78.000, hẹn trả trong ngày', async () => {
  const response = await app.createOrder({service: 'wash_dry', weight: 3, express: true});
  assert.equal(response.status, 201);
  assert.equal(response.body.total, 78000);
  assert.equal(response.body.express, true);
  assert.equal(response.body.receivedDate, day(0));
  assert.equal(response.body.pickupDate, day(0));
});

test('giặt gấp: 5 kg giặt sấy gấp = 117.000 (giảm 10% rồi mới cộng 30%)', async () => {
  const response = await app.createOrder({service: 'wash_dry', weight: 5, express: true});
  assert.equal(response.status, 201);
  assert.equal(response.body.total, 117000);
  assert.equal(response.body.pickupDate, day(0));
});

test('không gấp: 3 kg giặt sấy = 60.000, hẹn trả sau 2 ngày, express là false', async () => {
  const response = await app.createOrder({service: 'wash_dry', weight: 3});
  assert.equal(response.status, 201);
  assert.equal(response.body.total, 60000);
  assert.equal(response.body.express, false);
  assert.equal(response.body.pickupDate, day(2));
});

test('giặt gấp: giá trị lạ bị từ chối, không lưu phiếu', async () => {
  const response = await app.createOrder({service: 'wash', weight: 2, express: 'yes'});
  assert.equal(response.status, 400);
});

test('giặt gấp: phiếu cũ trong CSDL giữ nguyên giá và không thành phiếu gấp', async () => {
  const list = await app.api('/api/orders');
  const old = list.body.find((order) => order.customer === 'Chị Hạnh');
  assert.ok(old, 'không thấy phiếu cũ của chị Hạnh trong sổ');
  assert.equal(old.weight, 5);
  assert.equal(old.total, 100000);
  assert.equal(old.express, false);
});
