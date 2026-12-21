export function createModals(onPlay) {
  const m = document.getElementById('modal');
  let kind = null;
  const show = (html) => {
    m.innerHTML = html; m.classList.add('show');
    m.querySelector('button').addEventListener('click', onPlay, { once: true });
  };
  return {
    title() { kind = 'title'; show('<h1>Cape Watch</h1><p>Drag to fly. Your hero fires automatically!</p><button class="btn">PLAY</button>'); },
    end(result, s) {
      if (kind === result) return; kind = result;
      show(result === 'win'
        ? `<h1>🎉 Victory!</h1><p>You saved the city! Bugs & goblins beaten: ${s.kills}</p><button class="btn">Play Again</button>`
        : `<h1>Core Down!</h1><p>The bad guys got through. Try again!</p><button class="btn">Play Again</button>`);
    },
    hide() { kind = null; m.classList.remove('show'); m.innerHTML = ''; },
  };
}
