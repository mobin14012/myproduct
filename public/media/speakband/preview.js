const questions = [
  ['Part 1 · Interview', 'What do you like most about where you live?', 'Give a reason and one short example.'],
  ['Part 2 · Cue card', 'Describe a place in your community that you enjoy visiting.', 'Say where it is, what you do there, and why you like going back.'],
  ['Part 3 · Discussion', 'Why are shared public spaces important to a community?', 'Think about who uses these spaces and how people benefit.']
];

const studio = document.querySelector('#studio');
const parts = [...document.querySelectorAll('[data-part]')];
const partLabel = document.querySelector('#part-label');
const question = document.querySelector('#question');
const tip = document.querySelector('#prompt-tip');
const status = document.querySelector('#studio-status');
const listen = document.querySelector('#listen');
const listenLabel = document.querySelector('#listen-label');
const timerButton = document.querySelector('#timer-button');
const progress = document.querySelector('#progress');
const clock = document.querySelector('#clock');
const seconds = progress.max;
const readyText = status.textContent;
let timer = null;
let utterance = null;

function stopVoice() {
  if (!utterance) return;
  utterance = null;
  window.speechSynthesis.cancel();
  delete studio.dataset.speaking;
  listenLabel.textContent = 'Hear question';
}

function showTime(remaining) {
  progress.value = seconds - remaining;
  clock.textContent = `0:${String(Math.ceil(remaining)).padStart(2, '0')}`;
}

function resetTimer() {
  clearInterval(timer);
  timer = null;
  showTime(seconds);
  timerButton.textContent = 'Start 15-sec timer';
}

for (const button of parts) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    stopVoice();
    resetTimer();
    for (const part of parts) part.setAttribute('aria-pressed', String(part === button));
    const [label, prompt, hint] = questions[Number(button.dataset.part)];
    partLabel.textContent = label;
    question.textContent = prompt;
    tip.textContent = hint;
    status.textContent = readyText;
  });
}

listen.hidden = !('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window);
listen.addEventListener('click', () => {
  if (utterance) {
    stopVoice();
    status.textContent = readyText;
    return;
  }
  resetTimer();
  const voice = new SpeechSynthesisUtterance(question.textContent);
  voice.lang = 'en-GB';
  voice.rate = .93;
  voice.addEventListener('start', () => {
    if (utterance === voice) studio.dataset.speaking = '';
  });
  voice.addEventListener('end', () => {
    if (utterance !== voice) return;
    stopVoice();
    status.textContent = 'Your turn. Try answering the question out loud.';
  });
  voice.addEventListener('error', () => {
    if (utterance !== voice) return;
    stopVoice();
    status.textContent = 'Couldn’t play audio. You can still read the question and start the timer.';
  });
  utterance = voice;
  listenLabel.textContent = 'Stop audio';
  status.textContent = 'Playing with your browser voice.';
  window.speechSynthesis.speak(voice);
});

timerButton.addEventListener('click', () => {
  if (timer !== null) {
    resetTimer();
    status.textContent = readyText;
    return;
  }
  stopVoice();
  showTime(seconds);
  const until = Date.now() + seconds * 1000;
  timerButton.textContent = 'Reset timer';
  status.textContent = 'Your turn. Try one answer in 15 seconds.';
  timer = setInterval(() => {
    const remaining = Math.max(0, (until - Date.now()) / 1000);
    showTime(remaining);
    if (remaining > 0) return;
    clearInterval(timer);
    timer = null;
    timerButton.textContent = 'Try again';
    status.textContent = 'Time’s up! Try again or pick another speaking part.';
  }, 100);
});

window.addEventListener('pagehide', () => {
  stopVoice();
  resetTimer();
  status.textContent = readyText;
});

for (const id of ['parts', 'studio-actions', 'meter']) document.getElementById(id).hidden = false;

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.remove('pending-reveal');
      observer.unobserve(target);
    }
  }, { threshold: .12 });
  for (const card of document.querySelectorAll('[data-reveal]')) {
    card.classList.add('pending-reveal');
    observer.observe(card);
  }
}
