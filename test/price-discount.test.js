// Test tái hiện phiếu lỗi #7 (docs/bug-ticket.md): bảng giá dán ở quầy ghi "Từ 5 kg được giảm 10%",
// giao diện tạm tính 90.000 cho 5 kg giặt sấy nhưng phiếu lưu 100.000.
// Mỗi ca in ra số tiền máy chủ trả về để đối chiếu với bảng giá.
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

const price = async (service, weight) => {
  const response = await app.createOrder({service, weight});
  assert.equal(response.status, 201, `không tạo được phiếu ${service} ${weight} kg`);
  return response.body.total;
};

test('phiếu lỗi #7: 5 kg giặt sấy được giảm 10% (100.000 - 10% = 90.000)', async () => {
  assert.equal(await price('wash_dry', 5), 90000);
});

test('phiếu lỗi #7: 5 kg giặt ủi cũng được giảm 10% (150.000 - 10% = 135.000)', async () => {
  assert.equal(await price('wash_iron', 5), 135000);
});

test('phiếu lỗi #7: dưới 5 kg thì không giảm (4,9 kg giặt sấy = 98.000)', async () => {
  assert.equal(await price('wash_dry', 4.9), 98000);
});

test('phiếu lỗi #7: trên 5 kg vẫn giảm như trước (6 kg giặt = 81.000)', async () => {
  assert.equal(await price('wash', 6), 81000);
});
