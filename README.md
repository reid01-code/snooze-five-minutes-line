# snooze-five-minutes-line

A tiny deterministic TypeScript program that prints one excuse for hitting snooze — five more minutes, because a dream promotion to CEO comes with stock options that have not vested yet. It runs a named checklist over the line (length, single line, printable ASCII, one sentence, topic words, beat ordering and punctuation), writes it to `entry.txt` inside `MAKEFUN_OUTPUT_DIR`, reads the file back to verify a byte-identical round-trip, and prints the same payload to stdout.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
