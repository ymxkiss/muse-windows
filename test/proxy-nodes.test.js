'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { findUpdatedNode } = require('../src/proxy-nodes');

const previousNode = {
  id: 'old-id',
  sourceId: 'subscription-1',
  name: '新加坡 01',
  type: 'trojan',
  server: 'old.example.com',
  port: 443
};

function node(overrides = {}) {
  return { ...previousNode, id: 'new-id', ...overrides };
}

test('rebinds the selected node after subscription reordering or endpoint change', () => {
  const replacement = node({ server: 'new.example.com', port: 8443 });
  const other = node({ id: 'other-id', name: '日本 02', server: 'jp.example.com' });
  assert.equal(findUpdatedNode(previousNode, [other, replacement], 'subscription-1'), replacement);
});

test('uses an exact endpoint match if the node was renamed', () => {
  const renamed = node({ name: '新加坡高速', server: 'old.example.com' });
  assert.equal(findUpdatedNode(previousNode, [renamed], 'subscription-1'), renamed);
});

test('does not select a similarly named node from another subscription', () => {
  const unrelated = node({ sourceId: 'subscription-2' });
  assert.equal(findUpdatedNode(previousNode, [unrelated], 'subscription-1'), null);
});
