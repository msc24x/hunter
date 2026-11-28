const test = require('node:test');
const assert = require('node:assert/strict');

process.env.ENV = process.env.ENV || 'local';
process.env.PROTOCOL = 'https';
process.env.FRONTEND_DOMAIN = 'hunter.test';

require('reflect-metadata');
require('ts-node/register');

const Container = require('typedi').Container;
const { DatabaseProvider } = require('../src/services/databaseProvider');

const fakeClient = {
    users: {
        findUnique: async ({ where }) =>
            where.id === 42 ? { name: 'Ada Lovelace' } : null,
    },
};

Container.set(DatabaseProvider, { client: () => fakeClient });

const { resolveMeta, injectMeta } = require('../src/api/spa-meta');

const template = `<!doctype html>
<html>
    <head>
        <title>Hunter</title>
        <meta name="description" content="Old description">
        <meta name="robots" content="index, follow">
        <link rel="canonical" href="https://hunter.test/old">
    </head>
    <body></body>
</html>`;

test('user profile pages resolve to noindex metadata without a canonical URL', async () => {
    const meta = await resolveMeta({ originalUrl: '/u/42?ref=share' });

    assert.equal(meta.title, 'Ada Lovelace - Hunter');
    assert.equal(meta.noindex, true);
    assert.equal(meta.canonicalPath, undefined);

    const html = injectMeta(template, meta, '/u/42');

    assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
    assert.equal(html.includes('rel="canonical"'), false);
    assert.match(
        html,
        /<meta property="og:url" content="https:\/\/hunter\.test\/u\/42">/,
    );
});
