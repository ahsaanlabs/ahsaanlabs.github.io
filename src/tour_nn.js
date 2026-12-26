/* ---------- Neural Network lab: tour steps ---------- */
(function () {
  if (!window.LabTour) return;
  var guest = function () { var A = window.LabsAuth; return !!(A && A.enabled && !A.state.ok && !A.state.failOpen); };
  var lockTab = function () { return guest() ? 'This tab opens after you sign in with your Google account.' : null; };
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
          ? 'Try the first part of the forward pass now. <b>Sign in with your Google account</b> to see the whole lab: backward pass, training and your own networks.'
          : 'Press Next and follow the numbers. When a step is unclear, open the Explainer. The Tutorial button at the top replays this tour.';
      } }
  ];
  var build = { label: 'Build my own network', run: function () { setTab('cust'); LabTour.start('cust'); } };
  var signin = { label: 'Sign in', run: function () { var b = document.getElementById('authin'); if (b) b.click(); } };
  Object.defineProperty(steps[steps.length - 1], 'extra', { get: function () { return guest() ? signin : build; } });

  /* ---------- Custom network tab: build a network and run it ---------- */
  var $q = function (q) { return document.querySelector(q); };
  var last = function () { return S.cfg.sizes.length - 1; };
  var toCust = function () { try { stopPlay(); } catch (e) { } if (tab !== 'cust') setTab('cust'); };
  var cust = {
    id: 'nn-custom', title: 'Build your own network',
    intro: 'This short tour builds a 2-3-1 network with you, step by step, and then runs it.',
    prepare: toCust,
    steps: [
      { sel: '#p-cust > .row', before: toCust, title: 'Three parts, then run', text: 'You choose the <b>architecture</b>, then the <b>input and target</b>, then the <b>weights</b>. After that you run it. Nothing here can break the lab: <b>Reset</b> brings back the lecture example.' },
      { sel: '#cpre', use: true, title: 'Ready-made examples', text: 'Short of time? Pick an example here and the whole network is filled in for you. For now, we will build our own.' },
      { sel: '#cs1', use: true, done: function () { return S.cfg.sizes[1] === 3; }, title: 'Hidden neurons', text: 'This is the number of neurons in the first hidden layer.', act: 'Change it to 3, then press Enter.' },
      { sel: function () { return $q('#cs' + last()); }, use: true, done: function () { return S.cfg.sizes[last()] === 1; }, title: 'Output neurons', text: 'One output is enough for a yes/no kind of answer.', act: 'Change "Outputs" to 1, then press Enter.' },
      { sel: '#c-sizes', use: true, title: 'More layers', text: '<b>+ hidden layer</b> adds a layer and the button beside it removes one. Up to 6 neurons per layer. Our network is now 2-3-1.' },
      { sel: '#c-act', use: true, title: 'How the network behaves', text: '<b>Hidden activation</b>: the function each neuron uses. <b>Output and loss</b>: what kind of answer and how error is measured. <b>Learning rate</b>: how big each correction is. <b>Detail</b>: one neuron or one layer per step.' },
      { sel: '#c-io', use: true, title: 'Input and target', text: '<b>Input x</b> is what you feed the network. <b>Target t</b> is the answer you want it to give.', act: 'Type your own numbers (or keep these).' },
      { sel: '#c-w', use: true, title: 'Weights and biases', text: 'One block per layer. Each <b>row is one neuron</b>: its incoming weights, and its <b>bias</b> in the last column. Edit any of them.' },
      { sel: '#crand', click: true, title: 'Or let chance decide', text: 'Real networks start with random weights.', act: 'Click "Randomise weights".' },
      { sel: '#cgo', click: true, title: 'Run your network', text: 'This takes your network to the Step by step tab.', act: 'Click "▶ See it step by step".' },
      { sel: '#next', click: true, wait: 400, before: function () { if (tab !== 'step') { setTab('step'); go(0); } if (document.getElementById('panel').style.display !== 'none') closePanel(); }, title: 'It is running', text: 'This is <b>your</b> network on the diagram. Each Next is one calculation.', act: 'Click "Next ▶".' },
      { sel: '#play', title: 'Or watch it all', text: '<b>Play</b> runs every step. Use the Forward, Backward and Update buttons below to jump between stages.' },
      { sel: '#tabs [data-t="train"]', title: 'Then train it', text: 'The <b>Training</b> tab repeats forward, backward and update many times, so you can watch the loss fall towards zero.' },
      { title: 'You built a network', text: 'Come back to <b>Custom network</b> any time to try another shape. The <b>? Tutorial</b> button on that tab replays this tour.' }
    ],
    finish: function () { try { if (tab === 'step') { go(0); if (document.getElementById('panel').style.display === 'none') openPanel(); } } catch (e) { } }
  };

  /* ---------- Architecture tab ---------- */
  var runMode = function (r) { var b = $q('#a-run [data-r="' + r + '"]'); if (b && !b.classList.contains('on')) b.click(); };
  var closeLook = function () { var o = document.getElementById('a-ov'); if (o && o.classList.contains('on')) o.click(); };
  var toArch = function (r) { return function () { try { stopPlay(); } catch (e) { } if (tab !== 'arch') setTab('arch'); closeLook(); if (r != null) runMode(r); }; };
  var arch = {
    id: 'nn-arch', title: 'The Architecture tab',
    intro: 'See the whole network on one screen, look inside a neuron, and watch the forward and backward pass travel through it.',
    prepare: toArch(0),
    steps: [
      { sel: '#a-wrap', before: toArch(0), wait: 400, title: 'The whole network', text: 'Every neuron is one round node split in two: <b>z</b> on the left, <b>a</b> on the right (what the next weights multiply). Above it: z, the activation function and a. Below it: the bias. On the lines: the weights.' },
      { sel: '#a-svg [data-p="n1"] g.nd', click: true, before: toArch(0), wait: 400, title: 'Look inside a neuron', text: 'Every shape here can be clicked.', act: 'Click the neuron z1.' },
      { sel: '#a-ov', use: true, wait: 700, title: 'Inside neuron z1', text: 'Here is exactly what this neuron receives, how it adds it up, and what its function does to the result.' },
      { sel: '#a-run [data-r="1"]', click: true, before: toArch(0), wait: 400, title: 'Forward, step by step', text: 'Now let the data travel through the network.', act: 'Click "▶ Forward, step by step".' },
      { sel: '#g-next', click: true, before: toArch(1), wait: 400, title: 'Move forward', text: 'Each press lights up the next calculation.', act: 'Click "Next ▶".' },
      { sel: '#a-info', before: toArch(1), wait: 300, title: 'What just happened', text: 'The side panel says where the numbers came from, where they are going, and shows the formula.' },
      { sel: '#a-gbar', use: true, before: toArch(1), title: 'Your controls', text: '<b>Back</b>, <b>Next</b>, <b>Play</b> and <b>Restart</b>. Each dot is one step; click a dot to jump there. The ← → keys work too.' },
      { sel: '#a-run [data-r="2"]', click: true, before: toArch(null), title: 'Backward', text: 'Next, the error travels back and finds how much each weight is responsible.', act: 'Click "◀ Backward, step by step".' },
      { sel: '#g-next', click: true, before: toArch(2), wait: 400, title: 'Follow the error', text: 'Red shows the error moving from the loss towards the inputs.', act: 'Click "Next ▶".' },
      { sel: '#a-run [data-r="0"]', click: true, before: toArch(null), title: 'Back to exploring', text: 'Leave the guided mode when you want to click around freely.', act: 'Click "Explore all".' },
      { sel: function () { var b = $q('#a-zp'); return b && b.parentElement; }, use: true, before: toArch(0), title: 'Zoom', text: 'Big network? Zoom in and out, or fit it to the screen. The <b>numbers</b> checkbox hides the values.' },
      { sel: '#a-key', before: toArch(0), title: 'Which weight is which', text: 'This list shows where every weight w1, w2, … comes from and where it goes.' },
      { title: 'That is the Architecture tab', text: 'It always shows the network you built in <b>Custom network</b>.' }
    ],
    finish: function () { closeLook(); if (tab === 'arch') runMode(0); }
  };
  LabTour.tab('cust', cust);
  LabTour.tab('arch', arch);
  LabTour.setup({
    tabName: function () { return tab; },
    intro: 'New here? A short guided tour shows you where to click, what happens next and why. It takes about 3 minutes. The Architecture and Custom network tabs have their own tours.',
    id: 'nn', name: 'Neural Network Lab', steps: steps,
    prepare: function () { base(); go(0); },
    finish: function () { shrink(false); try { stopPlay(); } catch (e) { } go(0); showPanel(); }
  });
})();
