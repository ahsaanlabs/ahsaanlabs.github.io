/* ---------- Neural Network lab: tour steps (English, Roman Urdu) ---------- */
(function () {
  if (!window.LabTour) return;
  var guest = function () { var A = window.LabsAuth; return !!(A && A.enabled && !A.state.ok && !A.state.failOpen); };
  var lockTab = function () { return guest() ? ['This tab opens after you sign in with your UOL account.', 'Yeh tab UOL account se sign in karne ke baad khulta hai.'] : null; };
  var hidePanel = function () { var p = document.getElementById('panel'); if (p && p.style.display !== 'none') closePanel(); };
  var showPanel = function () { var p = document.getElementById('panel'); if (p && p.style.display === 'none') openPanel(); };
  var base = function () { try { stopPlay(); } catch (e) { } if (tab !== 'step') setTab('step'); };
  /* while the diagram is being explained it is made small enough to leave room for the card */
  var shrink = function (on) { document.body.classList.toggle('tg-stage', !!on); };
  var steps = [
    { sel: '#stage', before: function () { base(); hidePanel(); shrink(true); }, wait: 420,
      title: ['This is your network', 'Yeh aap ka network hai'],
      text: ['Read it from left to right: <b>inputs</b> (x1, x2), then the <b>hidden</b> neurons, then the <b>outputs</b>, and finally the <b>loss</b>, which says how wrong the answer is.',
        'Isay baayen se daayen parhein: <b>inputs</b> (x1, x2), phir <b>hidden</b> neurons, phir <b>outputs</b>, aur aakhir mein <b>loss</b>, jo batata hai ke jawab kitna ghalat hai.'] },
    { sel: '#stage', before: function () { base(); hidePanel(); shrink(true); },
      title: ['What the labels mean', 'Labels ka matlab'],
      text: ['On each line is a <b>weight</b> (w1, w2…), under each neuron its <b>bias</b> (b). A neuron adds them up into <b>z</b>, passes z through a function (<b>σ</b>) and gets <b>a</b>, its output.',
        'Har line par <b>weight</b> (w1, w2…) hai aur har neuron ke neeche us ka <b>bias</b> (b). Neuron inhein jama karke <b>z</b> banata hai, z ko function (<b>σ</b>) se guzarta hai aur <b>a</b> milta hai, yani us ka output.'] },
    { sel: '#legend', before: function () { shrink(true); },
      title: ['Colours', 'Rang'],
      text: ['Teal lines are positive weights, orange lines are negative; thicker means bigger. Grey means "not calculated yet". Red appears later, when errors travel backwards.',
        'Teal lines positive weights hain, orange lines negative; moti line yani bara weight. Grey ka matlab "abhi hisaab nahi hua". Laal rang baad mein aata hai, jab error peeche ki taraf jata hai.'] },
    { sel: '#next', click: true, before: function () { shrink(true); base(); hidePanel(); go(0); },
      title: ['Take your first step', 'Pehla step lein'],
      text: ['The lab calculates <b>one thing at a time</b>. Each press of Next does exactly one calculation.', 'Lab <b>ek waqt mein ek cheez</b> calculate karti hai. Next ka har click sirf ek hisaab karta hai.'],
      act: ['Click "Next ▶" now.', 'Ab "Next ▶" par click karein.'] },
    { sel: '#next', click: true,
      title: ['And again', 'Ek dafa aur'],
      text: ['Watch the diagram: the active part glows and a new number appears.', 'Diagram dekhte rahein: jo hissa chal raha hai woh roshan hota hai aur naya number aata hai.'],
      act: ['Click "Next ▶" once more.', '"Next ▶" par ek baar aur click karein.'] },
    { sel: '#panel', before: function () { shrink(false); showPanel(); }, wait: 520,
      title: ['The Explainer', 'Explainer'],
      text: ['This window explains the current step: what happens, the formula with your numbers, and why. Drag it by its top bar so it never hides the diagram.',
        'Yeh window mojooda step samjhati hai: kya ho raha hai, aap ke numbers ke saath formula, aur kyun. Upar wali patti se pakar kar ise kahin bhi le jayen.'] },
    { sel: '#fmin', click: true, before: showPanel, wait: 480,
      title: ['Hide it when you need space', 'Jagah chahiye to chhupa dein'],
      text: ['The Explainer folds into a book icon at the corner.', 'Explainer kone mein kitaab wale icon mein band ho jata hai.'],
      act: ['Click the "–" button.', '"–" button par click karein.'] },
    { sel: '#fab', click: true, before: hidePanel, wait: 480,
      title: ['Bring it back', 'Wapas laayen'],
      text: ['The book icon opens the explanation again. The number on it is your current step.', 'Kitaab wala icon samjhaan dobara kholta hai. Us par likha number aap ka mojooda step hai.'],
      act: ['Click the book icon.', 'Kitaab wale icon par click karein.'] },
    { sel: '#play', before: hidePanel, wait: 380,
      title: ['Let it play', 'Khud chalne dein'],
      text: ['<b>Play</b> runs the steps one after another. Press it again to pause. <b>Prev</b> goes back whenever you miss something.', '<b>Play</b> steps ko ek ke baad ek chalata hai; dobara dabane se ruk jata hai. Kuch reh jaye to <b>Prev</b> se peeche jayen.'] },
    { sel: '#slider',
      title: ['Move to any step', 'Kisi bhi step par jayen'],
      text: ['Drag the slider, or use the <b>← →</b> keys on your keyboard.', 'Slider ko kheinchein, ya keyboard ki <b>← →</b> keys use karein.'],
      lock: function () { return guest() ? ['Without signing in you can see the first part of the forward pass.', 'Sign in ke baghair aap forward pass ka pehla hissa dekh sakte hain.'] : null; } },
    { sel: '#jump',
      title: ['The four stages of learning', 'Seekhne ke chaar marhale'],
      text: ['<b>Forward</b>: calculate the prediction. <b>Backward</b>: find how much each weight caused the error. <b>Update</b>: change the weights. <b>Check</b>: see that the loss became smaller. These buttons jump straight to each stage.',
        '<b>Forward</b>: prediction nikalna. <b>Backward</b>: pata karna ke error mein har weight ka kitna hissa hai. <b>Update</b>: weights badalna. <b>Check</b>: dekhna ke loss kam hua. Yeh buttons seedha us marhale par le jate hain.'] },
    { sel: '#gran',
      title: ['Slow or fast', 'Aahista ya tez'],
      text: ['"One neuron per step" is best the first time. "One layer per step" shows the same work as <b>matrices</b>.', 'Pehli dafa "one neuron per step" behtar hai. "One layer per step" wahi kaam <b>matrices</b> mein dikhata hai.'] },
    { sel: '#tabs [data-t="arch"]', lock: lockTab,
      title: ['Architecture', 'Architecture'],
      text: ['The whole network on one screen, with a guided forward and backward pass. Click any neuron to look inside it.', 'Poora network ek screen par, forward aur backward ke guided steps ke saath. Kisi bhi neuron par click karke us ke andar dekhein.'] },
    { sel: '#tabs [data-t="check"]', lock: lockTab,
      title: ['Gradient check', 'Gradient check'],
      text: ['Proof that backpropagation is right: it compares each gradient with one measured numerically.', 'Saboot ke backpropagation sahi hai: har gradient ko numbers se naape gaye gradient se milaya jata hai.'] },
    { sel: '#tabs [data-t="train"]', lock: lockTab,
      title: ['Training', 'Training'],
      text: ['Repeat forward, backward and update many times and watch the loss fall.', 'Forward, backward aur update bar bar chalayen aur loss ko girta dekhein.'] },
    { sel: '#tabs [data-t="cust"]', lock: lockTab,
      title: ['Build your own network', 'Apna network banayen'],
      text: ['Choose layers, neurons, activations, inputs and targets. Everything you just learned then works on <b>your</b> network.', 'Layers, neurons, activations, inputs aur targets khud chunein. Jo abhi seekha, woh sab <b>aap ke</b> network par chalega.'] },
    { title: function () { return ['You are ready', 'Aap tayyar hain']; },
      text: function () {
        return guest()
          ? ['Try the first part of the forward pass now. <b>Sign in with your UOL account</b> to see the whole lab: backward pass, training and your own networks.', 'Ab forward pass ka pehla hissa khud try karein. Poori lab (backward pass, training, apna network) ke liye <b>UOL account se sign in</b> karein.']
          : ['Press Next and follow the numbers. When a step is unclear, open the Explainer. The Tutorial button at the top replays this tour.', 'Next dabayen aur numbers ko follow karein. Koi step samajh na aaye to Explainer kholein. Upar "Tutorial" button se yeh tour dobara chal sakta hai.'];
      } }
  ];
  var signin = { label: ['Sign in', 'Sign in'], run: function () { var b = document.getElementById('authin'); if (b) b.click(); } };
  Object.defineProperty(steps[steps.length - 1], 'extra', { get: function () { return guest() ? signin : null; } });
  LabTour.setup({
    id: 'nn', name: 'Neural Network Lab', steps: steps,
    prepare: function () { base(); go(0); },
    finish: function () { shrink(false); try { stopPlay(); } catch (e) { } go(0); showPanel(); }
  });
})();
