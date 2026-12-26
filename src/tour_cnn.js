/* ---------- CNN lab: tour steps ---------- */
(function () {
  if (!window.LabTour) return;
  var $q = function (q) { return document.querySelector(q); };
  var guest = function () { var A = window.LabsAuth; return !!(A && A.enabled && !A.state.ok && !A.state.failOpen); };
  var lockTab = function () { return guest() ? 'This tab opens after you sign in with your Google account.' : null; };
  var hidePanel = function () { var p = document.getElementById('panel'); if (p && p.style.display !== 'none') closePanel(); };
  var showPanel = function () { var p = document.getElementById('panel'); if (p && p.style.display === 'none') openPanel(); };
  var base = function () { try { stopPlay(); } catch (e) { } if (tab !== 'step') setTab('step'); };
  var shrink = function (on) { document.body.classList.toggle('tg-stage', !!on); };

  /* ----- main tour: Step by step ----- */
  var steps = [
    { sel: '#stage', before: function () { base(); hidePanel(); shrink(true); }, wait: 420,
      title: 'The whole journey of an image', text: 'Read it from left to right: the <b>input image</b>, then <b>convolution</b> with filters, <b>ReLU</b>, <b>pooling</b>, then <b>flatten</b>, a <b>fully connected</b> layer, <b>softmax</b> and the <b>loss</b>.' },
    { sel: '.legend', before: function () { shrink(true); },
      title: 'Colours', text: 'In the input, brighter means a larger pixel value. Green is after ReLU, purple after pooling or the fully connected layer. Grey means "not calculated yet". Small red numbers are gradients.' },
    { sel: '#next', click: true, before: function () { shrink(true); base(); hidePanel(); go(0); },
      title: 'Take your first step', text: 'The lab calculates <b>one thing at a time</b>. Each press of Next does exactly one calculation.', act: 'Click "Next ▶" now.' },
    { sel: '#next', click: true,
      title: 'And again', text: 'Watch the diagram: the highlighted cells are the ones being used right now.', act: 'Click "Next ▶" once more.' },
    { sel: '#panel', before: function () { shrink(false); showPanel(); }, wait: 520,
      title: 'The Explainer', text: 'It shows what happens in this step: which pixels, which filter values, the multiplication and the sum. Drag it by its top bar.' },
    { sel: '#fmin', click: true, before: showPanel, wait: 480,
      title: 'Hide it when you need space', text: 'The Explainer folds into a book icon.', act: 'Click the "–" button.' },
    { sel: '#fab', click: true, before: hidePanel, wait: 480,
      title: 'Bring it back', text: 'The book icon opens the explanation again.', act: 'Click the book icon.' },
    { sel: '#slide', before: hidePanel, wait: 380,
      title: 'Watch the filter slide', text: '<b>Slide window</b> moves the filter over every position quickly, so you can see how a feature map is built.' },
    { sel: '#play',
      title: 'Let it play', text: '<b>Play</b> runs the steps one after another. <b>Prev</b> goes back whenever you miss something.' },
    { sel: '#slider',
      title: 'Move to any step', text: 'Drag the slider, or use the <b>← →</b> keys.',
      lock: function () { return guest() ? 'Without signing in you can see the first part of the forward pass.' : null; } },
    { sel: '#jump',
      title: 'Jump between stages', text: '<b>Forward</b> computes the prediction, <b>Backward</b> finds who caused the error, <b>Update</b> changes filters and weights, <b>Check</b> shows the loss became smaller.' },
    { sel: '#tabs [data-t="arch"]', lock: lockTab, title: 'Architecture builder', text: 'Stack your own layers and see every output shape, parameter count and formula, up to networks like AlexNet.' },
    { sel: '#tabs [data-t="check"]', lock: lockTab, title: 'Gradient check', text: 'Proof that backpropagation is right: each gradient is compared with a numerical one.' },
    { sel: '#tabs [data-t="train"]', lock: lockTab, title: 'Training', text: 'Repeat the steps many times and watch the loss fall and the filters change.' },
    { sel: '#tabs [data-t="cust"]', lock: lockTab, title: 'Your own example', text: 'Draw your own image, choose filters, stride and padding, then watch it step by step.' },
    { title: 'You are ready', text: function () { return guest()
        ? 'Try the first part of the forward pass now. <b>Sign in with your Google account</b> to see the whole lab.'
        : 'Press Next and follow the numbers. The <b>? Tutorial</b> button at the top replays this tour.'; } }
  ];

  /* ----- Custom example tab ----- */
  var snap = '';
  var toCust = function () { try { stopPlay(); } catch (e) { } shrink(false); if (tab !== 'cust') setTab('cust'); };
  var cust = {
    id: 'cnn-custom', title: 'Make your own example',
    intro: 'Draw an image, choose how the filter moves, and then run your own CNN step by step.',
    prepare: toCust,
    steps: [
      { sel: '#p-cust > .row', before: toCust, title: 'Change anything, then run', text: 'Image, convolution settings, filters, classes and weights. <b>Reset</b> always brings back the lecture example.' },
      { sel: '#paint', use: true, before: function () { toCust(); snap = JSON.stringify(S.cfg.img); }, done: function () { return JSON.stringify(S.cfg.img) !== snap; }, after: 1500,
        title: 'Draw your image', text: 'Click or drag on the picture to paint pixels. Hold Shift (or right-click) to erase.', act: 'Paint at least one pixel.' },
      { sel: '#cpre', use: true, title: 'Ready-made pictures', text: 'Or pick a shape: a bar, a diagonal, a plus, the letter L. Each filter reacts differently to them.' },
      { sel: '#c-arch', use: true, title: 'How the filter moves', text: '<b>Filters</b> and <b>filter size</b>, <b>stride</b> (how far it jumps), <b>padding</b> (zeros around the border), <b>pool size</b> and the <b>learning rate</b>.' },
      { sel: '#c-shape', before: toCust, title: 'The output size', text: 'The formula updates as you change the settings: ⌊(n + 2p − f) / s⌋ + 1.' },
      { sel: '#c-fil', use: true, title: 'Filters', text: 'These numbers decide what the network looks for, such as vertical or horizontal edges. You can edit them.' },
      { sel: '#c-cls', use: true, title: 'Classes', text: 'How many answers are possible, their names, and which one is correct.' },
      { sel: '#crand', click: true, title: 'Random start', text: 'Real networks start with random filters and weights.', act: 'Click "Randomise filters and FC weights".' },
      { sel: '#cgo', click: true, title: 'Run your example', text: 'This opens the Step by step tab with your numbers.', act: 'Click "▶ See it step by step".' },
      { sel: '#next', click: true, wait: 400, before: function () { if (tab !== 'step') { setTab('step'); go(0); } hidePanel(); }, title: 'It is running', text: 'This is <b>your</b> image going through the network.', act: 'Click "Next ▶".' },
      { sel: '#slide', title: 'See your feature map', text: 'Slide the window to watch your filter scan your picture.' },
      { title: 'You made your own example', text: 'Go back to <b>Custom example</b> any time and try another shape or filter.' }
    ],
    finish: function () { try { if (tab === 'step') { go(0); showPanel(); } } catch (e) { } }
  };

  /* ----- Architecture builder tab ----- */
  var toArch = function () { try { stopPlay(); } catch (e) { } shrink(false); if (tab !== 'arch') setTab('arch'); };
  var layers = function () { return window.__CB ? window.__CB.CB.L : []; };
  var has = function (t) { return layers().some(function (l) { return l.t === t; }); };
  var add = function (kind, title, text, label) { return { sel: '.cbadd [data-add="' + kind + '"]', click: true, before: toArch, title: title, text: text, act: 'Click "' + label + '".' }; };
  var arch = {
    id: 'cnn-arch', title: 'Build a CNN architecture',
    intro: 'Start from an empty network, add layers one by one, and see the shape and parameters of each.',
    prepare: toArch,
    steps: [
      { sel: '#cb-pre', use: true, before: toArch, wait: 400, done: function () { return layers().length === 0; }, title: 'Start empty', text: 'Ready-made examples include the lecture table and AlexNet. We will build from nothing.', act: 'Choose "Empty: just the input".' },
      add('conv', 'Add a convolution', 'A convolution layer learns filters. Its output gets as deep as the number of filters.', '+ Conv'),
      add('pool', 'Add pooling', 'Pooling shrinks the width and height. It has no parameters to learn.', '+ Pool'),
      add('flatten', 'Flatten', 'This turns the 3D block into one long list of numbers.', '+ Flatten'),
      add('fc', 'Fully connected', 'Every number connects to every neuron. This is where most parameters often live.', '+ FC'),
      add('softmax', 'Softmax', 'The last layer turns scores into probabilities.', '+ Softmax'),
      { sel: '#cb-wrap', before: toArch, title: 'Your network', text: 'Each block is one layer, with its output shape. Click a block to select it.' },
      { sel: '#cb-svg .cbnode[data-i="0"]', click: true, before: toArch, wait: 400, title: 'Look at one layer', text: 'See how its numbers are calculated.', act: 'Click the first convolution block.' },
      { sel: '#cb-detail', use: true, before: toArch, wait: 500, title: 'The formula with your numbers', text: 'Output size, parameters and activation size, written out step by step.' },
      { sel: '#cb-kpi', before: toArch, title: 'Totals', text: 'Total parameters and activations of the whole network.' },
      { sel: '#cb-table', use: true, before: toArch, title: 'Layer table', text: 'The same table you write in the exam: shape, size and parameters for every layer.' },
      { sel: '#cb-editor', use: true, before: toArch, title: 'Edit any layer', text: 'Change filter size, stride, padding or neurons, or remove a layer. Everything recalculates.' },
      { title: 'You built a CNN', text: 'Try the AlexNet example from the list and compare its parameter count with yours.' }
    ]
  };

  var signin = { label: 'Sign in', run: function () { var b = document.getElementById('authin'); if (b) b.click(); } };
  var build = { label: 'Make my own example', run: function () { setTab('cust'); LabTour.start('cust'); } };
  Object.defineProperty(steps[steps.length - 1], 'extra', { get: function () { return guest() ? signin : build; } });

  LabTour.tab('cust', cust);
  LabTour.tab('arch', arch);
  LabTour.setup({
    id: 'cnn', name: 'CNN Lab', steps: steps,
    tabName: function () { return tab; },
    intro: 'New here? A short guided tour shows you where to click, what happens next and why. The Architecture and Custom example tabs have their own tours.',
    prepare: function () { base(); go(0); },
    finish: function () { shrink(false); try { stopPlay(); } catch (e) { } go(0); showPanel(); }
  });
})();
