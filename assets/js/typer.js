(function () {
  const target = document.getElementById('code-typer');
  if (!target) return;
  const filenameEl = document.querySelector('.code-window__filename');
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const snippets = [
    {
      filename: 'Lumen.swift',
      code:
`struct Lumen: View {
    @State private var mood: Mood = .calm

    var body: some View {
        VStack(spacing: 16) {
            Text("How was today?")
                .font(.title2)
            MoodPicker(value: $mood)
        }
    }
}`
    },
    {
      filename: 'Trailmark.kt',
      code:
`@Composable
fun Trailmark(state: TrailState) {
    Column(Modifier.fillMaxSize()) {
        TopAppBar { Text("Trailmark") }
        ElevationChart(state.points)
        FloatingActionButton(onClick = ::start) {
            Icon(Icons.Add, null)
        }
    }
}`
    },
    {
      filename: 'Splitwave.tsx',
      code:
`export const Splitwave = () => {
  const items = useStore(s => s.entries);
  return (
    <Screen>
      <Balance total={sum(items)} />
      <List items={items} />
    </Screen>
  );
};`
    }
  ];

  function setFilename(name) {
    if (filenameEl) filenameEl.textContent = name;
  }

  if (reduced) {
    setFilename(snippets[0].filename);
    target.textContent = snippets[0].code;
    return;
  }

  let idx = 0;
  let pos = 0;
  let phase = 'type';

  const TYPE_MS = 28;
  const ERASE_MS = 10;
  const PAUSE_FULL_MS = 1600;
  const PAUSE_EMPTY_MS = 350;

  setFilename(snippets[0].filename);

  function step() {
    const snippet = snippets[idx];
    if (phase === 'type') {
      if (pos < snippet.code.length) {
        pos++;
        target.textContent = snippet.code.slice(0, pos);
        const ch = snippet.code.charAt(pos - 1);
        const delay = ch === '\n' ? TYPE_MS * 4 : TYPE_MS;
        setTimeout(step, delay);
      } else {
        phase = 'erase';
        setTimeout(step, PAUSE_FULL_MS);
      }
    } else if (phase === 'erase') {
      if (pos > 0) {
        pos--;
        target.textContent = snippet.code.slice(0, pos);
        setTimeout(step, ERASE_MS);
      } else {
        idx = (idx + 1) % snippets.length;
        setFilename(snippets[idx].filename);
        phase = 'type';
        setTimeout(step, PAUSE_EMPTY_MS);
      }
    }
  }

  setTimeout(step, 700);
})();
