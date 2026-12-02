/* ---------- Neural Network lab: tour steps ---------- */
(function () {
  if (!window.LabTour) return;
  var guest = function () { var A = window.LabsAuth; return !!(A && A.enabled && !A.state.ok && !A.state.failOpen); };
  var lockTab = function () { return guest() ? 'This tab opens after you sign in with your UOL account.' : null; };
  var hidePanel = function () { var p = document.getElementById('panel'); if (p && p.style.display !== 'none') closePanel(); };
  var showPanel = function () { var p = document.getElementById('panel'); if (p && p.style.display === 'none') openPanel(); };
  var base = function () { try { stopPlay(); } catch (e) { } if (tab !== 'step') setTab('step'); };
  /* while the diagram is being explained it is made small enough to leave room for the card */
  var shrink = function (on) { document.body.classList.toggle('tg-stage', !!on); };
  var steps = [
    { sel: '#stage', before: function () { base(); hidePanel(); shrink(true); }, wait: 420,
      title: 'This is your network',
      text: 'Read it from left to right: <b>inputs</b> (x1, x2), then the <b>hidden</b> neurons, then the <b>outputs</b>, and finally the <b>loss</b>, which says how wrong the answer is.' },
    { sel: '#stage', before: function () { base(); hidePanel(); shrink(true); },
      title: 'What the labels mean',
      text: 'On each line is a <b>weight</b> (w1, w2…), under each neuron its <b>bias</b> (b). A neuron adds them up into <b>z</b>, passes z through a function (<b>σ</b>) and gets <b>a</b>, its output.' },
    { sel: '#legend', before: function () { shrink(true); },
      title: 'Colours',
      text: 'Teal lines are positive weights, orange lines are negative; thicker means bigger. Grey means "not calculated yet". Red appears later, when errors travel backwards.' },
    { sel: '#next', click: true, before: function () { shrink(true); base(); hidePanel(); go(0); },
      title: 'Take your first step',
      text: 'The lab calculates <b>one thing at a time</b>. Each press of Next does exactly one calculation.',
      act: 'Click "Next ▶" now.' },
    { sel: '#next', click: true,
      title: 'And again',
      text: 'Watch the diagram: the active part glows and a new number appears.',
      act: 'Click "Next ▶" once more.' },
    { sel: '#panel', before: function () { shrink(false); showPanel(); }, wait: 520,
      title: 'The Explainer',
      text: 'This window explains the current step: what happens, the formula with your numbers, and why. Drag it by its top bar so it never hides the diagram.' },
    { sel: '#fmin', click: true, before: showPanel, wait: 480,
      title: 'Hide it when you need space',
      text: 'The Explainer folds into a book icon at the corner.',
      act: 'Click the "–" button.' },
    { sel: '#fab', click: true, before: hidePanel, wait: 480,
      title: 'Bring it back',
      text: 'The book icon opens the explanation again. The number on it is your current step.',
      act: 'Click the book icon.' },
    { sel: '#play', before: hidePanel, wait: 380,
      title: 'Let it play',
      text: '<b>Play</b> runs the steps one after another. Press it again to pause. <b>Prev</b> goes back whenever you miss something.' },
    { sel: '#slider',
      title: 'Move to any step',
      text: 'Drag the slider, or use the <b>← →</b> keys on your keyboard.',
      lock: function () { return guest() ? 'Without signing in you can see the first part of the forward pass.' : null; } },
    { sel: '#jump',
      title: 'The four stages of learning',
      text: '<b>Forward</b>: calculate the prediction. <b>Backward</b>: find how much each weight caused the error. <b>Update</b>: change the weights. <b>Check</b>: see that the loss became smaller. These buttons jump straight to each stage.' },
    { sel: '#gran',
      title: 'Slow or fast',
      text: '"One neuron per step" is best the first time. "One layer per step" shows the same work as <b>matrices</b>.' },
    { sel: '#tabs [data-t="arch"]', lock: lockTab,
      title: 'Architecture',
      text: 'The whole network on one screen, with a guided forward and backward pass. Click any neuron to look inside it.' },
    { sel: '#tabs [data-t="check"]', lock: lockTab,
      title: 'Gradient check',
      text: 'Proof that backpropagation is right: it compares each gradient with one measured numerically.' },
    { sel: '#tabs [data-t="train"]', lock: lockTab,
      title: 'Training',
      text: 'Repeat forward, backward and update many times and watch the loss fall.' },
    { sel: '#tabs [data-t="cust"]', lock: lockTab,
      title: 'Build your own network',
      text: 'Choose layers, neurons, activations, inputs and targets. Everything you just learned then works on <b>your</b> network.' },
    { title: function () { return 'You are ready'; },
      text: function () {
        return guest()
          ? 'Try the first part of the forward pass now. <b>Sign in with your UOL account</b> to see the whole lab: backward pass, training and your own networks.'
          : 'Press Next and follow the numbers. When a step is unclear, open the Explainer. The Tutorial button at the top replays this tour.';
      } }
  ];
  var signin = { label: 'Sign in', run: function () { var b = document.getElementById('authin'); if (b) b.click(); } };
  Object.defineProperty(steps[steps.length - 1], 'extra', { get: function () { return guest() ? signin : null; } });
  LabTour.setup({
    id: 'nn', name: 'Neural Network Lab', steps: steps,
    prepare: function () { base(); go(0); },
    finish: function () { shrink(false); try { stopPlay(); } catch (e) { } go(0); showPanel(); }
  });
})();
