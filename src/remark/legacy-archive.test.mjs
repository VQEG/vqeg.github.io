import { test } from 'node:test';
import assert from 'node:assert/strict';
import { legacyKey, lookupDownload } from './legacy-archive.mjs';

test('legacy downloads match only published keys in the requested archive', () => {
  const keys = ['meetings/2026_12_VQEG_online/Minutes.docx', 'publications/eLetter/Instructions.pdf'];
  const query = '?directory=2026_12_RISE_Online&filename=Minutes.docx&pageId=1669&m=3';
  assert.equal(lookupDownload(query, keys), keys[0]);
  assert.equal(lookupDownload(query.replace('Minutes.docx', 'Registration.xlsx'), keys), undefined);
  assert.equal(lookupDownload(query.replace('1669', '5448'), keys), undefined);
  for (const id of [5448, 5484]) {
    assert.equal(lookupDownload(`?directory=eLetter&filename=Instructions.pdf&pageId=${id}`, keys), keys[1]);
  }
});

test('both browser links and encoded importer URLs preserve unusual filenames', () => {
  for (const name of ['JRG - 23 & 24.pdf', 'Prop+ILG_final.xls', 'Photo #1.jpg', 'Test Lab Report Template.doc']) {
    const key = 'meetings/2008_03_NTT_Japan/' + name;
    const [, directory, file] = legacyKey(key).split('/');
    for (const filename of [file, encodeURIComponent(file)]) {
      const url = new URL(`https://vqeg.org/?directory=${directory}&filename=${filename}&pageId=1669&m=3`);
      assert.equal(lookupDownload(url.search + url.hash, [key]), key);
    }
  }
});
