// Small binary heap for best-first navigation. On ties prefer the more recent
// cell so a clear corridor does not fan out into an entire open courtyard.
type Entry = { id: number; score: number; cost: number };
export class Frontier {
  private nodes: Entry[] = [];
  push(id: number, cost: number, score: number) {
    const a = this.nodes;
    let i = a.length;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (a[parent].score < score) break;
      a[i] = a[parent];
      i = parent;
    }
    a[i] = { id, score, cost };
  }
  pop() {
    const a = this.nodes,
      first = a[0],
      last = a.pop();
    if (a.length && last) {
      let i = 0;
      while (i * 2 + 1 < a.length) {
        let j = i * 2 + 1;
        if (j + 1 < a.length && a[j + 1].score < a[j].score) j++;
        if (a[j].score >= last.score) break;
        a[i] = a[j];
        i = j;
      }
      a[i] = last;
    }
    return first;
  }
}
