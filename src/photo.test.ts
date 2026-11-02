import "fake-indexeddb/auto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { photoStorage, academicIdentity } from "./photo-store";
test("personal photo can be saved, loaded and deleted without affecting official photo", async () => {
  const image = new Blob([new Uint8Array([137, 80, 78, 71])], {
    type: "image/png",
  });
  await photoStorage("put", image);
  const loaded = await photoStorage("get");
  assert.ok(loaded instanceof Blob);
  assert.equal(loaded.type, "image/png");
  assert.deepEqual(
    new Uint8Array(await loaded.arrayBuffer()),
    new Uint8Array(await image.arrayBuffer()),
  );
  assert.equal(academicIdentity.officialPhoto, null);
  await photoStorage("delete");
  assert.equal(await photoStorage("get"), null);
  assert.equal(academicIdentity.officialPhoto, null);
});
