# B15938 — preview refresh held

One in-place update was requested with default validation. The service rejected the request because the existing preview is bound to the earlier package directory. It returned no success receipt or uploaded file count. No retry, alternate preview, publication, settings change or rebuild followed this attempt.

The candidate was checked immediately before and after the request. Both checks matched the [B15925 inventory](../B15925/site.tsv) and the source status was clean both times.

- Source: b95e17eb6c27c5aad5ef266e36aea3328a3a64bd
- Tree: 35f373b02d44c23b06462f0658eafa27a4b99d9d
- Local files: 128 regular files; 143,885,373 bytes
- Sorted inventory SHA-256: 5ec3938f205e04aa96a52e15bc70fdbb1ae5cfb84a09012ce9d8fe2a4a31056f
- Interval between completed checks: 2.198 s, including the second check; not a measure of upload duration.

This is a local integrity receipt only. It does not establish a change to the preview or a guest result.
