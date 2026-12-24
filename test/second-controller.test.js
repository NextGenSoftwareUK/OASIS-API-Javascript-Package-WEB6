// Deep audit SDK-6: methods of a second controller in one file call that controller's addresses.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { ChannelsModule } = require('../src/modules/Channels');
const { A2AModule } = require('../src/modules/A2A');

test('the six second-controller methods call real addresses', () => {
  const calls = [];
  const http = { request: (verb, path) => calls.push(`${verb} ${path.replace(/^\//, '')}`) };
  const channels = new ChannelsModule(http);
  const a2a = new A2AModule(http);

  channels.createLinkCode({});
  channels.listBindings({});
  channels.deleteBinding({ bindingId: 'b' });
  channels.setMemory({ bindingId: 'b' });
  a2a.find({});
  a2a.getCard({ agentId: 'a' });

  assert.deepStrictEqual(calls, [
    'POST v1/channels/link-codes',
    'GET v1/channels/bindings',
    'DELETE v1/channels/bindings/b',
    'PUT v1/channels/bindings/b/memory',
    'GET a2a/network/agents',
    'GET a2a/network/agents/a'
  ]);
});
