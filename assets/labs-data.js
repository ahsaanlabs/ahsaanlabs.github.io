/* Ahsaan Labs catalogue. One entry per lab or planned topic. Public information only.
   status: 'live' (has a page) or 'soon' (planned topic, no page yet). Add a lab = add one line here. */
window.AL_DOMAINS=[
 {id:'ai',name:'Artificial Intelligence',blurb:'Search, reasoning and intelligent agents.'},
 {id:'ml',name:'Machine Learning',blurb:'Classification, clustering, regression and how models are judged.'},
 {id:'dl',name:'Deep Learning',blurb:'Neural networks, convolution and recurrent models, calculation by calculation.'},
 {id:'nlp',name:'Natural Language Processing',blurb:'How text becomes numbers and how language models predict.'},
 {id:'gen',name:'Generative AI & LLMs',blurb:'Transformers, retrieval and agents.'},
 {id:'math',name:'Mathematics',blurb:'The linear algebra and calculus behind every model.'}
];
window.AL_LABS=[
 {t:'Neural Network Lab',d:'dl',topic:'Neural Networks',lvl:'Beginner',min:40,s:'live',href:'dl/neural-network.html',hook:'Watch intelligence learn.',desc:'Build any feed-forward network, then follow the forward pass, backpropagation and training one calculation at a time.'},
 {t:'CNN Lab',d:'dl',topic:'Computer Vision',lvl:'Intermediate',min:50,s:'live',href:'dl/cnn.html',hook:'See the world through an algorithm.',desc:'Slide a filter across an image, then follow ReLU, pooling, flattening and softmax. Design your own image, filters, stride and padding.'},
 {t:'RNN Lab',d:'dl',topic:'Sequential Models',lvl:'Intermediate',min:50,s:'live',href:'dl/rnn.html',hook:'Understand intelligence over time.',desc:'Unroll a recurrent network through a sequence. Watch the hidden state carry memory forward and gradients flow back through time.'},
 {t:'LSTM and GRU Lab',d:'dl',topic:'Sequential Models',lvl:'Advanced',min:60,s:'live',href:'dl/lstm.html',hook:'Discover how machines remember.',desc:'Open the gates: forget, input and output in the LSTM, update and reset in the GRU. Compare the two cells on the same sequence.'},
 {t:'N-Gram Lab',d:'nlp',topic:'Language Models',lvl:'Beginner',min:35,s:'live',href:'dl/ngram.html',hook:'Predict the next word by counting.',desc:'Build unigram, bigram and trigram models, fix unseen words with Laplace smoothing, mix models by interpolation and measure perplexity.'},
 {t:'PageRank Lab',d:'nlp',topic:'Web Mining',lvl:'Intermediate',min:40,s:'live',href:'dl/pagerank.html',hook:'Rank pages by who links to them.',desc:'Power iteration by hand on 3 examples: a normal web, a dangling page (rank leaks away) and a spider trap, with every fix compared.'},
 {t:'HITS Lab',d:'nlp',topic:'Web Mining',lvl:'Intermediate',min:40,s:'live',href:'dl/hits.html',hook:'Find the best hubs and authorities.',desc:'Two scores per page, worked by hand on 3 examples: a normal graph, two separate communities (one is lost, with fixes) and a comparison of normalisations and PageRank.'},
 {t:'Transformer Lab',d:'gen',topic:'Architectures',lvl:'Advanced',min:60,s:'live',href:'dl/transformer.html',hook:'Translate English to French, block by block.',desc:'Follow a tiny trained Transformer as it translates a sentence. Every embedding, attention score and layer output can be inspected.'},
 {t:'KNN Lab',d:'ml',topic:'Classification',lvl:'Beginner',min:30,s:'live',href:'dl/knn.html',hook:'Classify a new point by asking its nearest neighbours.',desc:'Measure distances, pick the K closest points and let them vote. Work three solved examples, then place your own points.'},
 {t:'K-Means Lab',d:'ml',topic:'Clustering',lvl:'Beginner',min:30,s:'live',href:'dl/kmeans.html',hook:'Find groups in unlabelled data by moving centres.',desc:'Assign points to the nearest centre, move each centre to the mean and repeat. Then choose K with the elbow method.'},
 {t:'AshMind',d:'gen',topic:'Retrieval & Agents',lvl:'Beginner to Advanced',min:20,s:'live',href:'dl/ashmind.html',hook:'See how RAG and multi-agent systems work.',desc:'Animated architecture diagrams for Retrieval-Augmented Generation and multi-agent teams, with a build-it playground.'},
 {t:'BFS Lab',d:'ai',topic:'Search & Reasoning',lvl:'Beginner',min:30,s:'live',href:'dl/bfs.html',hook:'Explore a graph level by level with a queue.',desc:'Follow the queue and the explored set node by node on one graph, find the path with the fewest edges, then type your own graph.',f:1},
 {t:'DFS Lab',d:'ai',topic:'Search & Reasoning',lvl:'Beginner',min:30,s:'live',href:'dl/dfs.html',hook:'Dive deep first with a stack, then back up.',desc:'Follow the stack and the explored set node by node, see why DFS is not optimal, then type your own graph.',f:1},
 {t:'UCS Lab',d:'ai',topic:'Search & Reasoning',lvl:'Intermediate',min:35,s:'live',href:'dl/ucs.html',hook:'Always expand the cheapest path so far.',desc:'Use a priority queue ordered by path cost g, update costs when a cheaper way appears, and get the cheapest path. Then try your own graph.',f:1},
 {t:'A* Search Lab',d:'ai',topic:'Search & Reasoning',lvl:'Intermediate',min:35,s:'live',href:'dl/astar.html',hook:'Search smarter with f = g + h.',desc:'Add a heuristic to uniform-cost search, compare A*, Greedy and UCS on one graph, and see why an admissible h matters.',f:1},
 {t:'Minimax Lab',d:'ai',topic:'Games & Adversarial Search',lvl:'Intermediate',min:35,s:'live',href:'dl/minimax.html',hook:'Plan your best move against a perfect opponent.',desc:'Back values up a game tree with Minimax, then see Alpha-Beta prune branches without changing the answer. Try your own tree.',f:1},
 {t:'Genetic Algorithm Lab',d:'ai',topic:'Optimisation',lvl:'Intermediate',min:35,s:'live',href:'dl/ga.html',hook:'Evolve a solution with selection, crossover and mutation.',desc:'Follow one generation by hand: fitness, roulette wheel, crossover and mutation. Then watch many generations and tune the settings.',f:1},
 {t:'Intelligent Agents',d:'ai',topic:'Agents',s:'soon',desc:'Agent-based decision-making.'},
 {t:'Decision Trees',d:'ml',topic:'Classification',s:'soon',desc:'Split data into interpretable decisions.'},
 {t:'Naive Bayes',d:'ml',topic:'Classification',s:'soon',desc:'Predict classes from conditional probabilities.'},
 {t:'Linear Regression',d:'ml',topic:'Regression',s:'soon',desc:'Fit a line and minimise prediction error.'},
 {t:'Logistic Regression',d:'ml',topic:'Classification',s:'soon',desc:'Probabilities and decision boundaries.'},
 {t:'PCA Lab',d:'ml',topic:'Dimensionality reduction',lvl:'Intermediate',min:40,s:'live',f:1,href:'dl/pca.html',hook:'Find the directions that matter most.',desc:'Centre the data, build the covariance matrix, find eigenvalues and eigenvectors, then project onto PC1. Includes exam-style questions.'},
 {t:'Gradient Descent',d:'dl',topic:'Neural Networks',s:'soon',desc:'Visualise how loss is minimised step by step.'},
 {t:'Tokenization',d:'nlp',topic:'Text Representation',s:'soon',desc:'See how text becomes tokens.'},
 {t:'Bag of Words and TF-IDF',d:'nlp',topic:'Text Representation',s:'soon',desc:'Represent documents with counts and weighted word importance.'},
 {t:'Word2Vec',d:'nlp',topic:'Text Representation',s:'soon',desc:'Understand word embedding geometry.'},
 {t:'Self-Attention',d:'gen',topic:'Architectures',s:'soon',desc:'Visualise query, key and value interactions.'},
 {t:'Matrix Multiplication',d:'math',topic:'Linear Algebra',s:'soon',desc:'See dot products form matrix entries.'},
 {t:'Chain Rule',d:'math',topic:'Calculus',s:'soon',desc:'Follow derivatives through compositions.'}
];
