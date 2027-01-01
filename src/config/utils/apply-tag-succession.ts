export type TagSuccessionConfig = Readonly<Record<number, readonly number[]>>;

export function applyTagSuccession(
  explicitTags: readonly number[],
  succession: Readonly<Record<number, readonly number[]>>,
): number[] {
  const tags = new Set(explicitTags);

  for (const tag of tags) {
    for (const successor of succession[tag] ?? []) {
      // We modify the set as we're iterating through it (which apparently is
      // allowed, who knew?), and because these added items will be still be
      // iterated over in the outer loop, successors of successors works just
      // fine.
      //
      // e.g. If we have `A`, and the rules are `A -> B` and `B -> C`, then `B`
      // will get added when we encounter `A` in the loop, meaning that we're
      // not finished iterating yet because we now have to iterate over `B`, and
      // so `C` gets added when we iterate over `B` (just like it should)!
      tags.add(successor);
    }
  }

  return [...tags];
}
