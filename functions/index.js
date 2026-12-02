const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();
const db = admin.database();
async function assertAdmin(uid){
  const p = await db.ref('trs/clerks/' + uid).once('value');
  const v = p.val() || {};
  if (v.role !== 'admin' || v.status !== 'approved') throw new functions.https.HttpsError('permission-denied', 'Admin only');
}
exports.createClerk = functions.region('asia-east1').https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Sign in required');
  await assertAdmin(context.auth.uid);
  const { uidNo, name, pw, role, stationId, winId, status } = data;
  if (!/^\d{4,8}$/.test(String(uidNo || ''))) throw new functions.https.HttpsError('invalid-argument', 'uidNo must be 4-8 digits');
  const email = String(uidNo).toLowerCase() + '@trs.sim';
  const u = await admin.auth().createUser({ email, password: pw || '123456', displayName: name || '' });
  await db.ref('trs/clerks/' + u.uid).set({ uidNo: String(uidNo), name: name || '', role: role || 'clerk', stationId: stationId || '', winId: winId || '', status: status || 'approved', createdAt: Date.now() });
  await db.ref('trs/publicIndex/' + uidNo).set({ name: name || '', role: role || 'clerk' });
  return { ok: true, uid: u.uid };
});
exports.resetClerkPw = functions.region('asia-east1').https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Sign in required');
  await assertAdmin(context.auth.uid);
  await admin.auth().updateUser(data.uid, { password: data.pw });
  return { ok: true };
});
exports.updateClerkIndex = functions.region('asia-east1').https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Sign in required');
  await assertAdmin(context.auth.uid);
  const p = await db.ref('trs/clerks/' + data.uid).once('value');
  const v = p.val() || {};
  const w = await db.ref('trs/windows/' + (v.winId || '')).once('value');
  const wv = w.val() || {};
  const s = await db.ref('trs/stations/' + (wv.stationId || '')).once('value');
  const sv = s.val() || {};
  await db.ref('trs/publicIndex/' + v.uidNo).set({ name: v.name || '', role: v.role || 'clerk', station: sv.name || '', win: wv.no || '', office: sv.office || '', label: (v.status === 'approved' ? '启用' : v.status) || '' });
  return { ok: true };
});
exports.deleteClerk = functions.region('asia-east1').https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Sign in required');
  await assertAdmin(context.auth.uid);
  const p = await db.ref('trs/clerks/' + data.uid).once('value');
  const v = p.val() || {};
  await admin.auth().deleteUser(data.uid).catch(e => { if (e.code !== 'auth/user-not-found') throw e; });
  await db.ref('trs/clerks/' + data.uid).remove();
  if (v.uidNo) await db.ref('trs/publicIndex/' + v.uidNo).remove();
  return { ok: true };
});
