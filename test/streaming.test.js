// Deep audit SDK-2: a stream's events reach the caller while the connection is still open.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const { HttpClient } = require('../src/core/httpClient');

test('three events arrive from a connection the server holds open', async (t) => {
  let closed;
  const whenClosed = new Promise((done) => { closed = done; });
  const app = http.createServer((req, res) => {
    res.on('close', closed);
    res.writeHead(200, { 'content-type': 'text/event-stream' });
    res.write('data: {"n":1}\n\ndata: two\n\n');
    setTimeout(() => res.write('event: x\ndata: {"n":3}\n\n'), 20);
  });
  await new Promise((done) => app.listen(0, '127.0.0.1', done));
  t.after(() => { app.closeAllConnections(); app.close(); });

  const client = new HttpClient({ baseUrl: `http://127.0.0.1:${app.address().port}`, timeoutMs: 1000 });
  const reply = await client.post('v1/complete/stream', { body: {} });
  const events = [];
  for await (const event of reply.result) {
    events.push(event);
    if (events.length === 3) break;
  }

  assert.strictEqual(reply.isError, false);
  assert.deepStrictEqual(events, [{ n: 1 }, 'two', { n: 3 }]);
  await whenClosed;
});
