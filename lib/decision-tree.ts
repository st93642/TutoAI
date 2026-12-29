// Average uncertainty per sample across all leaves, measured in bits.
export function weightedEntropy(leaves: { yes: number; no: number }[]) {
  let total = 0;
  let bits = 0;
  for (const { yes, no } of leaves) {
    const size = yes + no;
    total += size;
    for (const count of [yes, no]) {
      if (count > 0) bits -= count * Math.log2(count / size);
    }
  }
  return total ? bits / total : 0;
}
